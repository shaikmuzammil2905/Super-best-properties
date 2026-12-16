import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { api, getVersionedAssetUrl } from '../services/api';
import { initialSiteAssets } from '../data/mockData';

const AssetsContext = createContext({
  assets: initialSiteAssets,
  assetsVersion: 1,
  loading: false,
  getAsset: () => null,
  getAssetUrl: (key, fallback) => fallback,
  getAssetsBySection: () => [],
  refreshAssets: async () => {}
});

export function AssetsProvider({ children }) {
  const [assets, setAssets] = useState(() => {
    try {
      const cached = localStorage.getItem('sbp_db_assets');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return initialSiteAssets;
  });
  const [assetsVersion, setAssetsVersion] = useState(1);
  const [loading, setLoading] = useState(false);
  const lastVersionRef = useRef(1);

  const refreshAssets = useCallback(async (force = false) => {
    setLoading(true);
    try {
      const fresh = await api.getAssets();
      if (Array.isArray(fresh) && fresh.length > 0) {
        setAssets(fresh);
        const maxVer = fresh.reduce((m, a) => Math.max(m, Number(a.version) || 1), 1);
        lastVersionRef.current = maxVer;
        setAssetsVersion(maxVer);
      } else if (force) {
        setAssets([]);
      }
    } catch {
      // Keep cached assets if offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAssets();

    // Instant cross-tab sync when Admin publishes changes
    let channel = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel('sbp_assets_sync');
        channel.onmessage = () => {
          refreshAssets(true);
        };
      }
    } catch {}

    // Live polling against lightweight /api/assets/version endpoint (every 15s)
    const interval = setInterval(async () => {
      try {
        const meta = await api.getAssetsVersion();
        if (meta && Number(meta.version) > lastVersionRef.current) {
          refreshAssets(true);
        }
      } catch {}
    }, 15000);

    // Refresh immediately when user returns to tab/mobile app
    const onVisible = async () => {
      if (document.visibilityState === 'visible') {
        try {
          const meta = await api.getAssetsVersion();
          if (!meta || Number(meta.version) !== lastVersionRef.current) {
            refreshAssets(true);
          }
        } catch {}
      }
    };

    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
      if (channel) channel.close();
    };
  }, [refreshAssets]);

  const getAsset = useCallback(
    (assetKey, device = 'all') => {
      const found = assets.find(a => a.assetKey === assetKey && a.enabled !== false);
      if (!found) return null;
      if (device !== 'all' && found.deviceVisibility !== 'both' && found.deviceVisibility !== device) {
        return null;
      }
      return {
        ...found,
        versionedUrl: getVersionedAssetUrl(found.imageUrl, found.version)
      };
    },
    [assets]
  );

  const getAssetUrl = useCallback(
    (assetKey, fallbackUrl = '', device = 'all') => {
      const asset = getAsset(assetKey, device);
      return asset?.versionedUrl || fallbackUrl;
    },
    [getAsset]
  );

  const getAssetsBySection = useCallback(
    (section, device = 'all') => {
      return assets
        .filter(a => a.enabled !== false && a.section === section)
        .filter(a => device === 'all' || a.deviceVisibility === 'both' || a.deviceVisibility === device)
        .sort((a, b) => (a.displayPosition || 0) - (b.displayPosition || 0))
        .map(a => ({
          ...a,
          versionedUrl: getVersionedAssetUrl(a.imageUrl, a.version)
        }));
    },
    [assets]
  );

  return (
    <AssetsContext.Provider
      value={{
        assets,
        assetsVersion,
        loading,
        getAsset,
        getAssetUrl,
        getAssetsBySection,
        refreshAssets
      }}
    >
      {children}
    </AssetsContext.Provider>
  );
}

export function useAssets() {
  return useContext(AssetsContext);
}
