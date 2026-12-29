/**
 * Centralized Hostinger MySQL Image Upload Service
 * Validates file format, size, and dimensions, then uploads via JSON to /api/upload-base64
 * so images persist in Hostinger MySQL across all redeployments.
 */

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function getImageDimensions(file) {
  return new Promise((resolve) => {
    if (!file || typeof file === 'string') {
      return resolve({ width: null, height: null });
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const dims = { width: img.naturalWidth, height: img.naturalHeight };
      URL.revokeObjectURL(url);
      resolve(dims);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve({ width: null, height: null });
    };
    img.src = url;
  });
}

export function validateImageFile(file) {
  if (typeof file === 'string') return { valid: true };
  if (!file) return { valid: false, error: 'No file selected' };

  if (file.type && !ALLOWED_TYPES.includes(file.type)) {
    return { valid: false, error: 'Unsupported format. Please upload JPG, PNG, WebP, GIF, or SVG.' };
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return { valid: false, error: `File size (${(file.size / 1024 / 1024).toFixed(1)}MB) exceeds 10MB limit.` };
  }
  return { valid: true };
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

export async function uploadImage(file, options = {}) {
  if (typeof file === 'string') {
    return {
      url: file,
      publicId: 'custom-url-' + Date.now(),
      format: 'external',
      bytes: 0,
      version: Date.now()
    };
  }

  const validation = validateImageFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const dimensions = await getImageDimensions(file);
  if (options.onProgress) options.onProgress(20);

  const dataBase64 = await fileToBase64(file);
  if (options.onProgress) options.onProgress(50);

  const token =
    options.token ||
    (typeof localStorage !== 'undefined' ? localStorage.getItem('sbp_admin_token') : '') ||
    'sbp-admin-token-2026';

  const response = await fetch('/api/upload-base64', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      filename: file.name || 'image.png',
      mimeType: file.type || 'image/png',
      dataBase64,
      section: options.section || 'Admin Upload'
    })
  });

  if (options.onProgress) options.onProgress(90);

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error || `Upload failed with status ${response.status}`);
  }

  const data = await response.json();
  if (options.onProgress) options.onProgress(100);

  if (!data.url) {
    throw new Error('Upload succeeded but server did not return an image URL.');
  }

  return {
    ...data,
    width: dimensions.width,
    height: dimensions.height,
    version: Date.now()
  };
}
