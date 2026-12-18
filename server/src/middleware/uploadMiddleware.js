const path = require('path');
const multer = require('multer');
const AppError = require('../utils/AppError');

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_FILES_COUNT = 5;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const storage = multer.memoryStorage();

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const isValidMime = ALLOWED_MIME_TYPES.has(file.mimetype);
  const isValidExt = ALLOWED_EXTENSIONS.has(ext);

  if (!isValidMime || !isValidExt) {
    return cb(new AppError('Only JPG, JPEG, PNG, and WebP images are allowed', 400), false);
  }
  return cb(null, true);
};

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: MAX_FILES_COUNT,
  },
  fileFilter,
});

const uploadItemImages = (req, res, next) => {
  upload.array('images', MAX_FILES_COUNT)(req, res, (err) => {
    if (!err) return next();

    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(new AppError('Each image must be 5 MB or smaller', 400));
      }
      if (err.code === 'LIMIT_FILE_COUNT') {
        return next(new AppError(`You can upload up to ${MAX_FILES_COUNT} images per item`, 400));
      }
      return next(new AppError(err.message, 400));
    }

    return next(err);
  });
};

module.exports = {
  uploadItemImages,
  MAX_FILE_SIZE_BYTES,
  MAX_FILES_COUNT,
};
