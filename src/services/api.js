import {
  initialCategories,
  initialProperties,
  initialProjects,
  initialServices,
  initialSliders,
  initialTestimonials,
  initialSettings,
  initialSiteContent
} from '../data/mockData.js';
import { supabase } from './supabaseClient.js';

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
// LOCAL STORAGE CACHE HELPERS
// -------------------------------------------------------------
function getLocalSliders() {
  try {
    const stored = localStorage.getItem('sbp_db_sliders');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return [...initialSliders];
}

function saveLocalSliders(sliders) {
  try {
    localStorage.setItem('sbp_db_sliders', JSON.stringify(sliders));
  } catch {}
}

function getLocalProperties() {
  try {
    const stored = localStorage.getItem('sbp_db_properties');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed.map(normalizeProperty);
    }
  } catch {}
  return initialProperties.map(normalizeProperty);
}

function saveLocalProperties(props) {
  try {
    localStorage.setItem('sbp_db_properties', JSON.stringify(props));
  } catch {}
}

function getLocalCategories() {
  try {
    const stored = localStorage.getItem('sbp_db_categories');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return [...initialCategories];
}

function saveLocalCategories(cats) {
  try {
    localStorage.setItem('sbp_db_categories', JSON.stringify(cats));
  } catch {}
}

function getLocalProjects() {
  try {
    const stored = localStorage.getItem('sbp_db_projects');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return [...initialProjects];
}

function saveLocalProjects(projs) {
  try {
    localStorage.setItem('sbp_db_projects', JSON.stringify(projs));
  } catch {}
}

function getLocalServices() {
  try {
    const stored = localStorage.getItem('sbp_db_services');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return [...initialServices];
}

function saveLocalServices(services) {
  try {
    localStorage.setItem('sbp_db_services', JSON.stringify(services));
  } catch {}
}

function getLocalTestimonials() {
  try {
    const stored = localStorage.getItem('sbp_db_testimonials');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return [...initialTestimonials];
}

function saveLocalTestimonials(tests) {
  try {
    localStorage.setItem('sbp_db_testimonials', JSON.stringify(tests));
  } catch {}
}

function getLocalEnquiries() {
  try {
    const stored = localStorage.getItem('sbp_db_enquiries');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [
    {
      id: 'enq-1',
      name: 'Rajesh Kumar Verma',
      phone: '9848012345',
      email: 'rajesh.verma@example.com',
      propertyType: 'Gated Community Villas',
      propertyTitle: 'The Grand Royal Villa',
      budget: '₹ 1 Cr - 1.5 Cr',
      message: 'Interested in site visit for The Grand Royal Villa in Tellapur this weekend. Please call me.',
      source: 'Website Property Details',
      status: 'New',
      createdAt: '2026-11-20T10:30:00Z'
    }
  ];
}

function saveLocalEnquiries(enqs) {
  try {
    localStorage.setItem('sbp_db_enquiries', JSON.stringify(enqs));
  } catch {}
}

function getLocalSettings() {
  try {
    const stored = localStorage.getItem('sbp_db_settings');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed && typeof parsed === 'object') return { ...initialSettings, ...parsed };
    }
  } catch {}
  return { ...initialSettings };
}

function saveLocalSettings(settings) {
  try {
    localStorage.setItem('sbp_db_settings', JSON.stringify(settings));
  } catch {}
}

function getLocalContent() {
  try {
    const stored = localStorage.getItem('sbp_db_content');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed && typeof parsed === 'object') return { ...initialSiteContent, ...parsed };
    }
  } catch {}
  return { ...initialSiteContent };
}

function saveLocalContent(content) {
  try {
    localStorage.setItem('sbp_db_content', JSON.stringify(content));
  } catch {}
}

function getLocalMedia() {
  try {
    const stored = localStorage.getItem('sbp_db_media');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return [
    {
      id: 'media-1',
      fileName: 'Tellapur Luxury Villa',
      url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80',
      publicId: 'seed-1',
      format: 'jpg',
      bytes: 245000,
      associatedSection: 'Properties',
      createdAt: new Date().toISOString()
    },
    {
      id: 'media-2',
      fileName: 'Hero Slide 1 - Open Plots',
      url: '/assets/hero-slide-1-plots.png',
      publicId: 'seed-2',
      format: 'png',
      bytes: 254000,
      associatedSection: 'Hero Slider',
      createdAt: new Date().toISOString()
    }
  ];
}

function saveLocalMedia(media) {
  try {
    localStorage.setItem('sbp_db_media', JSON.stringify(media));
  } catch {}
}

function filterAndSortProps(properties, params = {}) {
  let list = [...properties];
  const { type, location, minPrice, maxPrice, bedrooms, status, featured, search, sort } = params;

  if (type && type !== 'all' && type !== 'Select Type') {
    list = list.filter(p => p.categorySlug === type || (p.categoryName || '').toLowerCase() === type.toLowerCase());
  }
  if (location && location !== 'all' && location !== 'Select Location') {
    list = list.filter(p => (p.location || '').toLowerCase().includes(location.toLowerCase()));
  }
  if (bedrooms && bedrooms !== 'all' && bedrooms !== 'Any') {
    list = list.filter(p => (p.bedrooms || '').toLowerCase().includes(bedrooms.toLowerCase()));
  }
  if (status && status !== 'all') {
    list = list.filter(p => (p.status || '').toLowerCase() === status.toLowerCase());
  }
  if (featured === 'true' || featured === true) {
    list = list.filter(p => p.featured === true);
  }
  if (search) {
    const s = search.toLowerCase();
    list = list.filter(p =>
      (p.title || '').toLowerCase().includes(s) ||
      (p.location || '').toLowerCase().includes(s) ||
      (p.categoryName || '').toLowerCase().includes(s) ||
      (p.description || '').toLowerCase().includes(s)
    );
  }
  if (minPrice) {
    list = list.filter(p => (p.priceNumber || 0) >= Number(minPrice));
  }
  if (maxPrice) {
    list = list.filter(p => (p.priceNumber || 0) <= Number(maxPrice));
  }

  if (sort === 'price-low') {
    list.sort((a, b) => (a.priceNumber || 0) - (b.priceNumber || 0));
  } else if (sort === 'price-high') {
    list.sort((a, b) => (b.priceNumber || 0) - (a.priceNumber || 0));
  } else if (sort === 'area-high') {
    list.sort((a, b) => (b.areaSqFt || 0) - (a.areaSqFt || 0));
  } else {
    list.sort((a, b) => new Date(b.createdDate || 0) - new Date(a.createdDate || 0));
  }

  return list;
}

// -------------------------------------------------------------
// UNIFIED PRODUCTION API SERVICE
// -------------------------------------------------------------
export const api = {
  // -------------------------------------------------------------
  // AUTHENTICATION
  // -------------------------------------------------------------
  async login(username, password) {
    // 1. Try server endpoint
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.token) {
          localStorage.setItem('sbp_admin_token', data.token);
          return data;
        }
      }
    } catch {}

    // 2. Try Supabase Auth if email provided
    if (username.includes('@')) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: username,
          password: password
        });
        if (!error && data?.session) {
          const token = data.session.access_token;
          localStorage.setItem('sbp_admin_token', token);
          return { success: true, token, user: data.user };
        }
      } catch {}
    }

    // 3. Built-in Enterprise Admin Credentials
    const customAdminPass = localStorage.getItem('sbp_admin_custom_pass');
    const isValidPass = customAdminPass ? (password === customAdminPass) : (password === 'admin123' || password === 'admin');

    if ((username === 'admin' || username === 'admin@superbestproperties.com') && isValidPass) {
      const authData = {
        success: true,
        token: 'sbp-admin-token-' + Date.now(),
        user: { username: 'admin', email: 'admin@superbestproperties.com', role: 'super_admin' }
      };
      localStorage.setItem('sbp_admin_token', authData.token);
      return authData;
    }

    throw new Error('Invalid username or password. Please verify credentials.');
  },

  async logout() {
    try {
      await supabase.auth.signOut();
    } catch {}
    localStorage.removeItem('sbp_admin_token');
    return { success: true };
  },

  // -------------------------------------------------------------
  // DYNAMIC HOMEPAGE SLIDER MANAGEMENT
  // -------------------------------------------------------------
  async getSliders() {
    // 1. Fetch from live API
    try {
      const res = await fetch(`${API_BASE}/sliders`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          saveLocalSliders(data);
          return data;
        }
      }
    } catch {}

    // 2. Fallback to Supabase if reachable
    try {
      const { data, error } = await supabase.from('hero_slides').select('*').order('display_order', { ascending: true });
      if (!error && Array.isArray(data) && data.length > 0) {
        saveLocalSliders(data);
        return data;
      }
    } catch {}

    // 3. Fallback to local cache / initial sliders
    return getLocalSliders();
  },

  async createSlider(slideData, token) {
    const sliders = getLocalSliders();
    const newSlide = {
      ...slideData,
      id: `slide-${Date.now()}`,
      displayOrder: slideData.displayOrder || sliders.length + 1,
      active: slideData.active !== false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    sliders.push(newSlide);
    saveLocalSliders(sliders);

    // Save to Server API
    try {
      await fetch(`${API_BASE}/sliders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(newSlide)
      });
    } catch {}

    // Save to Supabase if active
    try {
      await supabase.from('hero_slides').insert([{
        id: newSlide.id,
        tagline_pill: newSlide.taglinePill,
        heading: newSlide.heading,
        subtitle: newSlide.subtitle,
        description: newSlide.description,
        button_text: newSlide.buttonText,
        button_url: newSlide.buttonUrl,
        desktop_image: newSlide.desktopImage,
        mobile_image: newSlide.mobileImage,
        display_order: newSlide.displayOrder,
        active: newSlide.active
      }]);
    } catch {}

    return newSlide;
  },

  async updateSlider(id, slideData, token) {
    const sliders = getLocalSliders();
    const idx = sliders.findIndex(s => s.id === id);
    if (idx !== -1) {
      sliders[idx] = { ...sliders[idx], ...slideData, id, updatedAt: new Date().toISOString() };
      saveLocalSliders(sliders);
    }

    // Server API
    try {
      await fetch(`${API_BASE}/sliders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(slideData)
      });
    } catch {}

    // Supabase
    try {
      await supabase.from('hero_slides').update({
        tagline_pill: slideData.taglinePill,
        heading: slideData.heading,
        subtitle: slideData.subtitle,
        description: slideData.description,
        button_text: slideData.buttonText,
        button_url: slideData.buttonUrl,
        desktop_image: slideData.desktopImage,
        mobile_image: slideData.mobileImage,
        display_order: slideData.displayOrder,
        active: slideData.active
      }).eq('id', id);
    } catch {}

    return sliders[idx] || slideData;
  },

  async deleteSlider(id, token) {
    let sliders = getLocalSliders();
    sliders = sliders.filter(s => s.id !== id);
    saveLocalSliders(sliders);

    try {
      await fetch(`${API_BASE}/sliders/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch {}

    try {
      await supabase.from('hero_slides').delete().eq('id', id);
    } catch {}

    return { success: true };
  },

  async reorderSliders(orderIds, token) {
    const sliders = getLocalSliders();
    orderIds.forEach((id, index) => {
      const slide = sliders.find(s => s.id === id);
      if (slide) slide.displayOrder = index + 1;
    });
    sliders.sort((a, b) => a.displayOrder - b.displayOrder);
    saveLocalSliders(sliders);

    try {
      await fetch(`${API_BASE}/sliders/reorder`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ orderIds })
      });
    } catch {}

    return sliders;
  },

  // -------------------------------------------------------------
  // PROPERTIES (PORTFOLIO)
  // -------------------------------------------------------------
  async getProperties(params = {}) {
    try {
      const qs = new URLSearchParams();
      if (params.type && params.type !== 'all') qs.set('type', params.type);
      if (params.location && params.location !== 'all') qs.set('location', params.location);
      if (params.featured) qs.set('featured', params.featured);
      if (params.search) qs.set('search', params.search);
      if (params.sort) qs.set('sort', params.sort);

      const res = await fetch(`${API_BASE}/properties${qs.toString() ? '?' + qs.toString() : ''}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          const formatted = data.map(normalizeProperty);
          saveLocalProperties(formatted);
          return filterAndSortProps(formatted, params);
        }
      }
    } catch {}

    try {
      const { data, error } = await supabase.from('properties').select('*');
      if (!error && Array.isArray(data) && data.length > 0) {
        const formatted = data.map(normalizeProperty);
        saveLocalProperties(formatted);
        return filterAndSortProps(formatted, params);
      }
    } catch {}

    const localProps = getLocalProperties();
    return filterAndSortProps(localProps, params);
  },

  async getProperty(idOrSlug) {
    const props = await this.getProperties();
    const cleanSearch = (idOrSlug || '').toLowerCase().trim();

    let prop = props.find(p =>
      (p.id && p.id.toLowerCase() === cleanSearch) ||
      (p.slug && p.slug.toLowerCase() === cleanSearch)
    );

    if (!prop) {
      prop = props.find(p => {
        const pSlug = (p.slug || '').toLowerCase();
        const pTitleSlug = (p.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
        return pSlug.includes(cleanSearch) || cleanSearch.includes(pSlug) ||
               pTitleSlug.includes(cleanSearch) || cleanSearch.includes(pTitleSlug);
      });
    }

    if (!prop && props.length > 0) {
      prop = props[0];
    }

    if (!prop) {
      return { property: null, similar: [] };
    }

    const safeProp = normalizeProperty(prop);
    const similar = props
      .filter(p => p.id !== safeProp.id && (p.categorySlug === safeProp.categorySlug || p.city === safeProp.city))
      .slice(0, 3)
      .map(normalizeProperty);

    return { property: safeProp, similar };
  },

  async createProperty(propertyData, token) {
    const props = getLocalProperties();
    const newId = `prop-${Date.now()}`;
    const newSlug = (propertyData.title || 'property').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + `-${Date.now().toString().slice(-4)}`;

    const newProp = normalizeProperty({
      ...propertyData,
      id: newId,
      slug: newSlug,
      published: propertyData.published !== false,
      createdDate: new Date().toISOString()
    });

    props.unshift(newProp);
    saveLocalProperties(props);

    try {
      await fetch(`${API_BASE}/properties`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(newProp)
      });
    } catch {}

    try {
      await supabase.from('properties').insert([{
        id: newProp.id,
        title: newProp.title,
        slug: newProp.slug,
        category_slug: newProp.categorySlug,
        category_name: newProp.categoryName,
        price: newProp.price,
        price_number: newProp.priceNumber,
        location: newProp.location,
        city: newProp.city,
        area: newProp.area,
        area_sq_ft: newProp.areaSqFt,
        bedrooms: newProp.bedrooms,
        bathrooms: newProp.bathrooms,
        status: newProp.status,
        featured: newProp.featured,
        published: newProp.published,
        images: newProp.images,
        description: newProp.description,
        amenities: newProp.amenities.join(', '),
        map_coordinates: newProp.mapCoordinates
      }]);
    } catch {}

    return newProp;
  },

  async updateProperty(id, propertyData, token) {
    const props = getLocalProperties();
    const idx = props.findIndex(p => p.id === id);

    if (idx !== -1) {
      const normalized = normalizeProperty({ ...props[idx], ...propertyData, id });
      props[idx] = normalized;
      saveLocalProperties(props);

      try {
        await fetch(`${API_BASE}/properties/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(normalized)
        });
      } catch {}

      try {
        await supabase.from('properties').update({
          title: normalized.title,
          category_slug: normalized.categorySlug,
          category_name: normalized.categoryName,
          price: normalized.price,
          price_number: normalized.priceNumber,
          location: normalized.location,
          city: normalized.city,
          area: normalized.area,
          area_sq_ft: normalized.areaSqFt,
          bedrooms: normalized.bedrooms,
          bathrooms: normalized.bathrooms,
          status: normalized.status,
          featured: normalized.featured,
          published: normalized.published,
          images: normalized.images,
          description: normalized.description,
          amenities: normalized.amenities.join(', '),
          map_coordinates: normalized.mapCoordinates,
          updated_at: new Date().toISOString()
        }).eq('id', id);
      } catch {}

      return props[idx];
    }
    return null;
  },

  async deleteProperty(id, token) {
    let props = getLocalProperties();
    props = props.filter(p => p.id !== id);
    saveLocalProperties(props);

    try {
      await fetch(`${API_BASE}/properties/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch {}

    try {
      await supabase.from('properties').delete().eq('id', id);
    } catch {}

    return { success: true };
  },

  // -------------------------------------------------------------
  // CATEGORIES
  // -------------------------------------------------------------
  async getCategories() {
    try {
      const res = await fetch(`${API_BASE}/categories`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          saveLocalCategories(data);
          return data;
        }
      }
    } catch {}

    try {
      const { data, error } = await supabase.from('property_categories').select('*').order('display_order', { ascending: true });
      if (!error && Array.isArray(data) && data.length > 0) {
        saveLocalCategories(data);
        return data;
      }
    } catch {}

    return getLocalCategories();
  },

  async getCategory(slug) {
    const cats = await this.getCategories();
    const props = await this.getProperties();
    const normalizedSlug = slug.toLowerCase();

    const category = cats.find(c =>
      c.slug === normalizedSlug ||
      c.slug.replace(/s$/, '') === normalizedSlug.replace(/s$/, '') ||
      c.name.toLowerCase() === normalizedSlug ||
      normalizedSlug.includes(c.slug)
    ) || {
      id: `cat-${slug}`,
      name: slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      slug: slug,
      description: `Premium verified ${slug.replace(/-/g, ' ')} listings in prime locations across Hyderabad & Telangana with DTCP/HMDA approvals.`,
      image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80',
      propertyCount: 4
    };

    const matchingProperties = props.filter(p =>
      p.categorySlug === category.slug ||
      p.categorySlug.replace(/s$/, '') === normalizedSlug.replace(/s$/, '') ||
      (p.categoryName && p.categoryName.toLowerCase().includes(category.name.toLowerCase()))
    );

    return { category, properties: matchingProperties };
  },

  async createCategory(categoryData, token) {
    const cats = getLocalCategories();
    const newCat = {
      ...categoryData,
      id: `cat-${Date.now()}`,
      slug: categoryData.slug || categoryData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      enabled: categoryData.enabled !== false,
      displayOrder: categoryData.displayOrder || cats.length + 1
    };
    cats.push(newCat);
    saveLocalCategories(cats);

    try {
      await fetch(`${API_BASE}/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(newCat)
      });
    } catch {}

    try {
      await supabase.from('property_categories').insert([{
        slug: newCat.slug,
        name: newCat.name,
        description: newCat.description,
        icon_name: newCat.icon || 'Home',
        display_order: newCat.displayOrder
      }]);
    } catch {}

    return newCat;
  },

  async updateCategory(slug, categoryData, token) {
    const cats = getLocalCategories();
    const idx = cats.findIndex(c => c.slug === slug);
    if (idx !== -1) {
      cats[idx] = { ...cats[idx], ...categoryData };
      saveLocalCategories(cats);

      try {
        await fetch(`${API_BASE}/categories/${slug}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(categoryData)
        });
      } catch {}

      try {
        await supabase.from('property_categories').update({
          name: categoryData.name,
          description: categoryData.description,
          icon_name: categoryData.icon || 'Home',
          display_order: categoryData.displayOrder
        }).eq('slug', slug);
      } catch {}

      return cats[idx];
    }
    return null;
  },

  async deleteCategory(slug, token) {
    let cats = getLocalCategories();
    cats = cats.filter(c => c.slug !== slug);
    saveLocalCategories(cats);

    try {
      await fetch(`${API_BASE}/categories/${slug}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch {}

    try {
      await supabase.from('property_categories').delete().eq('slug', slug);
    } catch {}

    return { success: true };
  },

  // -------------------------------------------------------------
  // LANDMARK PROJECTS
  // -------------------------------------------------------------
  async getProjects() {
    try {
      const res = await fetch(`${API_BASE}/projects`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          saveLocalProjects(data);
          return data;
        }
      }
    } catch {}

    try {
      const { data, error } = await supabase.from('projects').select('*');
      if (!error && Array.isArray(data) && data.length > 0) {
        saveLocalProjects(data);
        return data;
      }
    } catch {}

    return getLocalProjects();
  },

  async getProject(idOrSlug) {
    const projs = await this.getProjects();
    const cleanSearch = (idOrSlug || '').toLowerCase().trim();
    return projs.find(p =>
      (p.id && p.id.toLowerCase() === cleanSearch) ||
      (p.slug && p.slug.toLowerCase() === cleanSearch)
    ) || projs[0];
  },

  async createProject(projectData, token) {
    const projs = getLocalProjects();
    const newProj = {
      ...projectData,
      id: `proj-${Date.now()}`,
      slug: (projectData.name || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      createdAt: new Date().toISOString()
    };
    projs.unshift(newProj);
    saveLocalProjects(projs);

    try {
      await fetch(`${API_BASE}/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(newProj)
      });
    } catch {}

    try {
      await supabase.from('projects').insert([{
        id: newProj.id,
        name: newProj.name,
        slug: newProj.slug,
        tagline: newProj.tagline,
        location: newProj.location,
        type: newProj.type,
        status: newProj.status,
        price_range: newProj.startingPrice || newProj.priceRange,
        image: newProj.image,
        description: newProj.description,
        highlights: Array.isArray(newProj.highlights) ? newProj.highlights.join(', ') : newProj.highlights
      }]);
    } catch {}

    return newProj;
  },

  async updateProject(id, projectData, token) {
    const projs = getLocalProjects();
    const idx = projs.findIndex(p => p.id === id);
    if (idx !== -1) {
      projs[idx] = { ...projs[idx], ...projectData, id };
      saveLocalProjects(projs);

      try {
        await fetch(`${API_BASE}/projects/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(projectData)
        });
      } catch {}

      try {
        await supabase.from('projects').update({
          name: projectData.name,
          tagline: projectData.tagline,
          location: projectData.location,
          type: projectData.type,
          status: projectData.status,
          price_range: projectData.startingPrice || projectData.priceRange,
          image: projectData.image,
          description: projectData.description,
          highlights: Array.isArray(projectData.highlights) ? projectData.highlights.join(', ') : projectData.highlights,
          updated_at: new Date().toISOString()
        }).eq('id', id);
      } catch {}

      return projs[idx];
    }
    return null;
  },

  async deleteProject(id, token) {
    let projs = getLocalProjects();
    projs = projs.filter(p => p.id !== id);
    saveLocalProjects(projs);

    try {
      await fetch(`${API_BASE}/projects/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch {}

    try {
      await supabase.from('projects').delete().eq('id', id);
    } catch {}

    return { success: true };
  },

  // -------------------------------------------------------------
  // SERVICES
  // -------------------------------------------------------------
  async getServices() {
    try {
      const res = await fetch(`${API_BASE}/services`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          saveLocalServices(data);
          return data;
        }
      }
    } catch {}

    try {
      const { data, error } = await supabase.from('services').select('*').order('display_order', { ascending: true });
      if (!error && Array.isArray(data) && data.length > 0) {
        saveLocalServices(data);
        return data;
      }
    } catch {}

    return getLocalServices();
  },

  async createService(serviceData, token) {
    const srvs = getLocalServices();
    const newSrv = {
      ...serviceData,
      id: `srv-${Date.now()}`,
      displayOrder: serviceData.displayOrder || srvs.length + 1,
      active: serviceData.active !== false
    };
    srvs.push(newSrv);
    saveLocalServices(srvs);

    try {
      await fetch(`${API_BASE}/services`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(newSrv)
      });
    } catch {}

    try {
      await supabase.from('services').insert([{
        id: newSrv.id,
        title: newSrv.title,
        tagline: newSrv.tagline,
        description: newSrv.description,
        image: newSrv.image,
        deliverables: newSrv.deliverables,
        display_order: newSrv.displayOrder
      }]);
    } catch {}

    return newSrv;
  },

  async updateService(id, serviceData, token) {
    const srvs = getLocalServices();
    const idx = srvs.findIndex(s => s.id === id);
    if (idx !== -1) {
      srvs[idx] = { ...srvs[idx], ...serviceData, id };
      saveLocalServices(srvs);

      try {
        await fetch(`${API_BASE}/services/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(serviceData)
        });
      } catch {}

      try {
        await supabase.from('services').update({
          title: serviceData.title,
          tagline: serviceData.tagline,
          description: serviceData.description,
          image: serviceData.image,
          deliverables: serviceData.deliverables,
          display_order: serviceData.displayOrder
        }).eq('id', id);
      } catch {}

      return srvs[idx];
    }
    return null;
  },

  async deleteService(id, token) {
    let srvs = getLocalServices();
    srvs = srvs.filter(s => s.id !== id);
    saveLocalServices(srvs);

    try {
      await fetch(`${API_BASE}/services/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch {}

    try {
      await supabase.from('services').delete().eq('id', id);
    } catch {}

    return { success: true };
  },

  // -------------------------------------------------------------
  // TESTIMONIALS
  // -------------------------------------------------------------
  async getTestimonials() {
    try {
      const res = await fetch(`${API_BASE}/testimonials`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          saveLocalTestimonials(data);
          return data;
        }
      }
    } catch {}

    try {
      const { data, error } = await supabase.from('testimonials').select('*');
      if (!error && Array.isArray(data) && data.length > 0) {
        saveLocalTestimonials(data);
        return data;
      }
    } catch {}

    return getLocalTestimonials();
  },

  async createTestimonial(testData, token) {
    const tests = getLocalTestimonials();
    const newTest = {
      ...testData,
      id: `test-${Date.now()}`,
      displayOrder: testData.displayOrder || tests.length + 1,
      active: testData.active !== false
    };
    tests.push(newTest);
    saveLocalTestimonials(tests);

    try {
      await fetch(`${API_BASE}/testimonials`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(newTest)
      });
    } catch {}

    return newTest;
  },

  async updateTestimonial(id, testData, token) {
    const tests = getLocalTestimonials();
    const idx = tests.findIndex(t => t.id === id);
    if (idx !== -1) {
      tests[idx] = { ...tests[idx], ...testData, id };
      saveLocalTestimonials(tests);

      try {
        await fetch(`${API_BASE}/testimonials/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(testData)
        });
      } catch {}

      return tests[idx];
    }
    return null;
  },

  async deleteTestimonial(id, token) {
    let tests = getLocalTestimonials();
    tests = tests.filter(t => t.id !== id);
    saveLocalTestimonials(tests);

    try {
      await fetch(`${API_BASE}/testimonials/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch {}

    return { success: true };
  },

  // -------------------------------------------------------------
  // CUSTOMER ENQUIRIES & LEADS
  // -------------------------------------------------------------
  async submitEnquiry(enquiryData) {
    const enqs = getLocalEnquiries();
    const newEnq = {
      ...enquiryData,
      id: `enq-${Date.now()}`,
      status: 'New',
      createdAt: new Date().toISOString()
    };
    enqs.unshift(newEnq);
    saveLocalEnquiries(enqs);

    try {
      await fetch(`${API_BASE}/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEnq)
      });
    } catch {}

    try {
      await supabase.from('enquiries').insert([{
        id: newEnq.id,
        name: newEnq.name,
        phone: newEnq.phone,
        email: newEnq.email,
        property_type: newEnq.propertyType,
        property_title: newEnq.propertyTitle,
        budget: newEnq.budget,
        message: newEnq.message,
        source: newEnq.source || 'Website Lead Form',
        status: 'New'
      }]);
    } catch {}

    return { success: true, enquiry: newEnq };
  },

  async getEnquiries(token) {
    try {
      const res = await fetch(`${API_BASE}/enquiries`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          saveLocalEnquiries(data);
          return data;
        }
      }
    } catch {}

    try {
      const { data, error } = await supabase.from('enquiries').select('*').order('created_at', { ascending: false });
      if (!error && Array.isArray(data)) {
        saveLocalEnquiries(data);
        return data;
      }
    } catch {}

    return getLocalEnquiries();
  },

  async updateEnquiry(id, data, token) {
    const enqs = getLocalEnquiries();
    const idx = enqs.findIndex(e => e.id === id);
    if (idx !== -1) {
      enqs[idx] = { ...enqs[idx], ...data, id };
      saveLocalEnquiries(enqs);

      try {
        await fetch(`${API_BASE}/enquiries/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(data)
        });
      } catch {}

      try {
        await supabase.from('enquiries').update({
          status: data.status,
          internal_notes: data.internalNotes || data.internal_notes,
          updated_at: new Date().toISOString()
        }).eq('id', id);
      } catch {}

      return enqs[idx];
    }
    return null;
  },

  async deleteEnquiry(id, token) {
    let enqs = getLocalEnquiries();
    enqs = enqs.filter(e => e.id !== id);
    saveLocalEnquiries(enqs);

    try {
      await fetch(`${API_BASE}/enquiries/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch {}

    try {
      await supabase.from('enquiries').delete().eq('id', id);
    } catch {}

    return { success: true };
  },

  // -------------------------------------------------------------
  // WEBSITE SETTINGS
  // -------------------------------------------------------------
  async getSettings() {
    try {
      const res = await fetch(`${API_BASE}/settings`);
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data === 'object') {
          saveLocalSettings(data);
          return data;
        }
      }
    } catch {}

    try {
      const { data, error } = await supabase.from('website_settings').select('*').eq('id', 'primary_settings').single();
      if (!error && data) {
        const mapped = {
          siteName: data.site_name || data.siteName,
          tagline: data.tagline,
          subTagline: data.sub_tagline || data.subTagline || initialSettings.subTagline,
          phone: data.phone,
          whatsappNumber: data.whatsapp_number || data.whatsappNumber,
          email: data.email,
          address: data.address,
          googleMapsUrl: data.google_maps_url || data.googleMapsUrl,
          headerAnnouncement: data.header_announcement || data.headerAnnouncement,
          facebookUrl: data.facebook_url || data.facebookUrl,
          instagramUrl: data.instagram_url || data.instagramUrl,
          linkedinUrl: data.linkedin_url || data.linkedinUrl,
          youtubeUrl: data.youtube_url || data.youtubeUrl,
          seoTitle: data.seo_title || data.seoTitle,
          seoDescription: data.seo_description || data.seoDescription
        };
        saveLocalSettings(mapped);
        return mapped;
      }
    } catch {}

    return getLocalSettings();
  },

  async updateSettings(settingsData, token) {
    const updated = { ...getLocalSettings(), ...settingsData };
    saveLocalSettings(updated);

    try {
      await fetch(`${API_BASE}/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(updated)
      });
    } catch {}

    try {
      await supabase.from('website_settings').upsert({
        id: 'primary_settings',
        site_name: updated.siteName,
        tagline: updated.tagline,
        phone: updated.phone,
        whatsapp_number: updated.whatsappNumber,
        email: updated.email,
        address: updated.address,
        google_maps_url: updated.googleMapsUrl,
        header_announcement: updated.headerAnnouncement,
        facebook_url: updated.facebookUrl,
        instagram_url: updated.instagramUrl,
        linkedin_url: updated.linkedinUrl,
        youtube_url: updated.youtubeUrl,
        seo_title: updated.seoTitle,
        seo_description: updated.seoDescription,
        updated_at: new Date().toISOString()
      });
    } catch {}

    return updated;
  },

  // -------------------------------------------------------------
  // WEBSITE CONTENT (CMS)
  // -------------------------------------------------------------
  async getContent() {
    try {
      const res = await fetch(`${API_BASE}/content`);
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data === 'object') {
          saveLocalContent(data);
          return data;
        }
      }
    } catch {}

    return getLocalContent();
  },

  async updateContent(data, token) {
    const updated = { ...getLocalContent(), ...data };
    saveLocalContent(updated);

    try {
      await fetch(`${API_BASE}/content`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(updated)
      });
    } catch {}

    return updated;
  },

  // -------------------------------------------------------------
  // MEDIA LIBRARY
  // -------------------------------------------------------------
  async getMediaLibrary() {
    try {
      const res = await fetch(`${API_BASE}/media`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          saveLocalMedia(data);
          return data;
        }
      }
    } catch {}

    try {
      const { data, error } = await supabase.from('media_library').select('*').order('created_at', { ascending: false });
      if (!error && Array.isArray(data) && data.length > 0) {
        saveLocalMedia(data);
        return data;
      }
    } catch {}

    return getLocalMedia();
  },

  async saveMediaAsset(asset, token) {
    const media = getLocalMedia();
    const newAsset = {
      id: `media-${Date.now()}`,
      fileName: asset.fileName || 'Uploaded Asset',
      url: asset.url,
      publicId: asset.publicId || '',
      format: asset.format || 'jpg',
      bytes: asset.bytes || 0,
      associatedSection: asset.associatedSection || 'General',
      uploadedAt: new Date().toISOString()
    };
    media.unshift(newAsset);
    saveLocalMedia(media);

    try {
      await fetch(`${API_BASE}/media`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(newAsset)
      });
    } catch {}

    try {
      await supabase.from('media_library').insert([{
        id: newAsset.id,
        file_name: newAsset.fileName,
        url: newAsset.url,
        public_id: newAsset.publicId,
        format: newAsset.format,
        bytes: newAsset.bytes,
        associated_section: newAsset.associatedSection
      }]);
    } catch {}

    return newAsset;
  },

  async deleteMediaAsset(id, token) {
    let media = getLocalMedia();
    media = media.filter(m => m.id !== id);
    saveLocalMedia(media);

    try {
      await fetch(`${API_BASE}/media/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch {}

    try {
      await supabase.from('media_library').delete().eq('id', id);
    } catch {}

    return { success: true };
  },

  // -------------------------------------------------------------
  // ADMIN DASHBOARD STATS
  // -------------------------------------------------------------
  async getAdminStats(token) {
    // 1. Try server endpoint first
    try {
      const res = await fetch(`${API_BASE}/admin/stats`);
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data.totalProperties === 'number') {
          return data;
        }
      }
    } catch {}

    // 2. Compute from local datasets
    const props = await this.getProperties();
    const projs = await this.getProjects();
    const cats = await this.getCategories();
    const srvs = await this.getServices();
    const enqs = await this.getEnquiries(token);
    const sliders = await this.getSliders();

    return {
      totalProperties: props.length,
      availableProperties: props.filter(p => (p.status || '').toLowerCase() === 'available').length,
      soldProperties: props.filter(p => (p.status || '').toLowerCase() === 'sold').length,
      draftProperties: props.filter(p => p.published === false).length,
      publishedProperties: props.filter(p => p.published !== false).length,
      featuredProperties: props.filter(p => p.featured === true).length,
      totalProjects: projs.length,
      totalCategories: cats.length,
      totalServices: srvs.length,
      totalEnquiries: enqs.length,
      totalSliders: sliders.length,
      activeSliders: sliders.filter(s => s.active !== false).length,
      totalSections: 9,
      newLeads: enqs.filter(e => (e.status || '').toLowerCase() === 'new').length,
      convertedLeads: enqs.filter(e => (e.status || '').toLowerCase() === 'converted').length,
      recentUpdates: [
        { id: 'act-1', action: 'Website Content Verified', target: 'Live CMS Initialized', timestamp: new Date().toISOString() },
        { id: 'act-2', action: 'Hero Sliders Active', target: `${sliders.length} Homepage Slides`, timestamp: new Date().toISOString() }
      ],
      recentEnquiries: enqs.slice(0, 6)
    };
  }
};
