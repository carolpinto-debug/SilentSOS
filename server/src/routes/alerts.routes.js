const express = require('express');
const {
  createAlert,
  getActiveAlert,
  getAlert,
  updateLocation,
  cancelAlert,
  listAlerts,
} = require('../controllers/alertsController');
const { requireAuth } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

router.use(requireAuth);
router.get('/', asyncHandler(listAlerts));
router.get('/active', asyncHandler(getActiveAlert));
router.post('/', asyncHandler(createAlert));
router.get('/:id', asyncHandler(getAlert));
router.post('/:id/location', asyncHandler(updateLocation));
router.post('/:id/cancel', asyncHandler(cancelAlert));

module.exports = router;
