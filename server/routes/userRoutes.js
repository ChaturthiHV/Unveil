const express = require('express');
const {
  updateMe,
  getPublicCreatorProfile,
  toggleFollow,
  toggleSaveEntry,
  getDashboardStats,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { uploadMedia } = require('../middleware/upload');

const router = express.Router();

router.get('/dashboard', protect, getDashboardStats);
router.patch(
  '/me',
  protect,
  uploadMedia.fields([
    { name: 'avatar', maxCount: 1 },
    { name: 'cover', maxCount: 1 },
  ]),
  updateMe
);
router.get('/:username', getPublicCreatorProfile);
router.post('/:id/follow', protect, toggleFollow);
router.post('/entries/:entryId/save', protect, toggleSaveEntry);

module.exports = router;
