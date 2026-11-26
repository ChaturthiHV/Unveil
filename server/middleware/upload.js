const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const { cloudinary, hasCloudinaryConfig } = require('../config/cloudinary');

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/ogg',
  'video/mp4',
  'video/webm',
]);

const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25 MB

const localUploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(localUploadDir)) {
  fs.mkdirSync(localUploadDir, { recursive: true });
}

const diskStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, localUploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '') || '';
    const safeBase = path
      .basename(file.originalname || 'upload', ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 40);
    cb(null, `${Date.now()}-${safeBase}${ext}`);
  },
});

const storage = hasCloudinaryConfig
  ? new CloudinaryStorage({
      cloudinary,
      params: async (_req, file) => {
        let resourceType = 'image';
        if (file.mimetype.startsWith('video/')) resourceType = 'video';
        if (file.mimetype.startsWith('audio/')) resourceType = 'video';
        return {
          folder: 'unveil/talents',
          resource_type: resourceType,
          allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'mp3', 'wav', 'ogg', 'mp4', 'webm'],
        };
      },
    })
  : diskStorage;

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

module.exports = { uploadMedia, hasCloudinaryConfig, MAX_FILE_SIZE, localUploadDir };
