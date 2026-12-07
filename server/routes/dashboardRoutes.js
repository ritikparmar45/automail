const express = require('express');
const {
  getPublicOverview,
  getDashboardStats,
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/public', getPublicOverview);

router.use(protect);
router.get('/stats', getDashboardStats);

module.exports = router;
