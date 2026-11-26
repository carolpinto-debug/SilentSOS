const express = require('express');
const { listConditions, getFirstAid, searchConditions } = require('../controllers/firstAidController');
const { requireAuth } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

router.use(requireAuth);
router.get('/conditions', asyncHandler(listConditions));
router.get('/search', asyncHandler(searchConditions));
router.get('/:conditionKey', asyncHandler(getFirstAid));

module.exports = router;
