const express = require('express');
const {
  listCompetitions,
  createCompetition,
  updateCompetition,
  registerForCompetition,
  submitEntryToCompetition,
  scoreSubmission,
  finalizeCompetition,
} = require('../controllers/competitionController');
const { protect } = require('../middleware/auth');
const { authorizeRoles } = require('../middleware/roles');

const router = express.Router();

router.get('/', listCompetitions);
router.post('/', protect, authorizeRoles('admin', 'organizer'), createCompetition);
router.patch('/:id', protect, authorizeRoles('admin', 'organizer'), updateCompetition);
router.post('/:id/register', protect, registerForCompetition);
router.post('/:id/submit', protect, submitEntryToCompetition);
router.post('/:id/score', protect, authorizeRoles('admin', 'organizer', 'judge'), scoreSubmission);
router.post('/:id/finalize', protect, authorizeRoles('admin', 'organizer'), finalizeCompetition);

module.exports = router;
