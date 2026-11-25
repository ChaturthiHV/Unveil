const express = require('express');
const {
  getPlatformStats,
  getUsers,
  updateUserStatusOrRole,
  createReport,
  listReports,
  resolveReport,
  toggleEntrySpotlight,
  getAuditLogs,
  listCategories,
} = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { authorizeRoles } = require('../middleware/roles');

const router = express.Router();

router.get('/stats', getPlatformStats);
router.get('/categories', listCategories);
router.post('/reports', protect, createReport);

router.get('/users', protect, authorizeRoles('admin'), getUsers);
router.patch('/users/:id', protect, authorizeRoles('admin'), updateUserStatusOrRole);
router.get('/reports', protect, authorizeRoles('admin', 'organizer'), listReports);
router.patch('/reports/:id', protect, authorizeRoles('admin', 'organizer'), resolveReport);
router.patch('/entries/:id/spotlight', protect, authorizeRoles('admin', 'organizer'), toggleEntrySpotlight);
router.get('/audit-logs', protect, authorizeRoles('admin'), getAuditLogs);

module.exports = router;
