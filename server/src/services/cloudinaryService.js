const cloudinary = require('../config/cloudinary');
const AppError = require('../utils/AppError');

const uploadImageBuffer = (buffer, folder = 'campusfind/items') =>
  new Promise((resolve, reject) => {
    const { cloud_name, api_key, api_secret } = cloudinary.config();
    if (!cloud_name || !api_key || !api_secret) {
      console.error('Cloudinary configuration missing:', {
        hasCloudName: Boolean(cloud_name),
        hasApiKey: Boolean(api_key),
        hasApiSecret: Boolean(api_secret),
      });
      return reject(
        new AppError('Cloudinary is not configured properly on the server', 500)
      );
    }

    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [
          { width: 1200, height: 1200, crop: 'limit', quality: 'auto' },
        ],
      },
      (error, result) => {
        if (error || !result) {
          console.error('Cloudinary upload error:', {
            message: error?.message,
            http_code: error?.http_code,
            name: error?.name,
          });
          const detail =
            process.env.NODE_ENV === 'development' && error?.message
              ? `: ${error.message}`
              : '';
          return reject(
            new AppError(`Failed to upload image to cloud storage${detail}`, 502)
          );
        }
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    stream.on('error', (streamError) => {
      console.error('Cloudinary stream error:', streamError);
      reject(new AppError('Failed to stream image to cloud storage', 502));
    });

    stream.end(buffer);
  });

const deleteImage = async (publicId) => {
  if (!publicId) return null;
  try {
    return await cloudinary.uploader.destroy(publicId);
  } catch {
    return null;
  }
};

const deleteMultipleImages = async (publicIds = []) => {
  const validIds = publicIds.filter(Boolean);
  if (validIds.length === 0) return [];
  return Promise.allSettled(validIds.map((id) => deleteImage(id)));
};

module.exports = {
  uploadImageBuffer,
  deleteImage,
  deleteMultipleImages,
};
