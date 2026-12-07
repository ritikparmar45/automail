const express = require('express');
const {
  getFounders,
  getFounderById,
  createFounder,
  toggleSaveFounder,
} = require('../controllers/founderController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/', getFounders);
router.post('/', createFounder);
router.get('/:id', getFounderById);
router.post('/:id/save', toggleSaveFounder);

module.exports = router;
