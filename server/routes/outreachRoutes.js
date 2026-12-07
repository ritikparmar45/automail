const express = require('express');
const {
  getOutreachList,
  createOutreach,
  updateOutreach,
  deleteOutreach,
} = require('../controllers/outreachController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/', getOutreachList);
router.post('/', createOutreach);
router.put('/:id', updateOutreach);
router.delete('/:id', deleteOutreach);

module.exports = router;
