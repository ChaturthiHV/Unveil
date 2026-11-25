const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const { cloudinary, hasCloudinaryConfig } = require('../config/cloudinary');

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'audio/mpeg',
  'audio/wav',
  'audio/ogg',
  'video/mp4',
  'video/webm',
]);

const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25 MB

const storage = hasCloudinaryConfig
  ? new CloudinaryStorage({
      cloudinary,
      params: async (_req, file) => {
        let resourceType = 'image';
        if (file.mimetype.startsWith('video/')) resourceType = 'video';
        if (file.mimetype.startsWith('audio/')) resourceType = 'video'; // Cloudinary serves audio under video/raw
        return {
          folder: 'unveil/talents',
          resource_type: resourceType,
          allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'mp3', 'wav', 'ogg', 'mp4', 'webm'],
        };
      },
    })
  : multer.memoryStorage();

const fileFilter = (_req, file, cb) => {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb(new Error('Unsupported file format. Upload an image, audio, or video file.'), false);
  }
  cb(null, true);
};

const uploadMedia = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
});

module.exports = { uploadMedia, hasCloudinaryConfig, MAX_FILE_SIZE };
