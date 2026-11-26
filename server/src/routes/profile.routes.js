const express = require('express');
const { getProfile, updateProfile } = require('../controllers/profileController');
const { requireAuth } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

router.use(requireAuth);
router.get('/', asyncHandler(getProfile));
router.put('/', asyncHandler(updateProfile));

module.exports = router;
