import {
  initialCategories,
  initialProperties,
  initialProjects,
  initialServices,
  initialSliders,
  initialTestimonials,
  initialSettings,
  initialSiteContent,
  initialSiteAssets
} from '../data/mockData.js';

export function getVersionedAssetUrl(url, version) {
  if (!url) return '';
  if (url.startsWith('data:') || url.startsWith('blob:')) return url;
  if (!version) return url;
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}v=${encodeURIComponent(version)}`;
}

function notifyAssetsSync() {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel('sbp_assets_sync');
      ch.postMessage({ updatedAt: Date.now() });
      ch.close();
    }
  } catch {}
}

const API_BASE = '/api';

export { initialServices, initialSliders, initialTestimonials, initialSettings };

// Helper to normalize property records so images and amenities are ALWAYS arrays
export function normalizeProperty(p) {
  if (!p) return null;

  let images = [];
  if (Array.isArray(p.images)) {
    images = p.images.filter(Boolean);
  } else if (typeof p.images === 'string' && p.images.trim()) {
    try {
      const parsed = JSON.parse(p.images);
      images = Array.isArray(parsed) ? parsed.filter(Boolean) : [p.images.trim()];
    } catch {
      images = [p.images.trim()];
    }
  } else if (p.image && typeof p.image === 'string' && p.image.trim()) {
    images = [p.image.trim()];
  }

  if (images.length === 0) {
    images = ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80'];
  }

  let amenities = [];
  if (Array.isArray(p.amenities)) {
    amenities = p.amenities.filter(Boolean);
  } else if (typeof p.amenities === 'string' && p.amenities.trim()) {
    try {
      const parsed = JSON.parse(p.amenities);
      amenities = Array.isArray(parsed) ? parsed.filter(Boolean) : p.amenities.split(',').map(s => s.trim()).filter(Boolean);
    } catch {
      amenities = p.amenities.split(',').map(s => s.trim()).filter(Boolean);
    }
  }

  return {
    id: p.id,
    title: p.title || 'Untitled Property',
    slug: p.slug || (p.title ? p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') : 'property'),
    categorySlug: p.category_slug || p.categorySlug || 'apartments',
    categoryName: p.category_name || p.categoryName || 'Apartment',
    price: p.price || 'Price on Request',
    priceNumber: typeof p.price_number === 'number' ? p.price_number : (typeof p.priceNumber === 'number' ? p.priceNumber : 0),
    location: p.location || 'Hyderabad, Telangana',
    city: p.city || 'Hyderabad',
    area: p.area || '1,200 Sq.Ft',
    areaSqFt: typeof p.area_sq_ft === 'number' ? p.area_sq_ft : (typeof p.areaSqFt === 'number' ? p.areaSqFt : 1200),
    bedrooms: p.bedrooms || '3 BHK',
    bathrooms: p.bathrooms || '3 Baths',
    status: p.status || 'Available',
    featured: p.featured === true,
    published: p.published !== false,
    description: p.description || '',
    mapCoordinates: p.map_coordinates || p.mapCoordinates || '17.3850, 78.4867',
    createdDate: p.created_at || p.createdDate || p.createdAt || new Date().toISOString(),
    images,
    amenities
  };
}

// -------------------------------------------------------------
// LOCAL CACHE HELPERS (RESILIENCE FALLBACK)
// -------------------------------------------------------------
function getLocal(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed) return parsed;
    }
  } catch {}
  return fallback;
}

function saveLocal(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {}
}

// Safe fetch helper (always bypasses browser HTTP cache for live CMS sync)
async function fetchAPI(endpoint, options = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      cache: 'no-store',
      ...options,
      signal: controller.signal
    });
    clearTimeout(id);
    return res;
  } catch (err) {
    clearTimeout(id);
    throw err;
  }
}

function authHeaders(token) {
  const resolved = token || (typeof localStorage !== 'undefined' ? localStorage.getItem('sbp_admin_token') : '') || 'sbp-admin-token-2026';
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${resolved}`
  };
}

