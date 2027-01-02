const crypto = require('crypto');

function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

/**
 * Permanent Image Storage Service:
 * 1. If CLOUDINARY_* keys are set -> uploads to Cloudinary CDN (25 GB free forever!)
 * 2. Otherwise -> stores as permanent Base64 Data URL inside MongoDB (never lost on Render restarts!)
 */
async function uploadImage({ buffer, mimetype, folder = 'natarajan-pookkadai' }) {
  if (!buffer) {
    throw new Error('No image data received');
  }

  if (isCloudinaryConfigured()) {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME.trim();
    const apiKey = process.env.CLOUDINARY_API_KEY.trim();
    const apiSecret = process.env.CLOUDINARY_API_SECRET.trim();
    const timestamp = Math.floor(Date.now() / 1000);

    const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex');

    const dataUri = `data:${mimetype || 'image/jpeg'};base64,${buffer.toString('base64')}`;
    const formData = new FormData();
    formData.append('file', dataUri);
    formData.append('api_key', apiKey);
    formData.append('timestamp', String(timestamp));
    formData.append('folder', folder);
    formData.append('signature', signature);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: 'POST',
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || `Cloudinary HTTP ${res.status}`);
    }

    return {
      url: data.secure_url,
      provider: 'cloudinary',
      publicId: data.public_id || '',
    };
  }

  // Zero-config permanent fallback stored directly inside MongoDB (survives Render restarts!)
  const maxBytes = 2.5 * 1024 * 1024;
  if (buffer.length > maxBytes) {
    throw new Error('Image too large (max 2.5 MB without Cloudinary). Please upload a smaller photo.');
  }
  const url = `data:${mimetype || 'image/jpeg'};base64,${buffer.toString('base64')}`;
  return {
    url,
    provider: 'mongodb',
    publicId: '',
  };
}

async function deleteCloudinaryImage(publicId) {
  if (!publicId || !isCloudinaryConfigured()) return;
  try {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME.trim();
    const apiKey = process.env.CLOUDINARY_API_KEY.trim();
    const apiSecret = process.env.CLOUDINARY_API_SECRET.trim();
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = crypto
      .createHash('sha1')
      .update(`public_id=${publicId}&timestamp=${timestamp}${apiSecret}`)
      .digest('hex');

    const formData = new FormData();
    formData.append('public_id', publicId);
    formData.append('api_key', apiKey);
    formData.append('timestamp', String(timestamp));
    formData.append('signature', signature);

    await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
      method: 'POST',
      body: formData,
    });
  } catch (err) {
    console.warn('Cloudinary delete warning:', err.message);
  }
}

module.exports = {
  isCloudinaryConfigured,
  uploadImage,
  deleteCloudinaryImage,
};
