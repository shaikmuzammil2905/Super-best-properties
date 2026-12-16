import React, { useState } from 'react';
import { api, getVersionedAssetUrl } from '../services/api';
import { uploadImage, validateImageFile, getImageDimensions } from '../services/uploadService';
import {
  Image as ImageIcon,
  Smartphone,
  Monitor,
  Upload,
  Trash2,
  Edit3,
  Plus,
  RotateCcw,
  Eye,
  EyeOff,
  CheckCircle2,
  X,
  Sparkles,
  Layers
} from 'lucide-react';

export const IMAGE_SECTIONS = [
  'Website Hero Section Images',
  'Mobile App Hero Section Graphics',
  'Login Page Background Images',
  'Registration Page Graphics',
  'Home Screen Banners',
  'Category Images',
  'Promotional Banners',
  'Dashboard Graphics',
  'Section Background Images',
  'App Splash Screen Image',
  'App Onboarding Images',
  'Logos and Brand Images'
];

const CROP_POSITIONS = [
  { value: 'center', label: 'Center' },
  { value: 'top', label: 'Top' },
  { value: 'bottom', label: 'Bottom' },
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' }
];

export default function AdminImageManager({ assets, token, onRefresh, showToast }) {
  const [sectionFilter, setSectionFilter] = useState('all');
  const [deviceFilter, setDeviceFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [imageDims, setImageDims] = useState(null);

  const [form, setForm] = useState({
    assetKey: '',
    title: '',
    description: '',
    section: IMAGE_SECTIONS[0],
    deviceVisibility: 'both',
    imageUrl: '',
    cropPosition: 'center',
    displayPosition: 1,
    enabled: true
  });

  // Mobile Hero Dedicated Quick-Control State
  const mobileHeroAsset = assets.find(a => a.assetKey === 'mobile_hero_primary') || null;
  const [mobileHeroCrop, setMobileHeroCrop] = useState(mobileHeroAsset?.cropPosition || 'center');
  const [mobileHeroUrl, setMobileHeroUrl] = useState(mobileHeroAsset?.imageUrl || '');
  const [mobileHeroUploading, setMobileHeroUploading] = useState(false);
  const [mobileHeroProgress, setMobileHeroProgress] = useState(0);

  const syncMobileHeroState = (asset) => {
    if (asset) {
      setMobileHeroUrl(asset.imageUrl || '');
      setMobileHeroCrop(asset.cropPosition || 'center');
    }
  };

  const handleOpenAdd = () => {
    setEditingAsset(null);
    setImageDims(null);
    setForm({
      assetKey: '',
      title: '',
      description: '',
      section: sectionFilter !== 'all' ? sectionFilter : IMAGE_SECTIONS[0],
      deviceVisibility: deviceFilter !== 'all' ? deviceFilter : 'both',
      imageUrl: '',
      cropPosition: 'center',
      displayPosition: assets.length + 1,
      enabled: true
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (asset) => {
    setEditingAsset(asset);
    setImageDims(null);
    setForm({
      assetKey: asset.assetKey || '',
      title: asset.title || '',
      description: asset.description || '',
      section: asset.section || IMAGE_SECTIONS[0],
      deviceVisibility: asset.deviceVisibility || 'both',
      imageUrl: asset.imageUrl || '',
      cropPosition: asset.cropPosition || 'center',
      displayPosition: asset.displayPosition || 1,
      enabled: asset.enabled !== false
    });
    setModalOpen(true);
  };

  const processFileUpload = async (file, target = 'modal') => {
    const check = validateImageFile(file);
    if (!check.valid) {
      showToast(check.error, 'error');
      return;
    }

    const dims = await getImageDimensions(file);
    if (target === 'mobileHero') {
      setMobileHeroUploading(true);
      setMobileHeroProgress(10);
      try {
        const res = await uploadImage(file, {
          token,
          section: 'Mobile App Hero Section Graphics',
          onProgress: setMobileHeroProgress
        });
        setMobileHeroUrl(res.url);
        showToast(`Mobile hero image uploaded (${dims.width || '?'}x${dims.height || '?'}px). Click Publish Changes to go live.`);
      } catch (err) {
        showToast(err.message || 'Upload failed', 'error');
      } finally {
        setMobileHeroUploading(false);
      }
    } else {
      setUploading(true);
      setUploadProgress(10);
      setImageDims(dims);
      try {
        const res = await uploadImage(file, {
          token,
          section: form.section,
          onProgress: setUploadProgress
        });
        setForm(prev => ({ ...prev, imageUrl: res.url }));
        showToast(`Image uploaded (${dims.width || '?'}x${dims.height || '?'}px)`);
      } catch (err) {
        showToast(err.message || 'Upload failed', 'error');
      } finally {
        setUploading(false);
      }
    }
  };

  const handlePublishMobileHero = async () => {
    if (!mobileHeroAsset) return;
    const nextUrl = mobileHeroUrl || mobileHeroAsset.imageUrl;
    try {
      const updated = await api.updateAsset(
        mobileHeroAsset.id,
        {
          imageUrl: nextUrl,
          cropPosition: mobileHeroCrop,
          enabled: true,
          deviceVisibility: 'mobile'
        },
        token
      );
      syncMobileHeroState(updated);
      showToast('Mobile App Hero Graphic published live across mobile views!');
      onRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to publish mobile hero graphic', 'error');
    }
  };

  const handleRestoreMobileHero = async () => {
    if (!mobileHeroAsset) return;
    try {
      const restored = await api.restoreAsset(mobileHeroAsset.id, token);
      syncMobileHeroState(restored);
      showToast('Restored previous Mobile Hero Graphic!');
      onRefresh();
    } catch (err) {
      showToast(err.message || 'No previous image available to restore', 'error');
    }
  };

  const handleSaveModal = async (e) => {
    e.preventDefault();
    if (!form.imageUrl) {
      showToast('Please upload an image or enter an image URL', 'error');
      return;
    }
    try {
      if (editingAsset) {
        await api.updateAsset(editingAsset.id, form, token);
        showToast(`"${form.title}" updated and synced to ${form.deviceVisibility}!`);
      } else {
        await api.createAsset(form, token);
        showToast(`"${form.title}" added and synced live!`);
      }
      setModalOpen(false);
      onRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to save asset', 'error');
    }
  };

  const handleToggleEnabled = async (asset) => {
    try {
      await api.updateAsset(asset.id, { enabled: asset.enabled === false }, token);
      showToast(asset.enabled === false ? `"${asset.title}" enabled` : `"${asset.title}" disabled`);
      onRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to update status', 'error');
    }
  };

  const handleRestoreAsset = async (asset) => {
    try {
      await api.restoreAsset(asset.id, token);
      showToast(`Restored previous image for "${asset.title}"`);
      onRefresh();
    } catch (err) {
      showToast(err.message || 'Nothing to restore', 'error');
    }
  };

  const handleDeleteAsset = async (asset) => {
    if (!window.confirm(`Permanently delete "${asset.title}"? Website & mobile views will stop displaying it.`)) return;
    try {
      await api.deleteAsset(asset.id, token);
      showToast(`Deleted "${asset.title}"`);
      onRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to delete asset', 'error');
    }
  };

  const filteredAssets = assets.filter(a => {
    const matchSection = sectionFilter === 'all' || a.section === sectionFilter;
    const matchDevice = deviceFilter === 'all' || a.deviceVisibility === deviceFilter;
    return matchSection && matchDevice;
  });

  const activeMobilePreviewUrl = getVersionedAssetUrl(
    mobileHeroUrl || mobileHeroAsset?.imageUrl || '/assets/hero-slide-1-plots-mobile.png',
    mobileHeroAsset?.version
  );

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-white flex items-center space-x-2.5">
            <ImageIcon className="w-7 h-7 text-gold-400" />
            <span>App & Website Image Management</span>
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Centralized asset manager synchronized live to Website, Mobile View, Login, Banners, and Brand Graphics.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="py-2.5 px-4 rounded-xl gold-gradient-btn text-black font-extrabold text-xs flex items-center space-x-1.5 shadow-lg self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 text-black" />
          <span>Add Image Asset</span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* DEDICATED MOBILE APP HERO SECTION MANAGEMENT */}
      {/* ========================================================= */}
      {mobileHeroAsset && (
        <div className="bg-gradient-to-br from-neutral-900 via-neutral-900 to-black border-2 border-gold-500/40 rounded-3xl p-6 sm:p-7 shadow-2xl">
          <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center">
            {/* Phone Frame Live Preview */}
            <div className="w-full sm:w-64 shrink-0 mx-auto lg:mx-0">
              <div className="rounded-[28px] border-4 border-neutral-700 bg-black overflow-hidden shadow-2xl relative aspect-[9/14]">
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-16 h-1.5 bg-neutral-700 rounded-full z-20"></div>
                <img
                  src={activeMobilePreviewUrl}
                  alt="Mobile Hero Preview"
                  className={`w-full h-full object-cover object-${mobileHeroCrop || 'center'}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gold-400">Live Mobile Preview</span>
                  <span className="text-xs font-serif font-bold text-white mt-0.5">Super Best Properties</span>
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="flex-1 space-y-4 w-full">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-gold-500/15 border border-gold-400/40 text-gold-300 text-xs font-bold">
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Mobile App Hero Section Management</span>
                </div>
                <span className="text-[11px] text-neutral-400 font-mono">
                  v{mobileHeroAsset.version || 1} • Synced Live
                </span>
              </div>

              <p className="text-xs text-neutral-300 leading-relaxed">
                Upload or replace the mobile hero graphic below, adjust crop positioning, and click <strong>Publish Changes</strong> to update the mobile view immediately without redeploying.
              </p>

              {/* Drag & Drop / Browse Upload */}
              <div
                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) processFileUpload(file, 'mobileHero');
                }}
                className={`border-2 border-dashed rounded-2xl p-4 text-center transition-all ${
                  dragActive ? 'border-gold-400 bg-gold-500/10' : 'border-neutral-700 bg-neutral-950/60'
                }`}
              >
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="text-left">
                    <p className="text-xs font-bold text-white">Drag & drop mobile hero image or browse</p>
                    <p className="text-[11px] text-neutral-400">JPG, PNG, WebP up to 10MB • Recommended 1080×1920</p>
                  </div>
                  <label className="py-2 px-4 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-gold-400 border border-gold-500/40 font-bold text-xs cursor-pointer flex items-center space-x-1.5 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{mobileHeroUploading ? 'Uploading...' : 'Upload Mobile Graphic'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) processFileUpload(file, 'mobileHero');
                      }}
                    />
                  </label>
                </div>

                {mobileHeroUploading && (
                  <div className="mt-3 w-full bg-neutral-800 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-gold-400 h-full transition-all" style={{ width: `${mobileHeroProgress}%` }}></div>
                  </div>
                )}
              </div>

              {/* URL + Crop Position */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-bold uppercase text-neutral-400 mb-1">Mobile Image URL</label>
                  <input
                    type="text"
                    value={mobileHeroUrl || mobileHeroAsset.imageUrl || ''}
                    onChange={(e) => setMobileHeroUrl(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-gold-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-neutral-400 mb-1">Crop / Position</label>
                  <select
                    value={mobileHeroCrop}
                    onChange={(e) => setMobileHeroCrop(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-gold-500"
                  >
                    {CROP_POSITIONS.map(c => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Publish & Restore Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={handlePublishMobileHero}
                  className="py-2.5 px-5 rounded-xl gold-gradient-btn text-black font-extrabold text-xs flex items-center space-x-1.5 shadow-lg"
                >
                  <CheckCircle2 className="w-4 h-4 text-black" />
                  <span>Publish Changes</span>
                </button>
                <button
                  onClick={handleRestoreMobileHero}
                  className="py-2.5 px-4 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-bold text-xs flex items-center space-x-1.5 border border-neutral-700"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-gold-400" />
                  <span>Restore Previous Image</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* FILTERS FOR CENTRALIZED IMAGE ASSETS */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 rounded-2xl bg-neutral-900 border border-neutral-800">
        <div>
          <label className="block text-[10px] font-bold uppercase text-neutral-400 mb-1">Section Category</label>
          <select
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value)}
            className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-gold-500"
          >
            <option value="all">All Sections ({assets.length})</option>
            {IMAGE_SECTIONS.map(sec => (
              <option key={sec} value={sec}>{sec}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase text-neutral-400 mb-1">Device Visibility</label>
          <select
            value={deviceFilter}
            onChange={(e) => setDeviceFilter(e.target.value)}
            className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-gold-500"
          >
            <option value="all">All Devices</option>
            <option value="website">Website Only</option>
            <option value="mobile">Mobile App Only</option>
            <option value="both">Both (Website & Mobile)</option>
          </select>
        </div>

        <div className="flex items-end justify-between text-xs text-neutral-400 pb-2 px-1 font-semibold">
          <span>Showing {filteredAssets.length} of {assets.length} centralized assets</span>
        </div>
      </div>

      {/* ========================================================= */}
      {/* CENTRALIZED IMAGE ASSET CARDS */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAssets.map(asset => (
          <div
            key={asset.id}
            className={`bg-neutral-900 border rounded-3xl overflow-hidden flex flex-col justify-between transition-all shadow-xl ${
              asset.enabled !== false ? 'border-neutral-800 hover:border-gold-500/50' : 'border-neutral-800/40 opacity-65'
            }`}
          >
            <div>
              <div className="relative h-44 bg-neutral-950 overflow-hidden group">
                <img
                  src={getVersionedAssetUrl(asset.imageUrl, asset.version)}
                  alt={asset.title}
                  className={`w-full h-full object-cover object-${asset.cropPosition || 'center'} group-hover:scale-105 transition-transform duration-500`}
                />
                <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                  <span className="px-2.5 py-1 rounded-full bg-black/85 backdrop-blur-md text-[10px] font-bold text-gold-300 border border-gold-500/30 flex items-center space-x-1">
                    {asset.deviceVisibility === 'mobile' && <Smartphone className="w-3 h-3" />}
                    {asset.deviceVisibility === 'website' && <Monitor className="w-3 h-3" />}
                    {asset.deviceVisibility === 'both' && <Layers className="w-3 h-3" />}
                    <span className="uppercase">{asset.deviceVisibility}</span>
                  </span>
                </div>
                <div className="absolute top-3 right-3">
                  <button
                    onClick={() => handleToggleEnabled(asset)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase flex items-center space-x-1 ${
                      asset.enabled !== false ? 'bg-emerald-600 text-white' : 'bg-neutral-800 text-neutral-400'
                    }`}
                  >
                    {asset.enabled !== false ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    <span>{asset.enabled !== false ? 'Enabled' : 'Disabled'}</span>
                  </button>
                </div>
              </div>

              <div className="p-5 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gold-400 block">
                  {asset.section} • Pos #{asset.displayPosition || 1}
                </span>
                <h3 className="font-bold text-white text-sm">{asset.title}</h3>
                <p className="text-xs text-neutral-400 line-clamp-2">{asset.description}</p>
                <div className="text-[10px] font-mono text-neutral-500 truncate pt-1">
                  Key: {asset.assetKey} • v{asset.version || 1}
                </div>
              </div>
            </div>

            <div className="p-4 bg-neutral-950/60 border-t border-neutral-800/80 flex items-center justify-between gap-2">
              <button
                onClick={() => handleRestoreAsset(asset)}
                disabled={!asset.previousImageUrl}
                className="px-2.5 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40 text-neutral-300 text-[11px] font-bold flex items-center space-x-1"
                title="Restore previous image"
              >
                <RotateCcw className="w-3 h-3 text-gold-400" />
                <span>Restore</span>
              </button>

              <div className="flex items-center space-x-1.5">
                <button
                  onClick={() => handleOpenEdit(asset)}
                  className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-bold flex items-center space-x-1"
                >
                  <Edit3 className="w-3.5 h-3.5 text-gold-400" />
                  <span>Edit / Replace</span>
                </button>
                <button
                  onClick={() => handleDeleteAsset(asset)}
                  className="p-1.5 rounded-xl bg-red-950/60 hover:bg-red-900 text-red-300"
                  title="Delete Asset"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ========================================================= */}
      {/* ADD / EDIT / REPLACE ASSET MODAL */}
      {/* ========================================================= */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 my-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
              <h2 className="text-xl font-serif font-bold text-white">
                {editingAsset ? `Edit Asset: ${editingAsset.title}` : 'Add Centralized Image Asset'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="mt-6 space-y-4">
              {/* Dual Preview: Desktop & Mobile */}
              {form.imageUrl && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-neutral-950 border border-neutral-800">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-neutral-400 flex items-center space-x-1 mb-2">
                      <Monitor className="w-3 h-3 text-gold-400" />
                      <span>Website Preview</span>
                    </span>
                    <div className="h-28 rounded-xl overflow-hidden border border-neutral-800 bg-black">
                      <img src={form.imageUrl} alt="Website preview" className={`w-full h-full object-cover object-${form.cropPosition}`} />
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-neutral-400 flex items-center space-x-1 mb-2">
                      <Smartphone className="w-3 h-3 text-gold-400" />
                      <span>Mobile Preview</span>
                    </span>
                    <div className="h-28 w-20 mx-auto rounded-xl overflow-hidden border-2 border-neutral-700 bg-black">
                      <img src={form.imageUrl} alt="Mobile preview" className={`w-full h-full object-cover object-${form.cropPosition}`} />
                    </div>
                  </div>
                </div>
              )}

              {/* Upload Dropzone */}
              <div className="p-4 rounded-2xl border-2 border-dashed border-neutral-700 bg-neutral-950/60 space-y-2">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-white">Upload / Replace Image File</p>
                    <p className="text-[11px] text-neutral-400">
                      JPG, PNG, WebP, SVG (max 10MB){imageDims?.width ? ` • ${imageDims.width}×${imageDims.height}px` : ''}
                    </p>
                  </div>
                  <label className="py-2 px-4 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-gold-400 border border-gold-500/40 font-bold text-xs cursor-pointer flex items-center space-x-1.5 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading ? 'Uploading...' : 'Browse File'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) processFileUpload(file, 'modal');
                      }}
                    />
                  </label>
                </div>
                {uploading && (
                  <div className="w-full bg-neutral-800 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-gold-400 h-full transition-all" style={{ width: `${uploadProgress}%` }}></div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Image URL *</label>
                <input
                  type="text"
                  required
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="/uploads/image.png"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-gold-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Image Title *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Section *</label>
                  <select
                    value={form.section}
                    onChange={(e) => setForm({ ...form, section: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  >
                    {IMAGE_SECTIONS.map(sec => (
                      <option key={sec} value={sec}>{sec}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Device Visibility</label>
                  <select
                    value={form.deviceVisibility}
                    onChange={(e) => setForm({ ...form, deviceVisibility: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  >
                    <option value="both">Both (Website & Mobile)</option>
                    <option value="website">Website Only</option>
                    <option value="mobile">Mobile App Only</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Crop Position</label>
                  <select
                    value={form.cropPosition}
                    onChange={(e) => setForm({ ...form, cropPosition: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  >
                    {CROP_POSITIONS.map(c => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Display Position</label>
                  <input
                    type="number"
                    min="1"
                    value={form.displayPosition}
                    onChange={(e) => setForm({ ...form, displayPosition: Number(e.target.value) })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-neutral-300 mb-1">Image Description</label>
                <textarea
                  rows="2"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-gold-500"
                />
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="assetEnabled"
                  checked={form.enabled}
                  onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
                  className="rounded border-neutral-700 text-gold-500 focus:ring-gold-500"
                />
                <label htmlFor="assetEnabled" className="text-xs font-bold text-neutral-300">
                  Enable & publish live on selected devices
                </label>
              </div>

              <div className="pt-4 border-t border-neutral-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="py-2.5 px-4 rounded-xl bg-neutral-800 text-xs font-bold text-neutral-300"
                >
                  Cancel
                </button>
                <button type="submit" className="py-2.5 px-6 rounded-xl gold-gradient-btn text-black font-extrabold text-xs shadow-lg">
                  {editingAsset ? 'Save & Sync Live' : 'Create & Sync Asset'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
