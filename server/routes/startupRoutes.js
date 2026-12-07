const express = require('express');
const {
  getStartups,
  createStartup,
  importStartupsCsv,
} = require('../controllers/startupController');
const { protect } = require('../middleware/authMiddleware');
const { csvUpload } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);
router.get('/', getStartups);
router.post('/', createStartup);
router.post('/import', csvUpload.single('file'), importStartupsCsv);

module.exports = router;
