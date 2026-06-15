import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Upload a buffer or base64 string to Cloudinary.
 * @param {Buffer|string} file
 * @param {object} options  - folder, public_id, transformation, etc.
 */
export async function uploadToCloudinary(file, options = {}) {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: 'blog', ...options },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    if (Buffer.isBuffer(file)) {
      uploadStream.end(file);
    } else {
      // assume it's already a base64 data URI or URL — upload directly
      cloudinary.uploader.upload(file, { folder: 'blog', ...options })
        .then(resolve)
        .catch(reject);
    }
  });
}

/**
 * Delete an asset by public_id.
 */
export async function deleteFromCloudinary(publicId) {
  return cloudinary.uploader.destroy(publicId);
}

export default cloudinary;