export const api = {
  // =========================================================
  // 1. AUTHENTICATION
  // =========================================================
  async login(username, password) {
    try {
      const res = await fetchAPI('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.token) {
          localStorage.setItem('sbp_admin_token', data.token);
        }
        return data;
      }
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Invalid username or password');
    } catch (err) {
      // Offline fallback for local admin testing
      if (
        (username === 'admin' && password === 'admin123') ||
        (username === 'superbestproperties@gmail.com' && password === 'Admin@2026')
      ) {
        const token = 'sbp-admin-token-2026';
        localStorage.setItem('sbp_admin_token', token);
        return { success: true, token, user: { username } };
      }
      throw err;
    }
  },

  async logout() {
    localStorage.removeItem('sbp_admin_token');
  },

  async verifySession(token) {
    try {
      const res = await fetchAPI('/auth/verify', {
        headers: authHeaders(token)
      });
      return res.ok;
    } catch {
      return true; // Network offline - keep session
    }
  },

  // =========================================================
  // 2. HERO SLIDERS
  // =========================================================
  async getSliders() {
    try {
      const res = await fetchAPI('/sliders');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          saveLocal('sbp_db_sliders', data);
          return data;
        }
      }
    } catch {}
    return getLocal('sbp_db_sliders', [...initialSliders]);
  },

  async createSlider(slideData, token) {
    const res = await fetchAPI('/sliders', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(slideData)
    });
    if (!res.ok) throw new Error('Failed to create slide');
    const created = await res.json();
    const list = getLocal('sbp_db_sliders', [...initialSliders]);
    saveLocal('sbp_db_sliders', [...list, created]);
    notifyAssetsSync();
    return created;
  },

  async updateSlider(id, slideData, token) {
    const res = await fetchAPI(`/sliders/${id}`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(slideData)
    });
    if (!res.ok) throw new Error('Failed to update slide');
    const updated = await res.json();
    const list = getLocal('sbp_db_sliders', [...initialSliders]).map(s => (s.id === id ? updated : s));
    saveLocal('sbp_db_sliders', list);
    notifyAssetsSync();
    return updated;
  },

  async deleteSlider(id, token) {
    const res = await fetchAPI(`/sliders/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token)
    });
    if (!res.ok) throw new Error('Failed to delete slide');
    const list = getLocal('sbp_db_sliders', [...initialSliders]).filter(s => s.id !== id);
    saveLocal('sbp_db_sliders', list);
    notifyAssetsSync();
    return { success: true };
  },

  async reorderSliders(orderedIds, token) {
    const res = await fetchAPI('/sliders/reorder', {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify({ orderedIds })
    });
    if (res.ok) {
      const reordered = await res.json();
      saveLocal('sbp_db_sliders', reordered);
      notifyAssetsSync();
      return reordered;
    }
    return getLocal('sbp_db_sliders', [...initialSliders]);
  },

  // =========================================================
  // 3. PROPERTIES
  // =========================================================
  async getProperties(params = {}) {
    let list = null;
    try {
      const query = new URLSearchParams(params).toString();
      const res = await fetchAPI(`/properties${query ? `?${query}` : ''}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          list = data.map(normalizeProperty);
          if (!query) saveLocal('sbp_db_properties', list);
          return list;
        }
      }
    } catch {}

    list = getLocal('sbp_db_properties', initialProperties).map(normalizeProperty);
    if (params.type && params.type !== 'all') {
      list = list.filter(p => p.categorySlug === params.type || (p.categoryName || '').toLowerCase() === params.type.toLowerCase());
    }
    if (params.featured === 'true' || params.featured === true) {
      list = list.filter(p => p.featured === true);
    }
    if (params.search) {
      const s = params.search.toLowerCase();
      list = list.filter(p =>
        (p.title || '').toLowerCase().includes(s) ||
        (p.location || '').toLowerCase().includes(s)
      );
    }
    return list;
  },

  async getProperty(idOrSlug) {
    try {
      const res = await fetchAPI(`/properties/${idOrSlug}`);
      if (res.ok) {
        const data = await res.json();
        return {
          property: normalizeProperty(data.property),
          similar: (data.similar || []).map(normalizeProperty)
        };
      }
    } catch {}

    const all = getLocal('sbp_db_properties', initialProperties).map(normalizeProperty);
    const prop = all.find(p => p.id === idOrSlug || p.slug === idOrSlug);
    if (!prop) throw new Error('Property not found');
    const similar = all.filter(p => p.id !== prop.id && p.categorySlug === prop.categorySlug).slice(0, 3);
    return { property: prop, similar };
  },

  async createProperty(propertyData, token) {
    const res = await fetchAPI('/properties', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(propertyData)
    });
    if (!res.ok) throw new Error('Failed to create property');
    const created = normalizeProperty(await res.json());
    const list = getLocal('sbp_db_properties', initialProperties);
    saveLocal('sbp_db_properties', [created, ...list]);
    return created;
  },

  async updateProperty(id, propertyData, token) {
    const res = await fetchAPI(`/properties/${id}`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(propertyData)
    });
    if (!res.ok) throw new Error('Failed to update property');
    const updated = normalizeProperty(await res.json());
    const list = getLocal('sbp_db_properties', initialProperties).map(p => (p.id === id ? updated : p));
    saveLocal('sbp_db_properties', list);
    notifyAssetsSync();
    return updated;
  },

  async deleteProperty(id, token) {
    const res = await fetchAPI(`/properties/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token)
    });
    if (!res.ok) throw new Error('Failed to delete property');
    const list = getLocal('sbp_db_properties', initialProperties).filter(p => p.id !== id);
    saveLocal('sbp_db_properties', list);
    notifyAssetsSync();
    return { success: true };
  },

  // =========================================================
  // 4. CATEGORIES
  // =========================================================
  async getCategories() {
    try {
      const res = await fetchAPI('/categories');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          saveLocal('sbp_db_categories', data);
          return data;
        }
      }
    } catch {}
    return getLocal('sbp_db_categories', [...initialCategories]);
  },

  async getCategory(slug) {
    try {
      const res = await fetchAPI(`/categories/${slug}`);
      if (res.ok) {
        const data = await res.json();
        return {
          category: data.category,
          properties: (data.properties || []).map(normalizeProperty)
        };
      }
    } catch {}
    const cats = getLocal('sbp_db_categories', [...initialCategories]);
    const category = cats.find(c => c.slug === slug);
    const props = getLocal('sbp_db_properties', initialProperties).filter(p => p.categorySlug === slug).map(normalizeProperty);
    return { category, properties: props };
  },

  async createCategory(categoryData, token) {
    const res = await fetchAPI('/categories', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(categoryData)
    });
    if (!res.ok) throw new Error('Failed to create category');
    const created = await res.json();
    const list = getLocal('sbp_db_categories', [...initialCategories]);
    saveLocal('sbp_db_categories', [...list, created]);
    notifyAssetsSync();
    return created;
  },

  async updateCategory(slug, categoryData, token) {
    const res = await fetchAPI(`/categories/${slug}`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(categoryData)
    });
    if (!res.ok) throw new Error('Failed to update category');
    const updated = await res.json();
    const list = getLocal('sbp_db_categories', [...initialCategories]).map(c => (c.slug === slug || c.id === slug ? updated : c));
    saveLocal('sbp_db_categories', list);
    notifyAssetsSync();
    return updated;
  },

  async deleteCategory(slug, token) {
    const res = await fetchAPI(`/categories/${slug}`, {
      method: 'DELETE',
      headers: authHeaders(token)
    });
    if (!res.ok) throw new Error('Failed to delete category');
    const list = getLocal('sbp_db_categories', [...initialCategories]).filter(c => c.slug !== slug && c.id !== slug);
    saveLocal('sbp_db_categories', list);
    notifyAssetsSync();
    return { success: true };
  },

  // =========================================================
  // 5. PROJECTS
  // =========================================================
  async getProjects() {
    try {
      const res = await fetchAPI('/projects');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          saveLocal('sbp_db_projects', data);
          return data;
        }
      }
    } catch {}
    return getLocal('sbp_db_projects', [...initialProjects]);
  },

  async getProject(idOrSlug) {
    try {
      const res = await fetchAPI(`/projects/${idOrSlug}`);
      if (res.ok) return await res.json();
    } catch {}
    return getLocal('sbp_db_projects', [...initialProjects]).find(p => p.id === idOrSlug || p.slug === idOrSlug);
  },

  async createProject(projectData, token) {
    const res = await fetchAPI('/projects', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(projectData)
    });
    if (!res.ok) throw new Error('Failed to create project');
    const created = await res.json();
    const list = getLocal('sbp_db_projects', [...initialProjects]);
    saveLocal('sbp_db_projects', [...list, created]);
    return created;
  },

  async updateProject(id, projectData, token) {
    const res = await fetchAPI(`/projects/${id}`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(projectData)
    });
    if (!res.ok) throw new Error('Failed to update project');
    const updated = await res.json();
    const list = getLocal('sbp_db_projects', [...initialProjects]).map(p => (p.id === id ? updated : p));
    saveLocal('sbp_db_projects', list);
    return updated;
  },

  async deleteProject(id, token) {
    const res = await fetchAPI(`/projects/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token)
    });
    if (!res.ok) throw new Error('Failed to delete project');
    const list = getLocal('sbp_db_projects', [...initialProjects]).filter(p => p.id !== id);
    saveLocal('sbp_db_projects', list);
    return { success: true };
  },

  // =========================================================
  // 6. SERVICES
  // =========================================================
  async getServices() {
    try {
      const res = await fetchAPI('/services');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          saveLocal('sbp_db_services', data);
          return data;
        }
      }
    } catch {}
    return getLocal('sbp_db_services', [...initialServices]);
  },

  async createService(serviceData, token) {
    const res = await fetchAPI('/services', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(serviceData)
    });
    if (!res.ok) throw new Error('Failed to create service');
    const created = await res.json();
    const list = getLocal('sbp_db_services', [...initialServices]);
    saveLocal('sbp_db_services', [...list, created]);
    return created;
  },

  async updateService(id, serviceData, token) {
    const res = await fetchAPI(`/services/${id}`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(serviceData)
    });
    if (!res.ok) throw new Error('Failed to update service');
    const updated = await res.json();
    const list = getLocal('sbp_db_services', [...initialServices]).map(s => (s.id === id ? updated : s));
    saveLocal('sbp_db_services', list);
    return updated;
  },

  async deleteService(id, token) {
    const res = await fetchAPI(`/services/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token)
    });
    if (!res.ok) throw new Error('Failed to delete service');
    const list = getLocal('sbp_db_services', [...initialServices]).filter(s => s.id !== id);
    saveLocal('sbp_db_services', list);
    return { success: true };
  },

  // =========================================================
  // 7. TESTIMONIALS
  // =========================================================
  async getTestimonials() {
    try {
      const res = await fetchAPI('/testimonials');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          saveLocal('sbp_db_testimonials', data);
          return data;
        }
      }
    } catch {}
    return getLocal('sbp_db_testimonials', [...initialTestimonials]);
  },

  async createTestimonial(testData, token) {
    const res = await fetchAPI('/testimonials', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(testData)
    });
    if (!res.ok) throw new Error('Failed to create testimonial');
    const created = await res.json();
    const list = getLocal('sbp_db_testimonials', [...initialTestimonials]);
    saveLocal('sbp_db_testimonials', [created, ...list]);
    return created;
  },

  async updateTestimonial(id, testData, token) {
    const res = await fetchAPI(`/testimonials/${id}`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(testData)
    });
    if (!res.ok) throw new Error('Failed to update testimonial');
    const updated = await res.json();
    const list = getLocal('sbp_db_testimonials', [...initialTestimonials]).map(t => (t.id === id ? updated : t));
    saveLocal('sbp_db_testimonials', list);
    return updated;
  },

  async deleteTestimonial(id, token) {
    const res = await fetchAPI(`/testimonials/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token)
    });
    if (!res.ok) throw new Error('Failed to delete testimonial');
    const list = getLocal('sbp_db_testimonials', [...initialTestimonials]).filter(t => t.id !== id);
    saveLocal('sbp_db_testimonials', list);
    return { success: true };
  },

  // =========================================================
  // 8. ENQUIRIES / LEADS
  // =========================================================
  async submitEnquiry(enquiryData) {
    const res = await fetchAPI('/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(enquiryData)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to submit enquiry');
    }
    return await res.json();
  },

  async getEnquiries(token) {
    try {
      const res = await fetchAPI('/enquiries', {
        headers: authHeaders(token)
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          saveLocal('sbp_db_enquiries', data);
          return data;
        }
      }
    } catch {}
    return getLocal('sbp_db_enquiries', []);
  },

  async updateEnquiry(id, data, token) {
    const res = await fetchAPI(`/enquiries/${id}`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to update enquiry');
    return await res.json();
  },

  async deleteEnquiry(id, token) {
    const res = await fetchAPI(`/enquiries/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token)
    });
    if (!res.ok) throw new Error('Failed to delete enquiry');
    return { success: true };
  },

  // =========================================================
  // 9. SETTINGS & SITE CONTENT CMS
  // =========================================================
  async getSettings() {
    try {
      const res = await fetchAPI('/settings');
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data === 'object') {
          saveLocal('sbp_db_settings', data);
          return { ...initialSettings, ...data };
        }
      }
    } catch {}
    return getLocal('sbp_db_settings', { ...initialSettings });
  },

  async updateSettings(settingsData, token) {
    const res = await fetchAPI('/settings', {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(settingsData)
    });
    if (!res.ok) throw new Error('Failed to update settings');
    const updated = await res.json();
    saveLocal('sbp_db_settings', updated);
    notifyAssetsSync();
    return updated;
  },

  async getContent() {
    try {
      const res = await fetchAPI('/content');
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data === 'object') {
          saveLocal('sbp_db_content', data);
          return { ...initialSiteContent, ...data };
        }
      }
    } catch {}
    return getLocal('sbp_db_content', { ...initialSiteContent });
  },

  async updateContent(data, token) {
    const res = await fetchAPI('/content', {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to update content');
    const updated = await res.json();
    saveLocal('sbp_db_content', updated);
    notifyAssetsSync();
    return updated;
  },

  // =========================================================
  // 10. MEDIA LIBRARY
  // =========================================================
  async getMediaLibrary() {
    try {
      const res = await fetchAPI('/media');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          saveLocal('sbp_db_media', data);
          return data;
        }
      }
    } catch {}
    return getLocal('sbp_db_media', []);
  },

  async saveMediaAsset(asset, token) {
    const res = await fetchAPI('/media', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(asset)
    });
    if (!res.ok) throw new Error('Failed to save media asset');
    return await res.json();
  },

  async deleteMediaAsset(id, token) {
    const res = await fetchAPI(`/media/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token)
    });
    if (!res.ok) throw new Error('Failed to delete media asset');
    return { success: true };
  },

  // =========================================================
  // 11. ADMIN STATS
  // =========================================================
  async getAdminStats(token) {
    try {
      const res = await fetchAPI('/admin/stats', {
        headers: authHeaders(token)
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {}

    const props = await this.getProperties();
    const cats = await this.getCategories();
    const projs = await this.getProjects();
    const srvs = await this.getServices();
    const slides = await this.getSliders();
    const tests = await this.getTestimonials();
    const enqs = await this.getEnquiries(token);

    return {
      totalProperties: props.length,
      availableProperties: props.filter(p => (p.status || '').toLowerCase() === 'available').length,
      soldProperties: props.filter(p => (p.status || '').toLowerCase() === 'sold').length,
      featuredProperties: props.filter(p => p.featured === true).length,
      publishedProperties: props.filter(p => p.published !== false).length,
      draftProperties: props.filter(p => p.published === false).length,
      totalCategories: cats.length,
      totalProjects: projs.length,
      totalServices: srvs.length,
      totalSliders: slides.length,
      activeSliders: slides.filter(s => s.active !== false).length,
      totalTestimonials: tests.length,
      totalEnquiries: enqs.length,
      newLeadsCount: enqs.filter(e => (e.status || 'new').toLowerCase() === 'new').length,
      totalSections: 9,
      recentActivity: [],
      recentUpdates: [],
      recentEnquiries: enqs.slice(0, 5),
      storageMode: 'Local Cache'
    };
  },

  // =========================================================
  // 12. CENTRALIZED APP & WEBSITE IMAGE ASSETS
  // =========================================================
  async getAssets(params = {}) {
    try {
      const query = new URLSearchParams(params).toString();
      const res = await fetchAPI(`/assets${query ? `?${query}` : ''}`, {
        cache: 'no-store'
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          if (!query) saveLocal('sbp_db_assets', data);
          return data;
        }
      }
    } catch {}
    let list = getLocal('sbp_db_assets', [...initialSiteAssets]);
    if (params.device && params.device !== 'all') {
      list = list.filter(a => a.deviceVisibility === params.device || a.deviceVisibility === 'both');
    }
    if (params.section && params.section !== 'all') {
      list = list.filter(a => a.section === params.section);
    }
    return list;
  },

  async getAssetsVersion() {
    const res = await fetchAPI('/assets/version', { cache: 'no-store' }, 4000);
    if (!res.ok) throw new Error('Failed to check asset version');
    return await res.json();
  },

  async createAsset(assetData, token) {
    const res = await fetchAPI('/assets', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(assetData)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to create image asset');
    }
    const created = await res.json();
    const list = getLocal('sbp_db_assets', [...initialSiteAssets]);
    saveLocal('sbp_db_assets', [...list, created]);
    notifyAssetsSync();
    return created;
  },

  async updateAsset(id, assetData, token) {
    const res = await fetchAPI(`/assets/${id}`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(assetData)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to update image asset');
    }
    const updated = await res.json();
    const list = getLocal('sbp_db_assets', [...initialSiteAssets]).map(a =>
      a.id === updated.id || a.assetKey === updated.assetKey ? updated : a
    );
    saveLocal('sbp_db_assets', list);
    notifyAssetsSync();
    return updated;
  },

  async restoreAsset(id, token) {
    const res = await fetchAPI(`/assets/${id}/restore`, {
      method: 'POST',
      headers: authHeaders(token)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to restore previous image');
    }
    const restored = await res.json();
    const list = getLocal('sbp_db_assets', [...initialSiteAssets]).map(a =>
      a.id === restored.id || a.assetKey === restored.assetKey ? restored : a
    );
    saveLocal('sbp_db_assets', list);
    notifyAssetsSync();
    return restored;
  },

  async deleteAsset(id, token) {
    const res = await fetchAPI(`/assets/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to delete image asset');
    }
    const list = getLocal('sbp_db_assets', [...initialSiteAssets]).filter(a => a.id !== id && a.assetKey !== id);
    saveLocal('sbp_db_assets', list);
    notifyAssetsSync();
    return { success: true };
  }
};
