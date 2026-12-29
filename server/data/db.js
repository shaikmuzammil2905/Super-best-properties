import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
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
} from '../../src/data/mockData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'db.json');
const UPLOADS_DIR = path.join(__dirname, '../../uploads');

// Ensure uploads directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const DEFAULT_MEDIA = [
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
    fileName: 'Hero Slide 3 - Villas',
    url: '/assets/hero-slide-3-villas.png',
    publicId: 'hero-3',
    format: 'png',
    bytes: 312000,
    associatedSection: 'Hero Slider',
    createdAt: new Date().toISOString()
  },
  {
    id: 'media-4',
    fileName: 'Hero Slide 4 - Commercial',
    url: '/assets/hero-slide-4-commercial.png',
    publicId: 'hero-4',
    format: 'png',
    bytes: 280000,
    associatedSection: 'Hero Slider',
    createdAt: new Date().toISOString()
  }
];

function buildDefaultState() {
  return {
    categories: [...initialCategories],
    properties: [...initialProperties],
    projects: [...initialProjects],
    services: [...initialServices],
    sliders: [...initialSliders],
    testimonials: [...initialTestimonials],
    settings: { ...initialSettings },
    siteContent: { ...initialSiteContent },
    siteAssets: [...initialSiteAssets],
    media: [...DEFAULT_MEDIA],
    enquiries: [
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
    ],
    activity: [
      {
        id: 'act-1',
        action: 'Hostinger MySQL Synced',
        detail: 'Database initialized with complete catalog & CMS content',
        time: new Date().toISOString()
      }
    ],
    admin: {
      username: process.env.ADMIN_USERNAME || 'admin',
      passwordHash: process.env.ADMIN_PASSWORD || 'admin123'
    }
  };
}

let pool = null;
let memoryCache = null;
let usingMySQL = false;

function getMySQLConfig() {
  const host = process.env.DB_HOST || process.env.MYSQL_HOST;
  const database = process.env.DB_NAME || process.env.MYSQL_DATABASE;
  const user = process.env.DB_USER || process.env.MYSQL_USER;
  const password = process.env.DB_PASSWORD || process.env.MYSQL_PASSWORD;
  const port = Number(process.env.DB_PORT || process.env.MYSQL_PORT || 3306);

  if (host && database && user) {
    return { host, port, database, user, password: password || '' };
  }
  return null;
}

/**
 * Initialize database (Hostinger MySQL when configured, local db.json fallback otherwise)
 */
export async function initDatabase() {
  const defaults = buildDefaultState();
  const mysqlConfig = getMySQLConfig();

  if (mysqlConfig) {
    try {
      pool = mysql.createPool({
        ...mysqlConfig,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
      });

      // Verify connectivity and create tables
      await pool.query(`
        CREATE TABLE IF NOT EXISTS sbp_collections (
          collection_key VARCHAR(64) PRIMARY KEY,
          data LONGTEXT NOT NULL,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS sbp_uploads (
          id VARCHAR(128) PRIMARY KEY,
          filename VARCHAR(255) NOT NULL,
          mime_type VARCHAR(100) NOT NULL,
          data_base64 LONGTEXT NOT NULL,
          bytes INT DEFAULT 0,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      const [rows] = await pool.query('SELECT collection_key, data FROM sbp_collections');
      const loaded = { ...defaults };

      const existingKeys = new Set();
      for (const row of rows) {
        existingKeys.add(row.collection_key);
        try {
          loaded[row.collection_key] = JSON.parse(row.data);
        } catch {
          // Keep default if corrupt
        }
      }

      // Seed any missing collections into MySQL
      for (const key of Object.keys(defaults)) {
        if (!existingKeys.has(key)) {
          await pool.query(
            'INSERT INTO sbp_collections (collection_key, data) VALUES (?, ?) ON DUPLICATE KEY UPDATE data = VALUES(data)',
            [key, JSON.stringify(loaded[key])]
          );
        }
      }

      memoryCache = loaded;
      usingMySQL = true;
      console.log(`Connected to Hostinger MySQL (${mysqlConfig.database} @ ${mysqlConfig.host})`);
      return memoryCache;
    } catch (err) {
      console.error('MySQL initialization failed, falling back to local db.json:', err.message);
      pool = null;
      usingMySQL = false;
    }
  }

  // Local JSON fallback (for local development without MySQL)
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(defaults, null, 2), 'utf-8');
    memoryCache = defaults;
    return memoryCache;
  }

  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    memoryCache = { ...defaults, ...parsed };
  } catch (err) {
    console.error('Error reading db.json, resetting to defaults:', err.message);
    memoryCache = defaults;
    fs.writeFileSync(DB_PATH, JSON.stringify(memoryCache, null, 2), 'utf-8');
  }
  return memoryCache;
}

export function getDatabase() {
  if (!memoryCache) {
    memoryCache = buildDefaultState();
  }
  return memoryCache;
}

export async function saveDatabase(data, changedKeys = null) {
  memoryCache = data;

  if (usingMySQL && pool) {
    const keysToSave = Array.isArray(changedKeys) && changedKeys.length > 0
      ? Array.from(new Set([...changedKeys, 'syncVersion']))
      : Object.keys(data);

    try {
      for (const key of keysToSave) {
        if (data[key] !== undefined) {
          await pool.query(
            'INSERT INTO sbp_collections (collection_key, data) VALUES (?, ?) ON DUPLICATE KEY UPDATE data = VALUES(data)',
            [key, JSON.stringify(data[key])]
          );
        }
      }
      return;
    } catch (err) {
      console.error('Failed writing to MySQL, saving local fallback:', err.message);
    }
  }

  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed writing db.json:', err.message);
  }
}

export function isMySQLConnected() {
  return usingMySQL;
}

const uploadMemoryFallback = new Map();

export async function saveUploadedImage({ id, filename, mimeType, dataBase64, bytes }) {
  uploadMemoryFallback.set(filename, { id, filename, mimeType, dataBase64, bytes });
  if (usingMySQL && pool) {
    try {
      await pool.query(
        'INSERT INTO sbp_uploads (id, filename, mime_type, data_base64, bytes) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE data_base64 = VALUES(data_base64), mime_type = VALUES(mime_type), bytes = VALUES(bytes)',
        [id, filename, mimeType, dataBase64, bytes || 0]
      );
    } catch (err) {
      console.error('Failed saving upload to MySQL:', err.message);
    }
  }
  try {
    const filePath = path.join(UPLOADS_DIR, filename);
    fs.writeFileSync(filePath, Buffer.from(dataBase64, 'base64'));
  } catch {
    // Disk may be read-only or ephemeral on hosting; MySQL is primary
  }
}

export async function getUploadedImage(filenameOrId) {
  if (uploadMemoryFallback.has(filenameOrId)) {
    return uploadMemoryFallback.get(filenameOrId);
  }
  if (usingMySQL && pool) {
    try {
      const [rows] = await pool.query(
        'SELECT id, filename, mime_type, data_base64, bytes FROM sbp_uploads WHERE filename = ? OR id = ? LIMIT 1',
        [filenameOrId, filenameOrId]
      );
      if (rows && rows.length > 0) {
        const row = rows[0];
        const item = {
          id: row.id,
          filename: row.filename,
          mimeType: row.mime_type,
          dataBase64: row.data_base64,
          bytes: row.bytes
        };
        uploadMemoryFallback.set(row.filename, item);
        return item;
      }
    } catch (err) {
      console.error('Failed reading upload from MySQL:', err.message);
    }
  }
  return null;
}
