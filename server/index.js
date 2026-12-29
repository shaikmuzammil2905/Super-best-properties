import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import multer from 'multer';
import { initDatabase, getDatabase, saveDatabase, isMySQLConnected, saveUploadedImage, getUploadedImage } from './data/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const UPLOADS_DIR = path.join(__dirname, '../uploads');

// Ensure uploads folder exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Multer disk storage for local image uploads on Hostinger
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '.png') || '.png';
    const safeName = (file.originalname || 'image')
      .replace(ext, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 30);
    const uniqueName = `${Date.now()}-${safeName || 'img'}${ext}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve uploaded files from disk first, then fallback to MySQL sbp_uploads
app.use('/uploads', express.static(UPLOADS_DIR));
app.get(['/uploads/:filename', '/api/uploads/:filename'], async (req, res) => {
  const { filename } = req.params;
  const diskPath = path.join(UPLOADS_DIR, filename);
  if (fs.existsSync(diskPath)) {
    return res.sendFile(diskPath);
  }
  const record = await getUploadedImage(filename);
  if (record && record.dataBase64) {
    res.setHeader('Content-Type', record.mimeType || 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return res.send(Buffer.from(record.dataBase64, 'base64'));
  }
  return res.status(404).json({ error: 'Uploaded image not found' });
});
app.use('/assets', express.static(path.join(__dirname, '../public/assets')));

// Helper to log admin activity and bump global live sync version
function logActivity(db, action, detail) {
  db.syncVersion = Date.now();
  if (!Array.isArray(db.activity)) db.activity = [];
  db.activity.unshift({
    id: `act-${Date.now()}`,
    action,
    detail,
    time: new Date().toISOString()
  });
  db.activity = db.activity.slice(0, 20);
}

// Auth Middleware
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized. Admin token required.' });
  }
  const token = authHeader.split(' ')[1];
  const expectedToken = process.env.ADMIN_TOKEN || 'sbp-admin-token-2026';
  if (token !== expectedToken && token !== 'sbp-admin-token-2026') {
    return res.status(403).json({ error: 'Forbidden. Invalid session token.' });
  }
  next();
};

// ========================
// HEALTH CHECK
// ========================
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    database: isMySQLConnected() ? 'hostinger-mysql' : 'local-json',
    timestamp: new Date().toISOString()
  });
});

// ========================
// AUTH ROUTES
// ========================
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body || {};
  const db = getDatabase();
  const validUser = db.admin?.username || 'admin';
  const validPass = db.admin?.passwordHash || 'admin123';

  if (username === validUser && password === validPass) {
    return res.json({
      success: true,
      token: process.env.ADMIN_TOKEN || 'sbp-admin-token-2026',
      user: { username: validUser }
    });
  }
  return res.status(401).json({ error: 'Invalid username or password' });
});

// Auth verification route
app.get('/api/auth/verify', authMiddleware, (req, res) => {
  res.json({ valid: true });
});

// ========================
// ADMIN DASHBOARD STATS
// ========================
app.get('/api/admin/stats', (req, res) => {
  const db = getDatabase();
  const properties = db.properties || [];
  const categories = db.categories || [];
  const projects = db.projects || [];
  const services = db.services || [];
  const sliders = db.sliders || [];
  const testimonials = db.testimonials || [];
  const enquiries = db.enquiries || [];
  const siteAssets = db.siteAssets || [];

  const totalProperties = properties.length;
  const availableProperties = properties.filter(p => (p.status || '').toLowerCase() === 'available').length;
  const soldProperties = properties.filter(p => (p.status || '').toLowerCase() === 'sold').length;
  const featuredProperties = properties.filter(p => p.featured === true).length;
  const publishedProperties = properties.filter(p => p.published !== false).length;
  const draftProperties = properties.filter(p => p.published === false).length;
  const activeSliders = sliders.filter(s => s.active !== false).length;
  const newLeadsCount = enquiries.filter(e => (e.status || 'new').toLowerCase() === 'new').length;

  res.json({
    totalProperties,
    availableProperties,
    soldProperties,
    featuredProperties,
    publishedProperties,
    draftProperties,
    totalCategories: categories.length,
    totalProjects: projects.length,
    totalServices: services.length,
    totalSliders: sliders.length,
    activeSliders,
    totalTestimonials: testimonials.length,
    totalAssets: siteAssets.length,
    activeAssets: siteAssets.filter(a => a.enabled !== false).length,
    totalEnquiries: enquiries.length,
    newLeadsCount,
    totalSections: 9,
    recentActivity: db.activity || [],
    recentUpdates: db.activity || [],
    recentEnquiries: enquiries.slice(0, 5),
    storageMode: isMySQLConnected() ? 'Hostinger MySQL' : 'Local Storage'
  });
});

// ========================
// HERO SLIDERS ROUTES
// ========================
app.get('/api/sliders', (req, res) => {
  const db = getDatabase();
  const sorted = [...(db.sliders || [])].sort((a, b) => (a.order || 0) - (b.order || 0));
  res.json(sorted);
});

app.post('/api/sliders', authMiddleware, async (req, res) => {
  const db = getDatabase();
  if (!Array.isArray(db.sliders)) db.sliders = [];
  const newSlide = {
    id: `slide-${Date.now()}`,
    title: req.body.title || 'New Showcase Slide',
    subtitle: req.body.subtitle || '',
    description: req.body.description || '',
    desktopImage: req.body.desktopImage || req.body.image || '/assets/hero-slide-1-plots.png',
    mobileImage: req.body.mobileImage || req.body.desktopImage || req.body.image || '/assets/hero-slide-1-plots.png',
    buttonText: req.body.buttonText || 'Explore Ventures',
    buttonUrl: req.body.buttonUrl || '/buy-a-property',
    badge: req.body.badge || 'Telangana Growth Corridor',
    order: db.sliders.length + 1,
    active: req.body.active !== false,
    createdAt: new Date().toISOString()
  };
  db.sliders.push(newSlide);
  if (Array.isArray(db.siteAssets)) {
    const heroAsset = db.siteAssets.find(a => a.assetKey === 'website_hero_primary');
    if (heroAsset) heroAsset.version = Date.now();
  }
  logActivity(db, 'Created Hero Slide', newSlide.title);
  await saveDatabase(db, ['sliders', 'siteAssets', 'activity']);
  res.status(201).json(newSlide);
});

app.put('/api/sliders/reorder', authMiddleware, async (req, res) => {
  const { orderedIds } = req.body || {};
  const db = getDatabase();
  if (Array.isArray(orderedIds) && Array.isArray(db.sliders)) {
    const slideMap = new Map(db.sliders.map(s => [s.id, s]));
    const reordered = orderedIds
      .map((id, idx) => {
        const s = slideMap.get(id);
        return s ? { ...s, order: idx + 1 } : null;
      })
      .filter(Boolean);
    db.sliders = reordered;
    if (Array.isArray(db.siteAssets) && reordered[0]) {
      const webHero = db.siteAssets.find(a => a.assetKey === 'website_hero_primary');
      const mobHero = db.siteAssets.find(a => a.assetKey === 'mobile_hero_primary');
      if (webHero) { webHero.imageUrl = reordered[0].desktopImage || webHero.imageUrl; webHero.version = Date.now(); }
      if (mobHero) { mobHero.imageUrl = reordered[0].mobileImage || reordered[0].desktopImage || mobHero.imageUrl; mobHero.version = Date.now(); }
    }
    logActivity(db, 'Reordered Sliders', `${reordered.length} slides synced`);
    await saveDatabase(db, ['sliders', 'siteAssets', 'activity']);
  }
  res.json(db.sliders || []);
});

app.put('/api/sliders/:id', authMiddleware, async (req, res) => {
  const db = getDatabase();
  if (!Array.isArray(db.sliders)) db.sliders = [];
  const idx = db.sliders.findIndex(s => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Slide not found' });

  db.sliders[idx] = {
    ...db.sliders[idx],
    ...req.body,
    id: db.sliders[idx].id,
    updatedAt: new Date().toISOString()
  };

  // Sync first slide with centralized Hero Assets so both views stay identical
  if (idx === 0 && Array.isArray(db.siteAssets)) {
    const webHero = db.siteAssets.find(a => a.assetKey === 'website_hero_primary');
    const mobHero = db.siteAssets.find(a => a.assetKey === 'mobile_hero_primary');
    if (webHero && db.sliders[0].desktopImage) {
      webHero.previousImageUrl = webHero.imageUrl;
      webHero.imageUrl = db.sliders[0].desktopImage;
      webHero.version = Date.now();
      webHero.updatedAt = new Date().toISOString();
    }
    if (mobHero && (db.sliders[0].mobileImage || db.sliders[0].desktopImage)) {
      mobHero.previousImageUrl = mobHero.imageUrl;
      mobHero.imageUrl = db.sliders[0].mobileImage || db.sliders[0].desktopImage;
      mobHero.version = Date.now();
      mobHero.updatedAt = new Date().toISOString();
    }
  } else if (Array.isArray(db.siteAssets)) {
    const webHero = db.siteAssets.find(a => a.assetKey === 'website_hero_primary');
    if (webHero) webHero.version = Date.now();
  }

  logActivity(db, 'Updated Hero Slide', db.sliders[idx].title || db.sliders[idx].heading);
  await saveDatabase(db, ['sliders', 'siteAssets', 'activity']);
  res.json(db.sliders[idx]);
});

app.delete('/api/sliders/:id', authMiddleware, async (req, res) => {
  const db = getDatabase();
  db.sliders = (db.sliders || []).filter(s => s.id !== req.params.id);
  if (Array.isArray(db.siteAssets)) {
    const webHero = db.siteAssets.find(a => a.assetKey === 'website_hero_primary');
    if (webHero) webHero.version = Date.now();
  }
  logActivity(db, 'Deleted Hero Slide', req.params.id);
  await saveDatabase(db, ['sliders', 'siteAssets', 'activity']);
  res.json({ success: true });
});

// ========================
// PROPERTIES ROUTES
// ========================
app.get('/api/properties', (req, res) => {
  const db = getDatabase();
  let properties = [...(db.properties || [])];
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
  if (featured === 'true') {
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
    properties.sort((a, b) => new Date(b.createdDate || 0) - new Date(a.createdDate || 0));
  }

  res.json(properties);
});

app.get('/api/properties/:idOrSlug', (req, res) => {
  const db = getDatabase();
  const { idOrSlug } = req.params;
  const prop = (db.properties || []).find(p => p.id === idOrSlug || p.slug === idOrSlug);
  if (!prop) {
    return res.status(404).json({ error: 'Property not found' });
  }
  const similar = (db.properties || [])
    .filter(p => p.id !== prop.id && (p.categorySlug === prop.categorySlug || p.city === prop.city))
    .slice(0, 3);
  res.json({ property: prop, similar });
});

app.post('/api/properties', authMiddleware, async (req, res) => {
  const db = getDatabase();
  if (!Array.isArray(db.properties)) db.properties = [];
  const title = req.body.title || 'Untitled Property';
  const newProp = {
    id: `prop-${Date.now()}`,
    slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + `-${Date.now().toString().slice(-4)}`,
    title,
    categorySlug: req.body.categorySlug || 'apartments',
    categoryName: req.body.categoryName || 'Apartment',
    price: req.body.price || 'Price on Request',
    priceNumber: Number(req.body.priceNumber) || 0,
    location: req.body.location || 'Hyderabad, Telangana',
    city: req.body.city || 'Hyderabad',
    area: req.body.area || '1,200 Sq.Ft',
    areaSqFt: Number(req.body.areaSqFt) || 1200,
    bedrooms: req.body.bedrooms || '2 BHK',
    bathrooms: req.body.bathrooms || '2 Baths',
    status: req.body.status || 'Available',
    featured: Boolean(req.body.featured),
    published: req.body.published !== false,
    images: Array.isArray(req.body.images) && req.body.images.length > 0
      ? req.body.images
      : ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80'],
    description: req.body.description || '',
    amenities: Array.isArray(req.body.amenities)
      ? req.body.amenities
      : (req.body.amenities || '').split(',').map(s => s.trim()).filter(Boolean),
    mapCoordinates: req.body.mapCoordinates || '17.3850, 78.4867',
    createdDate: new Date().toISOString()
  };

  db.properties.unshift(newProp);
  const cat = (db.categories || []).find(c => c.slug === newProp.categorySlug);
  if (cat) cat.propertyCount = (cat.propertyCount || 0) + 1;
  logActivity(db, 'Published Property', newProp.title);
  await saveDatabase(db, ['properties', 'categories', 'activity']);
  res.status(201).json(newProp);
});

app.put('/api/properties/:id', authMiddleware, async (req, res) => {
  const db = getDatabase();
  const index = (db.properties || []).findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Property not found' });
  }
  const updated = {
    ...db.properties[index],
    ...req.body,
    id: db.properties[index].id,
    amenities: Array.isArray(req.body.amenities)
      ? req.body.amenities
      : (typeof req.body.amenities === 'string'
        ? req.body.amenities.split(',').map(s => s.trim()).filter(Boolean)
        : db.properties[index].amenities),
    updatedAt: new Date().toISOString()
  };
  db.properties[index] = updated;
  logActivity(db, 'Updated Property', updated.title);
  await saveDatabase(db, ['properties', 'activity']);
  res.json(updated);
});

app.delete('/api/properties/:id', authMiddleware, async (req, res) => {
  const db = getDatabase();
  const prop = (db.properties || []).find(p => p.id === req.params.id);
  if (!prop) {
    return res.status(404).json({ error: 'Property not found' });
  }
  db.properties = db.properties.filter(p => p.id !== req.params.id);
  const cat = (db.categories || []).find(c => c.slug === prop.categorySlug);
  if (cat && cat.propertyCount > 0) cat.propertyCount -= 1;
  logActivity(db, 'Deleted Property', prop.title);
  await saveDatabase(db, ['properties', 'categories', 'activity']);
  res.json({ success: true, message: 'Property deleted successfully' });
});

// ========================
// CATEGORIES ROUTES
// ========================
app.get('/api/categories', (req, res) => {
  const db = getDatabase();
  const categoriesWithCounts = (db.categories || []).map(cat => ({
    ...cat,
    propertyCount: (db.properties || []).filter(p => p.categorySlug === cat.slug).length
  }));
  res.json(categoriesWithCounts);
});

app.get('/api/categories/:slug', (req, res) => {
  const db = getDatabase();
  const { slug } = req.params;
  const category = (db.categories || []).find(c => c.slug === slug);
  if (!category) {
    return res.status(404).json({ error: 'Category not found' });
  }
  const properties = (db.properties || []).filter(p => p.categorySlug === slug);
  res.json({ category, properties });
});

app.post('/api/categories', authMiddleware, async (req, res) => {
  const db = getDatabase();
  if (!Array.isArray(db.categories)) db.categories = [];
  const newCat = {
    id: `cat-${Date.now()}`,
    name: req.body.name,
    slug: req.body.slug || (req.body.name || 'category').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
    icon: req.body.icon || 'Building',
    description: req.body.description || '',
    image: req.body.image || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80',
    enabled: true,
    propertyCount: 0
  };
  db.categories.push(newCat);
  logActivity(db, 'Created Category', newCat.name);
  await saveDatabase(db, ['categories', 'activity']);
  res.status(201).json(newCat);
});

app.put('/api/categories/:idOrSlug', authMiddleware, async (req, res) => {
  const db = getDatabase();
  const index = (db.categories || []).findIndex(c => c.id === req.params.idOrSlug || c.slug === req.params.idOrSlug);
  if (index === -1) {
    return res.status(404).json({ error: 'Category not found' });
  }
  db.categories[index] = { ...db.categories[index], ...req.body };
  logActivity(db, 'Updated Category', db.categories[index].name);
  await saveDatabase(db, ['categories', 'activity']);
  res.json(db.categories[index]);
});

app.delete('/api/categories/:idOrSlug', authMiddleware, async (req, res) => {
  const db = getDatabase();
  db.categories = (db.categories || []).filter(c => c.id !== req.params.idOrSlug && c.slug !== req.params.idOrSlug);
  logActivity(db, 'Deleted Category', req.params.idOrSlug);
  await saveDatabase(db, ['categories', 'activity']);
  res.json({ success: true });
});

// ========================
// PROJECTS ROUTES
// ========================
app.get('/api/projects', (req, res) => {
  const db = getDatabase();
  res.json(db.projects || []);
});

app.get('/api/projects/:idOrSlug', (req, res) => {
  const db = getDatabase();
  const { idOrSlug } = req.params;
  const project = (db.projects || []).find(p => p.id === idOrSlug || p.slug === idOrSlug);
  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }
  res.json(project);
});

app.post('/api/projects', authMiddleware, async (req, res) => {
  const db = getDatabase();
  if (!Array.isArray(db.projects)) db.projects = [];
  const name = req.body.name || 'New Venture';
  const newProject = {
    id: `proj-${Date.now()}`,
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
    tagline: req.body.tagline || '',
    location: req.body.location || '',
    type: req.body.type || '',
    status: req.body.status || 'Ongoing',
    featured: Boolean(req.body.featured),
    startingPrice: req.body.startingPrice || req.body.priceRange || '',
    priceRange: req.body.priceRange || req.body.startingPrice || '',
    image: req.body.image || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80',
    description: req.body.description || '',
    highlights: Array.isArray(req.body.highlights)
      ? req.body.highlights
      : (req.body.highlights || '').split(',').map(s => s.trim()).filter(Boolean)
  };
  db.projects.push(newProject);
  logActivity(db, 'Added Project', newProject.name);
  await saveDatabase(db, ['projects', 'activity']);
  res.status(201).json(newProject);
});

app.put('/api/projects/:id', authMiddleware, async (req, res) => {
  const db = getDatabase();
  const index = (db.projects || []).findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Project not found' });
  }
  db.projects[index] = { ...db.projects[index], ...req.body, id: db.projects[index].id };
  logActivity(db, 'Updated Project', db.projects[index].name);
  await saveDatabase(db, ['projects', 'activity']);
  res.json(db.projects[index]);
});

app.delete('/api/projects/:id', authMiddleware, async (req, res) => {
  const db = getDatabase();
  db.projects = (db.projects || []).filter(p => p.id !== req.params.id);
  logActivity(db, 'Deleted Project', req.params.id);
  await saveDatabase(db, ['projects', 'activity']);
  res.json({ success: true });
});

// ========================
// SERVICES ROUTES
// ========================
app.get('/api/services', (req, res) => {
  const db = getDatabase();
  res.json(db.services || []);
});

app.post('/api/services', authMiddleware, async (req, res) => {
  const db = getDatabase();
  if (!Array.isArray(db.services)) db.services = [];
  const newService = {
    id: `srv-${Date.now()}`,
    title: req.body.title || 'New Advisory Service',
    tagline: req.body.tagline || '',
    image: req.body.image || '/images/services/service-1-residential.png',
    description: req.body.description || '',
    deliverables: Array.isArray(req.body.deliverables) ? req.body.deliverables : [],
    order: db.services.length + 1
  };
  db.services.push(newService);
  logActivity(db, 'Added Service', newService.title);
  await saveDatabase(db, ['services', 'activity']);
  res.status(201).json(newService);
});

app.put('/api/services/:id', authMiddleware, async (req, res) => {
  const db = getDatabase();
  const idx = (db.services || []).findIndex(s => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Service not found' });
  db.services[idx] = { ...db.services[idx], ...req.body, id: db.services[idx].id };
  logActivity(db, 'Updated Service', db.services[idx].title);
  await saveDatabase(db, ['services', 'activity']);
  res.json(db.services[idx]);
});

app.delete('/api/services/:id', authMiddleware, async (req, res) => {
  const db = getDatabase();
  db.services = (db.services || []).filter(s => s.id !== req.params.id);
  logActivity(db, 'Deleted Service', req.params.id);
  await saveDatabase(db, ['services', 'activity']);
  res.json({ success: true });
});

// ========================
// TESTIMONIALS ROUTES
// ========================
app.get('/api/testimonials', (req, res) => {
  const db = getDatabase();
  res.json(db.testimonials || []);
});

app.post('/api/testimonials', authMiddleware, async (req, res) => {
  const db = getDatabase();
  if (!Array.isArray(db.testimonials)) db.testimonials = [];
  const newTest = {
    id: `test-${Date.now()}`,
    name: req.body.name || 'Client',
    role: req.body.role || 'Homebuyer',
    location: req.body.location || 'Hyderabad',
    property: req.body.property || 'Plot / Villa',
    rating: Number(req.body.rating) || 5,
    avatar: req.body.avatar || (req.body.name ? req.body.name.slice(0, 2).toUpperCase() : 'CL'),
    avatarBg: req.body.avatarBg || 'bg-gold-600',
    review: req.body.review || ''
  };
  db.testimonials.unshift(newTest);
  logActivity(db, 'Added Testimonial', newTest.name);
  await saveDatabase(db, ['testimonials', 'activity']);
  res.status(201).json(newTest);
});

app.put('/api/testimonials/:id', authMiddleware, async (req, res) => {
  const db = getDatabase();
  const idx = (db.testimonials || []).findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Testimonial not found' });
  db.testimonials[idx] = { ...db.testimonials[idx], ...req.body, id: db.testimonials[idx].id };
  logActivity(db, 'Updated Testimonial', db.testimonials[idx].name);
  await saveDatabase(db, ['testimonials', 'activity']);
  res.json(db.testimonials[idx]);
});

app.delete('/api/testimonials/:id', authMiddleware, async (req, res) => {
  const db = getDatabase();
  db.testimonials = (db.testimonials || []).filter(t => t.id !== req.params.id);
  logActivity(db, 'Deleted Testimonial', req.params.id);
  await saveDatabase(db, ['testimonials', 'activity']);
  res.json({ success: true });
});

// ========================
// SETTINGS & SITE CONTENT ROUTES
// ========================
app.get('/api/settings', (req, res) => {
  const db = getDatabase();
  res.json(db.settings || {});
});

app.put('/api/settings', authMiddleware, async (req, res) => {
  const db = getDatabase();
  db.settings = { ...(db.settings || {}), ...req.body };
  logActivity(db, 'Updated Website Settings', 'Contact, Social & Footer Synced');
  await saveDatabase(db, ['settings', 'activity']);
  res.json(db.settings);
});

app.get('/api/content', (req, res) => {
  const db = getDatabase();
  res.json(db.siteContent || {});
});

app.put('/api/content', authMiddleware, async (req, res) => {
  const db = getDatabase();
  db.siteContent = { ...(db.siteContent || {}), ...req.body };
  logActivity(db, 'Updated Site Content', 'Homepage & Founder Sections Synced');
  await saveDatabase(db, ['siteContent', 'activity']);
  res.json(db.siteContent);
});

// ========================
// CENTRALIZED SITE & MOBILE ASSETS ROUTES
// ========================
app.get('/api/assets/version', (req, res) => {
  const db = getDatabase();
  const assets = db.siteAssets || [];
  const maxVersion = assets.reduce((acc, a) => Math.max(acc, Number(a.version) || 1), 1);
  const globalSync = Number(db.syncVersion || 1);
  const latestUpdate = assets.reduce((latest, a) => {
    const t = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
    return t > latest ? t : latest;
  }, 0);
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.json({
    version: Math.max(maxVersion, globalSync),
    count: assets.length,
    updatedAt: latestUpdate ? new Date(latestUpdate).toISOString() : new Date().toISOString()
  });
});

app.get('/api/assets', (req, res) => {
  const db = getDatabase();
  let assets = [...(db.siteAssets || [])];
  const { device, section, enabledOnly } = req.query;

  if (device && device !== 'all') {
    assets = assets.filter(a => a.deviceVisibility === device || a.deviceVisibility === 'both');
  }
  if (section && section !== 'all') {
    assets = assets.filter(a => a.section === section);
  }
  if (enabledOnly === 'true') {
    assets = assets.filter(a => a.enabled !== false);
  }

  assets.sort((a, b) => (a.displayPosition || 0) - (b.displayPosition || 0));
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.json(assets);
});

app.post('/api/assets', authMiddleware, async (req, res) => {
  const db = getDatabase();
  if (!Array.isArray(db.siteAssets)) db.siteAssets = [];

  const { assetKey, title, description, section, deviceVisibility, imageUrl, cropPosition, displayPosition, enabled } = req.body || {};
  if (!imageUrl || !title) {
    return res.status(400).json({ error: 'Asset title and imageUrl are required' });
  }

  const normalizedKey = (assetKey || title)
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/(^_|_$)+/g, '');

  const newAsset = {
    id: `asset-${Date.now()}`,
    assetKey: normalizedKey || `asset_${Date.now()}`,
    title,
    description: description || '',
    section: section || 'Promotional Banners',
    deviceVisibility: deviceVisibility || 'both',
    imageUrl,
    previousImageUrl: imageUrl,
    cropPosition: cropPosition || 'center',
    displayPosition: Number(displayPosition) || db.siteAssets.length + 1,
    enabled: enabled !== false,
    version: Date.now(),
    updatedAt: new Date().toISOString()
  };

  db.siteAssets.push(newAsset);
  logActivity(db, 'Added Image Asset', `${newAsset.title} (${newAsset.deviceVisibility})`);
  await saveDatabase(db, ['siteAssets', 'activity']);
  res.status(201).json(newAsset);
});

app.post('/api/assets/:id/restore', authMiddleware, async (req, res) => {
  const db = getDatabase();
  if (!Array.isArray(db.siteAssets)) db.siteAssets = [];
  const idx = db.siteAssets.findIndex(a => a.id === req.params.id || a.assetKey === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Asset not found' });

  const current = db.siteAssets[idx];
  if (!current.previousImageUrl) {
    return res.status(400).json({ error: 'No previous image available to restore' });
  }

  const swapped = {
    ...current,
    imageUrl: current.previousImageUrl,
    previousImageUrl: current.imageUrl,
    version: Date.now(),
    updatedAt: new Date().toISOString()
  };

  db.siteAssets[idx] = swapped;
  logActivity(db, 'Restored Previous Asset', swapped.title);
  await saveDatabase(db, ['siteAssets', 'activity']);
  res.json(swapped);
});

app.put('/api/assets/:id', authMiddleware, async (req, res) => {
  const db = getDatabase();
  if (!Array.isArray(db.siteAssets)) db.siteAssets = [];
  const idx = db.siteAssets.findIndex(a => a.id === req.params.id || a.assetKey === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Asset not found' });

  const existing = db.siteAssets[idx];
  const incomingUrl = req.body.imageUrl;
  const previousImageUrl = incomingUrl && incomingUrl !== existing.imageUrl
    ? existing.imageUrl
    : existing.previousImageUrl;

  const updated = {
    ...existing,
    ...req.body,
    id: existing.id,
    assetKey: existing.assetKey,
    previousImageUrl,
    version: Date.now(),
    updatedAt: new Date().toISOString()
  };

  db.siteAssets[idx] = updated;
  // Sync Hero Assets back to first slider
  if (Array.isArray(db.sliders) && db.sliders[0]) {
    if (updated.assetKey === 'website_hero_primary' && updated.imageUrl) {
      db.sliders[0].desktopImage = updated.imageUrl;
      db.sliders[0].image = updated.imageUrl;
      db.sliders[0].updatedAt = new Date().toISOString();
    } else if (updated.assetKey === 'mobile_hero_primary' && updated.imageUrl) {
      db.sliders[0].mobileImage = updated.imageUrl;
      db.sliders[0].updatedAt = new Date().toISOString();
    }
  }
  logActivity(db, 'Updated Image Asset', `${updated.title} (${updated.deviceVisibility})`);
  await saveDatabase(db, ['siteAssets', 'sliders', 'activity']);
  res.json(updated);
});

app.delete('/api/assets/:id', authMiddleware, async (req, res) => {
  const db = getDatabase();
  const target = (db.siteAssets || []).find(a => a.id === req.params.id || a.assetKey === req.params.id);
  if (!target) return res.status(404).json({ error: 'Asset not found' });

  db.siteAssets = (db.siteAssets || []).filter(a => a.id !== target.id);
  logActivity(db, 'Deleted Image Asset', target.title);
  await saveDatabase(db, ['siteAssets', 'activity']);
  res.json({ success: true, deletedId: target.id });
});

// ========================
// MEDIA LIBRARY & LOCAL UPLOAD ROUTES
// ========================
app.get('/api/media', (req, res) => {
  const db = getDatabase();
  res.json(db.media || []);
});

app.post('/api/media', authMiddleware, async (req, res) => {
  const db = getDatabase();
  if (!Array.isArray(db.media)) db.media = [];
  const newAsset = {
    id: `media-${Date.now()}`,
    ...req.body,
    createdAt: new Date().toISOString()
  };
  db.media.unshift(newAsset);
  await saveDatabase(db, ['media']);
  res.status(201).json(newAsset);
});

app.delete('/api/media/:id', authMiddleware, async (req, res) => {
  const db = getDatabase();
  db.media = (db.media || []).filter(m => m.id !== req.params.id);
  await saveDatabase(db, ['media']);
  res.json({ success: true });
});

app.post('/api/upload-base64', authMiddleware, async (req, res) => {
  try {
    const { filename, mimeType, dataBase64, section } = req.body || {};
    if (!dataBase64 || typeof dataBase64 !== 'string') {
      return res.status(400).json({ error: 'Image data is required' });
    }
    const cleanBase64 = dataBase64.includes('base64,') ? dataBase64.split('base64,')[1] : dataBase64;
    const buffer = Buffer.from(cleanBase64, 'base64');
    if (buffer.length > 10 * 1024 * 1024) {
      return res.status(400).json({ error: 'Image exceeds 10MB limit' });
    }

    const safeMime = mimeType && mimeType.startsWith('image/') ? mimeType : 'image/png';
    const extMap = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/svg+xml': 'svg' };
    const ext = extMap[safeMime] || (filename ? path.extname(filename).replace('.', '') : '') || 'png';
    const baseName = (filename || 'image')
      .replace(/\.[^/.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 30) || 'img';
    const uniqueFilename = `${Date.now()}-${baseName}.${ext}`;
    const id = `upl-${Date.now()}`;

    await saveUploadedImage({
      id,
      filename: uniqueFilename,
      mimeType: safeMime,
      dataBase64: cleanBase64,
      bytes: buffer.length
    });

    const fileUrl = `/api/uploads/${uniqueFilename}`;
    const db = getDatabase();
    if (!Array.isArray(db.media)) db.media = [];
    db.media.unshift({
      id: `media-${Date.now()}`,
      fileName: filename || uniqueFilename,
      url: fileUrl,
      publicId: uniqueFilename,
      format: ext,
      bytes: buffer.length,
      associatedSection: section || 'Hostinger MySQL Upload',
      createdAt: new Date().toISOString()
    });
    await saveDatabase(db, ['media']);

    return res.json({
      url: fileUrl,
      publicId: uniqueFilename,
      format: ext,
      bytes: buffer.length,
      uploadedAt: new Date().toISOString()
    });
  } catch (err) {
    console.error('Upload base64 error:', err);
    return res.status(500).json({ error: err.message || 'Upload failed' });
  }
});

app.post(
  '/api/upload',
  authMiddleware,
  upload.fields([{ name: 'image', maxCount: 1 }, { name: 'file', maxCount: 1 }]),
  async (req, res) => {
    const uploadedFile = req.files?.image?.[0] || req.files?.file?.[0];
    if (!uploadedFile) {
      return res.status(400).json({ error: 'No image file uploaded' });
    }
    try {
      const dataBase64 = fs.readFileSync(uploadedFile.path).toString('base64');
      await saveUploadedImage({
        id: `upl-${Date.now()}`,
        filename: uploadedFile.filename,
        mimeType: uploadedFile.mimetype || 'image/png',
        dataBase64,
        bytes: uploadedFile.size || 0
      });
    } catch {}
    const fileUrl = `/api/uploads/${uploadedFile.filename}`;
    const ext = path.extname(uploadedFile.filename).replace('.', '') || 'png';
    const db = getDatabase();
    if (!Array.isArray(db.media)) db.media = [];
    db.media.unshift({
      id: `media-${Date.now()}`,
      fileName: uploadedFile.originalname || uploadedFile.filename,
      url: fileUrl,
      publicId: uploadedFile.filename,
      format: ext,
      bytes: uploadedFile.size || 0,
      associatedSection: req.body?.section || 'Hostinger Upload',
      createdAt: new Date().toISOString()
    });
    await saveDatabase(db, ['media']);

    res.json({
      url: fileUrl,
      publicId: uploadedFile.filename,
      format: ext,
      bytes: uploadedFile.size || 0,
      uploadedAt: new Date().toISOString()
    });
  }
);

// ========================
// ENQUIRIES ROUTES
// ========================
app.get('/api/enquiries', (req, res) => {
  const db = getDatabase();
  res.json(db.enquiries || []);
});

app.post('/api/enquiries', async (req, res) => {
  const { name, phone, email, propertyType, propertyTitle, budget, message, source } = req.body || {};
  if (!name || !phone) {
    return res.status(400).json({ error: 'Name and Phone number are required' });
  }
  const db = getDatabase();
  const newEnquiry = {
    id: `enq-${Date.now()}`,
    name,
    phone,
    email: email || '',
    propertyType: propertyType || 'General Enquiry',
    propertyTitle: propertyTitle || 'General',
    budget: budget || 'Flexible',
    message: message || '',
    source: source || 'Website Form',
    status: 'New',
    createdAt: new Date().toISOString()
  };
  if (!Array.isArray(db.enquiries)) db.enquiries = [];
  db.enquiries.unshift(newEnquiry);
  logActivity(db, 'New Customer Lead', `${newEnquiry.name} (${newEnquiry.phone})`);
  await saveDatabase(db, ['enquiries', 'activity']);
  res.status(201).json({ success: true, enquiry: newEnquiry });
});

app.put('/api/enquiries/:id', authMiddleware, async (req, res) => {
  const db = getDatabase();
  const index = (db.enquiries || []).findIndex(e => e.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Enquiry not found' });
  }
  db.enquiries[index] = {
    ...db.enquiries[index],
    ...req.body,
    id: db.enquiries[index].id,
    updatedAt: new Date().toISOString()
  };
  await saveDatabase(db, ['enquiries']);
  res.json(db.enquiries[index]);
});

app.delete('/api/enquiries/:id', authMiddleware, async (req, res) => {
  const db = getDatabase();
  db.enquiries = (db.enquiries || []).filter(e => e.id !== req.params.id);
  await saveDatabase(db, ['enquiries']);
  res.json({ success: true });
});

// ========================
// SITEMAP.XML ROUTE
// ========================
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://www.superbestproperties.com/</loc>
    <lastmod>2026-12-02</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://www.superbestproperties.com/buy-a-property</loc>
    <lastmod>2026-12-02</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://www.superbestproperties.com/services</loc>
    <lastmod>2026-12-02</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://www.superbestproperties.com/nri-corner</loc>
    <lastmod>2026-12-02</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://www.superbestproperties.com/about</loc>
    <lastmod>2026-12-02</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://www.superbestproperties.com/faqs</loc>
    <lastmod>2026-12-02</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://www.superbestproperties.com/contact</loc>
    <lastmod>2026-12-02</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://www.superbestproperties.com/projects</loc>
    <lastmod>2026-12-02</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>`;

app.get(['/sitemap.xml', '/api/sitemap.xml'], (req, res) => {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.status(200).send(sitemapXml);
});

// ========================
// PRODUCTION CLIENT SERVING (VITE DIST)
// ========================
const distPath = path.join(__dirname, '../dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
} else {
  app.get('*', (req, res) => {
    res.status(503).send('Frontend build (dist/) not found. Please run "npm run build".');
  });
}

// Initialize database then start Express server
initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running smoothly on port ${PORT} (${isMySQLConnected() ? 'Hostinger MySQL' : 'Local JSON'})`);
    });
  })
  .catch((err) => {
    console.error('Fatal startup error:', err);
    process.exit(1);
  });
