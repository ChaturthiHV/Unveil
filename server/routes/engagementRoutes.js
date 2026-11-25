const express = require('express');
const { updateComment, deleteComment } = require('../controllers/engagementController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.patch('/comments/:commentId', protect, updateComment);
router.delete('/comments/:commentId', protect, deleteComment);

module.exports = router;
