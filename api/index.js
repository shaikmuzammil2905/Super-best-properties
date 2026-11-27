import express from 'express';
import cors from 'cors';
import {
  initialCategories,
  initialProperties,
  initialProjects,
  initialServices,
  initialSliders,
  initialTestimonials,
  initialSettings,
  initialSiteContent
} from '../src/data/mockData.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// In-memory data stores for serverless backend runtime
let propertiesStore = [...initialProperties];
let categoriesStore = [...initialCategories];
let projectsStore = [...initialProjects];
let servicesStore = [...initialServices];
let slidersStore = [...initialSliders];
let testimonialsStore = [...initialTestimonials];
let settingsStore = { ...initialSettings };
let contentStore = { ...initialSiteContent };
let mediaStore = [
  {
    id: 'media-1',
    fileName: 'Hero Slide 1 - Plots',
    url: '/assets/hero-slide-1-plots.png',
    publicId: 'hero-1',
    format: 'png',
    bytes: 254000,
    associatedSection: 'Hero Slider',
    createdAt: new Date().toISOString()
  },
  {
    id: 'media-2',
    fileName: 'Hero Slide 2 - Flats',
    url: '/assets/hero-slide-2-flats.png',
    publicId: 'hero-2',
    format: 'png',
    bytes: 298000,
    associatedSection: 'Hero Slider',
    createdAt: new Date().toISOString()
  },
  {
    id: 'media-3',
    fileName: 'Super Best Properties Brand Logo',
    url: '/assets/logo.png',
    publicId: 'logo-brand',
    format: 'png',
    bytes: 145000,
    associatedSection: 'Branding',
    createdAt: new Date().toISOString()
  }
];

let enquiriesStore = [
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
    createdAt: new Date().toISOString()
  }
];

// Activity log for recent website updates
let activityLog = [
  { id: 'act-1', action: 'Website Content Verified', target: 'Live CMS Initialized', timestamp: new Date().toISOString() },
  { id: 'act-2', action: 'Hero Sliders Active', target: '4 Homepage Slides', timestamp: new Date().toISOString() }
];

function logActivity(action, target) {
  activityLog.unshift({
    id: `act-${Date.now()}`,
    action,
    target,
    timestamp: new Date().toISOString()
  });
  if (activityLog.length > 20) activityLog.pop();
}

// Support both /api/* and /* paths so Vercel rewrites work seamlessly
const prefixes = ['/api', ''];

