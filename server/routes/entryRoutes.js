const express = require('express');
const { body } = require('express-validator');
const {
  createEntry,
  listEntries,
  getEntryById,
  updateEntry,
  deleteEntry,
} = require('../controllers/entryController');
const {
  toggleVote,
  sendApplause,
  getComments,
  createComment,
  submitFeedbackChip,
  getFeedbackSummary,
} = require('../controllers/engagementController');
const { protect, optionalAuth } = require('../middleware/auth');
const { uploadMedia } = require('../middleware/upload');
const { voteLimiter } = require('../middleware/rateLimit');

const router = express.Router();

router.get('/', optionalAuth, listEntries);
router.post(
  '/',
  protect,
  uploadMedia.single('media'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('category').notEmpty().withMessage('Category is required'),
  ],
  createEntry
);

router.get('/:id', optionalAuth, getEntryById);
router.patch('/:id', protect, updateEntry);
router.delete('/:id', protect, deleteEntry);

router.post('/:id/vote', protect, voteLimiter, toggleVote);
router.post('/:id/applause', sendApplause);
router.get('/:id/comments', getComments);
router.post(
  '/:id/comments',
  protect,
  [body('content').trim().notEmpty().withMessage('Comment cannot be empty')],
  createComment
);
router.get('/:id/feedback-chips', getFeedbackSummary);
router.post('/:id/feedback-chips', protect, submitFeedbackChip);

module.exports = router;
