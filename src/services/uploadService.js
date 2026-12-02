/**
 * Local Hostinger Image Upload Service
 * Uploads images directly to Express (/api/upload) -> /uploads/ on Hostinger disk
 */

export async function uploadImage(file, options = {}) {
  if (typeof file === 'string') {
    return {
      url: file,
      publicId: 'custom-url-' + Date.now(),
      format: 'external',
      bytes: 0
    };
  }

  try {
    const formData = new FormData();
    formData.append('image', file);
    if (options.section) {
      formData.append('section', options.section);
    }

    const token = options.token || (typeof localStorage !== 'undefined' ? localStorage.getItem('sbp_admin_token') : '') || 'sbp-admin-token-2026';

    const response = await fetch('/api/upload', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: formData
    });

    if (response.ok) {
      const data = await response.json();
      if (data.url) {
        return data;
      }
    }
    console.warn('Server upload returned status:', response.status);
  } catch (err) {
    console.warn('Server upload failed, falling back to local data URL:', err.message);
  }

  // Fallback to base64 Data URL if server is unreachable
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      resolve({
        url: e.target.result,
        publicId: 'local-' + Date.now(),
        format: file.type ? file.type.split('/')[1] : 'png',
        bytes: file.size || 0,
        uploadedAt: new Date().toISOString()
      });
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}
