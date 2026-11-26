const express = require('express');
const { getNearest, getNationalNumbers, rankHospitalsEndpoint } = require('../controllers/directoryController');
const { requireAuth } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

router.use(requireAuth);
router.get('/nearest', asyncHandler(getNearest));
router.get('/hospitals/ranked', asyncHandler(rankHospitalsEndpoint));
router.get('/national-numbers', asyncHandler(getNationalNumbers));

module.exports = router;
