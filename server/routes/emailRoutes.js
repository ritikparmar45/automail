const express = require('express');
const {
  generateEmail,
  saveDraft,
  testSendEmail,
} = require('../controllers/emailController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.post('/generate', generateEmail);
router.post('/save-draft', saveDraft);
router.post('/test-send', testSendEmail);

module.exports = router;
