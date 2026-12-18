const cloudinary = require('../config/cloudinary');
const AppError = require('../utils/AppError');

const uploadImageBuffer = (buffer, folder = 'campusfind/items') =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [
          { width: 1200, height: 1200, crop: 'limit' },
          { quality: 'auto', fetch_format: 'auto' },
        ],
      },
      (error, result) => {
        if (error || !result) {
          return reject(new AppError('Failed to upload image to cloud storage', 502));
        }
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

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