prefixes.forEach(prefix => {
  // -------------------------------------------------------------
  // HEALTH CHECK
  // -------------------------------------------------------------
  app.get(`${prefix}/health`, (req, res) => {
    res.json({
      status: 'ok',
      service: 'Super Best Properties Production API',
      propertiesCount: propertiesStore.length,
      categoriesCount: categoriesStore.length,
      projectsCount: projectsStore.length,
      servicesCount: servicesStore.length,
      slidersCount: slidersStore.length,
      enquiriesCount: enquiriesStore.length,
      time: new Date().toISOString()
    });
  });

  // -------------------------------------------------------------
  // ADMIN DASHBOARD METRICS & RECENT ACTIVITIES
  // -------------------------------------------------------------
  app.get(`${prefix}/admin/stats`, (req, res) => {
    const totalProps = propertiesStore.length;
    const availableProps = propertiesStore.filter(p => (p.status || '').toLowerCase() === 'available').length;
    const soldProps = propertiesStore.filter(p => (p.status || '').toLowerCase() === 'sold').length;
    const draftProps = propertiesStore.filter(p => p.published === false).length;
    const publishedProps = propertiesStore.filter(p => p.published !== false).length;
    const featuredProps = propertiesStore.filter(p => p.featured === true).length;
    const activeSliders = slidersStore.filter(s => s.active !== false).length;

    res.json({
      totalProperties: totalProps,
      availableProperties: availableProps,
      soldProperties: soldProps,
      draftProperties: draftProps,
      publishedProperties: publishedProps,
      featuredProperties: featuredProps,
      totalCategories: categoriesStore.length,
      totalProjects: projectsStore.length,
      totalServices: servicesStore.length,
      totalEnquiries: enquiriesStore.length,
      totalSliders: slidersStore.length,
      activeSliders: activeSliders,
      totalSections: 9,
      newLeads: enquiriesStore.filter(e => (e.status || '').toLowerCase() === 'new').length,
      convertedLeads: enquiriesStore.filter(e => (e.status || '').toLowerCase() === 'converted').length,
      recentUpdates: activityLog.slice(0, 8),
      recentEnquiries: enquiriesStore.slice(0, 6)
    });
  });

  // -------------------------------------------------------------
  // AUTHENTICATION
  // -------------------------------------------------------------
  app.post(`${prefix}/auth/login`, (req, res) => {
    const { username, password } = req.body;
    if (
      (username === 'admin' || username === 'admin@superbestproperties.com') &&
      (password === 'admin123' || password === 'admin')
    ) {
      return res.json({
        success: true,
        token: 'sbp-admin-token-' + Date.now(),
        user: { username: 'admin', email: 'admin@superbestproperties.com', role: 'super_admin' }
      });
    }
    res.status(401).json({ error: 'Invalid admin credentials' });
  });

  // -------------------------------------------------------------
  // HOMEPAGE SLIDERS (CRUD & REORDER)
  // -------------------------------------------------------------
  app.get(`${prefix}/sliders`, (req, res) => {
    const sorted = [...slidersStore].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
    res.json(sorted);
  });

  app.post(`${prefix}/sliders`, (req, res) => {
    const newSlide = {
      id: req.body.id || `slide-${Date.now()}`,
      taglinePill: req.body.taglinePill || 'Super Best Properties',
      heading: req.body.heading || 'New Showcase Slide',
      subtitle: req.body.subtitle || '',
      description: req.body.description || '',
      buttonText: req.body.buttonText || 'Explore Now',
      buttonUrl: req.body.buttonUrl || '/buy-a-property',
      desktopImage: req.body.desktopImage || req.body.imageUrl || '/assets/hero-slide-1-plots.png',
      mobileImage: req.body.mobileImage || req.body.mobileImageUrl || req.body.desktopImage || '/assets/hero-slide-1-plots-mobile.png',
      displayOrder: req.body.displayOrder || slidersStore.length + 1,
      active: req.body.active !== false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    slidersStore.push(newSlide);
    logActivity('Added Slider', newSlide.heading);
    res.status(201).json(newSlide);
  });

  app.put(`${prefix}/sliders/reorder`, (req, res) => {
    const { orderIds } = req.body;
    if (Array.isArray(orderIds)) {
      orderIds.forEach((id, index) => {
        const slide = slidersStore.find(s => s.id === id);
        if (slide) slide.displayOrder = index + 1;
      });
      logActivity('Reordered Sliders', `${orderIds.length} Slides`);
    }
    res.json({ success: true, sliders: slidersStore });
  });

  app.put(`${prefix}/sliders/:id`, (req, res) => {
    const idx = slidersStore.findIndex(s => s.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Slide not found' });
    }
    slidersStore[idx] = {
      ...slidersStore[idx],
      ...req.body,
      id: slidersStore[idx].id,
      updatedAt: new Date().toISOString()
    };
    logActivity('Updated Slider', slidersStore[idx].heading);
    res.json(slidersStore[idx]);
  });

  app.delete(`${prefix}/sliders/:id`, (req, res) => {
    const slide = slidersStore.find(s => s.id === req.params.id);
    slidersStore = slidersStore.filter(s => s.id !== req.params.id);
    logActivity('Deleted Slider', slide?.heading || req.params.id);
    res.json({ success: true });
  });

  // -------------------------------------------------------------
  // PROPERTIES (FULL CRUD & SEARCH)
  // -------------------------------------------------------------
  app.get(`${prefix}/properties`, (req, res) => {
    let properties = [...propertiesStore];
    const { type, location, minPrice, maxPrice, bedrooms, status, featured, search, sort } = req.query;

    if (type && type !== 'all' && type !== 'Select Type') {
      properties = properties.filter(p => p.categorySlug === type || (p.categoryName || '').toLowerCase() === type.toLowerCase());
    }
    if (location && location !== 'all' && location !== 'Select Location') {
      properties = properties.filter(p => (p.location || '').toLowerCase().includes(location.toLowerCase()));
    }
    if (bedrooms && bedrooms !== 'all' && bedrooms !== 'Any') {
      properties = properties.filter(p => (p.bedrooms || '').toLowerCase().includes(bedrooms.toLowerCase()));
    }
    if (status && status !== 'all') {
      properties = properties.filter(p => (p.status || '').toLowerCase() === status.toLowerCase());
    }
    if (featured === 'true' || featured === true) {
      properties = properties.filter(p => p.featured === true);
    }
    if (search) {
      const s = search.toLowerCase();
      properties = properties.filter(p =>
        (p.title || '').toLowerCase().includes(s) ||
        (p.location || '').toLowerCase().includes(s) ||
        (p.categoryName || '').toLowerCase().includes(s) ||
        (p.description || '').toLowerCase().includes(s)
      );
    }
    if (minPrice) {
      properties = properties.filter(p => (p.priceNumber || 0) >= Number(minPrice));
    }
    if (maxPrice) {
      properties = properties.filter(p => (p.priceNumber || 0) <= Number(maxPrice));
    }

    if (sort === 'price-low') {
      properties.sort((a, b) => (a.priceNumber || 0) - (b.priceNumber || 0));
    } else if (sort === 'price-high') {
      properties.sort((a, b) => (b.priceNumber || 0) - (a.priceNumber || 0));
    } else if (sort === 'area-high') {
      properties.sort((a, b) => (b.areaSqFt || 0) - (a.areaSqFt || 0));
    } else {
      properties.sort((a, b) => new Date(b.createdDate || b.createdAt || 0) - new Date(a.createdDate || a.createdAt || 0));
    }

    res.json(properties);
  });

  app.get(`${prefix}/properties/:idOrSlug`, (req, res) => {
    const { idOrSlug } = req.params;
    const prop = propertiesStore.find(p => p.id === idOrSlug || p.slug === idOrSlug) || propertiesStore[0];
    const similar = propertiesStore
      .filter(p => p.id !== prop.id && (p.categorySlug === prop.categorySlug || p.city === prop.city))
      .slice(0, 3);
    res.json({ property: prop, similar });
  });

  app.post(`${prefix}/properties`, (req, res) => {
    const newProp = {
      ...req.body,
      id: req.body.id || `prop-${Date.now()}`,
      slug: (req.body.title || 'property').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + `-${Date.now().toString().slice(-4)}`,
      published: req.body.published !== false,
      createdDate: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };
    propertiesStore.unshift(newProp);
    logActivity('Added Property', newProp.title);
    res.status(201).json(newProp);
  });

  app.put(`${prefix}/properties/:id`, (req, res) => {
    const idx = propertiesStore.findIndex(p => p.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Property not found' });
    }
    propertiesStore[idx] = {
      ...propertiesStore[idx],
      ...req.body,
      id: propertiesStore[idx].id,
      updatedAt: new Date().toISOString()
    };
    logActivity('Updated Property', propertiesStore[idx].title);
    res.json(propertiesStore[idx]);
  });

  app.delete(`${prefix}/properties/:id`, (req, res) => {
    const prop = propertiesStore.find(p => p.id === req.params.id);
    propertiesStore = propertiesStore.filter(p => p.id !== req.params.id);
    logActivity('Deleted Property', prop?.title || req.params.id);
    res.json({ success: true });
  });

  // -------------------------------------------------------------
  // CATEGORIES
  // -------------------------------------------------------------
  app.get(`${prefix}/categories`, (req, res) => {
    const catsWithCounts = categoriesStore.map(cat => ({
      ...cat,
      propertyCount: propertiesStore.filter(p => p.categorySlug === cat.slug).length || cat.propertyCount || 3
    }));
    res.json(catsWithCounts);
  });

  app.post(`${prefix}/categories`, (req, res) => {
    const newCat = {
      ...req.body,
      id: req.body.id || `cat-${Date.now()}`,
      slug: req.body.slug || (req.body.name || 'category').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      enabled: req.body.enabled !== false,
      displayOrder: req.body.displayOrder || categoriesStore.length + 1
    };
    categoriesStore.push(newCat);
    logActivity('Added Category', newCat.name);
    res.status(201).json(newCat);
  });

  app.put(`${prefix}/categories/:slug`, (req, res) => {
    const idx = categoriesStore.findIndex(c => c.slug === req.params.slug);
    if (idx === -1) {
      return res.status(404).json({ error: 'Category not found' });
    }
    categoriesStore[idx] = { ...categoriesStore[idx], ...req.body };
    logActivity('Updated Category', categoriesStore[idx].name);
    res.json(categoriesStore[idx]);
  });

  app.delete(`${prefix}/categories/:slug`, (req, res) => {
    categoriesStore = categoriesStore.filter(c => c.slug !== req.params.slug);
    logActivity('Deleted Category', req.params.slug);
    res.json({ success: true });
  });

  // -------------------------------------------------------------
  // PROJECTS
  // -------------------------------------------------------------
  app.get(`${prefix}/projects`, (req, res) => {
    res.json(projectsStore);
  });

  app.get(`${prefix}/projects/:idOrSlug`, (req, res) => {
    const { idOrSlug } = req.params;
    const project = projectsStore.find(p => p.id === idOrSlug || p.slug === idOrSlug) || projectsStore[0];
    res.json(project);
  });

  app.post(`${prefix}/projects`, (req, res) => {
    const newProj = {
      ...req.body,
      id: req.body.id || `proj-${Date.now()}`,
      slug: req.body.slug || (req.body.name || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      createdAt: new Date().toISOString()
    };
    projectsStore.unshift(newProj);
    logActivity('Added Project', newProj.name);
    res.status(201).json(newProj);
  });

  app.put(`${prefix}/projects/:id`, (req, res) => {
    const idx = projectsStore.findIndex(p => p.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Project not found' });
    }
    projectsStore[idx] = { ...projectsStore[idx], ...req.body, id: projectsStore[idx].id };
    logActivity('Updated Project', projectsStore[idx].name);
    res.json(projectsStore[idx]);
  });

  app.delete(`${prefix}/projects/:id`, (req, res) => {
    projectsStore = projectsStore.filter(p => p.id !== req.params.id);
    logActivity('Deleted Project', req.params.id);
    res.json({ success: true });
  });

  // -------------------------------------------------------------
  // SERVICES (9 FULL SERVICES)
  // -------------------------------------------------------------
  app.get(`${prefix}/services`, (req, res) => {
    const sorted = [...servicesStore].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
    res.json(sorted);
  });

  app.post(`${prefix}/services`, (req, res) => {
    const newSrv = {
      ...req.body,
      id: req.body.id || `srv-${Date.now()}`,
      displayOrder: req.body.displayOrder || servicesStore.length + 1,
      active: req.body.active !== false
    };
    servicesStore.push(newSrv);
    logActivity('Added Service', newSrv.title);
    res.status(201).json(newSrv);
  });

  app.put(`${prefix}/services/:id`, (req, res) => {
    const idx = servicesStore.findIndex(s => s.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Service not found' });
    }
    servicesStore[idx] = { ...servicesStore[idx], ...req.body, id: servicesStore[idx].id };
    logActivity('Updated Service', servicesStore[idx].title);
    res.json(servicesStore[idx]);
  });

  app.delete(`${prefix}/services/:id`, (req, res) => {
    servicesStore = servicesStore.filter(s => s.id !== req.params.id);
    logActivity('Deleted Service', req.params.id);
    res.json({ success: true });
  });

  // -------------------------------------------------------------
  // TESTIMONIALS
  // -------------------------------------------------------------
  app.get(`${prefix}/testimonials`, (req, res) => {
    res.json(testimonialsStore);
  });

  app.post(`${prefix}/testimonials`, (req, res) => {
    const newTest = {
      ...req.body,
      id: req.body.id || `test-${Date.now()}`,
      displayOrder: req.body.displayOrder || testimonialsStore.length + 1,
      active: req.body.active !== false
    };
    testimonialsStore.push(newTest);
    logActivity('Added Review', newTest.name);
    res.status(201).json(newTest);
  });

  app.put(`${prefix}/testimonials/:id`, (req, res) => {
    const idx = testimonialsStore.findIndex(t => t.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Testimonial not found' });
    }
    testimonialsStore[idx] = { ...testimonialsStore[idx], ...req.body, id: testimonialsStore[idx].id };
    logActivity('Updated Review', testimonialsStore[idx].name);
    res.json(testimonialsStore[idx]);
  });

  app.delete(`${prefix}/testimonials/:id`, (req, res) => {
    testimonialsStore = testimonialsStore.filter(t => t.id !== req.params.id);
    logActivity('Deleted Review', req.params.id);
    res.json({ success: true });
  });

  // -------------------------------------------------------------
  // WEBSITE SETTINGS
  // -------------------------------------------------------------
  app.get(`${prefix}/settings`, (req, res) => {
    res.json(settingsStore);
  });

  app.put(`${prefix}/settings`, (req, res) => {
    settingsStore = { ...settingsStore, ...req.body };
    logActivity('Updated Settings', settingsStore.siteName);
    res.json(settingsStore);
  });

  // -------------------------------------------------------------
  // WEBSITE CONTENT (CMS)
  // -------------------------------------------------------------
  app.get([`${prefix}/content`, `${prefix}/site-content`], (req, res) => {
    res.json(contentStore);
  });

  app.put([`${prefix}/content`, `${prefix}/site-content`], (req, res) => {
    contentStore = { ...contentStore, ...req.body };
    logActivity('Updated Website Content', 'CMS Global Content');
    res.json(contentStore);
  });

  // -------------------------------------------------------------
  // MEDIA LIBRARY
  // -------------------------------------------------------------
  app.get(`${prefix}/media`, (req, res) => {
    res.json(mediaStore);
  });

  app.post(`${prefix}/media`, (req, res) => {
    const newAsset = {
      id: req.body.id || `media-${Date.now()}`,
      fileName: req.body.fileName || 'Uploaded Asset',
      url: req.body.url,
      publicId: req.body.publicId || '',
      format: req.body.format || 'jpg',
      bytes: req.body.bytes || 0,
      associatedSection: req.body.associatedSection || 'General',
      createdAt: new Date().toISOString()
    };
    mediaStore.unshift(newAsset);
    res.status(201).json(newAsset);
  });

  app.delete(`${prefix}/media/:id`, (req, res) => {
    mediaStore = mediaStore.filter(m => m.id !== req.params.id);
    res.json({ success: true });
  });

  // -------------------------------------------------------------
  // CUSTOMER ENQUIRIES / LEADS
  // -------------------------------------------------------------
  app.get(`${prefix}/enquiries`, (req, res) => {
    res.json(enquiriesStore);
  });

  app.post(`${prefix}/enquiries`, (req, res) => {
    const newEnq = {
      ...req.body,
      id: `enq-${Date.now()}`,
      status: 'New',
      createdAt: new Date().toISOString()
    };
    enquiriesStore.unshift(newEnq);
    logActivity('New Customer Lead', `${newEnq.name} (${newEnq.phone})`);
    res.status(201).json({ success: true, enquiry: newEnq });
  });

  app.put(`${prefix}/enquiries/:id`, (req, res) => {
    const idx = enquiriesStore.findIndex(e => e.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Enquiry not found' });
    }
    enquiriesStore[idx] = {
      ...enquiriesStore[idx],
      ...req.body,
      id: enquiriesStore[idx].id,
      updatedAt: new Date().toISOString()
    };
    res.json(enquiriesStore[idx]);
  });

  app.delete(`${prefix}/enquiries/:id`, (req, res) => {
    enquiriesStore = enquiriesStore.filter(e => e.id !== req.params.id);
    res.json({ success: true });
  });
});

// Dynamic XML Sitemap Endpoint
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://www.superbestproperties.com/</loc>
    <lastmod>2026-11-27</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://www.superbestproperties.com/buy-a-property</loc>
    <lastmod>2026-11-27</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://www.superbestproperties.com/services</loc>
    <lastmod>2026-11-27</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://www.superbestproperties.com/nri-corner</loc>
    <lastmod>2026-11-27</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://www.superbestproperties.com/about</loc>
    <lastmod>2026-11-27</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://www.superbestproperties.com/faqs</loc>
    <lastmod>2026-11-27</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://www.superbestproperties.com/contact</loc>
    <lastmod>2026-11-27</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://www.superbestproperties.com/projects</loc>
    <lastmod>2026-11-27</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>`;

app.get(['/sitemap.xml', '/api/sitemap.xml'], (req, res) => {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.status(200).send(sitemapXml);
});

export default app;
