const express = require('express');
const { getProfile, updateProfile, uploadResume } = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');
const { pdfUpload } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);
router.get('/', getProfile);
router.put('/', updateProfile);
router.post('/upload-resume', pdfUpload.single('resume'), uploadResume);

module.exports = router;
