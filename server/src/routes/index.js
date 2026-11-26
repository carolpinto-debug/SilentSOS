const express = require('express');

const authRoutes = require('./auth.routes');
const profileRoutes = require('./profile.routes');
const contactsRoutes = require('./contacts.routes');
const alertsRoutes = require('./alerts.routes');
const directoryRoutes = require('./directory.routes');
const firstAidRoutes = require('./firstaid.routes');
const metaRoutes = require('./meta.routes');
const emergencyRoutes = require('./emergency.routes');

const router = express.Router();

router.get('/health', (req, res) => res.json({ status: 'ok', service: 'silentsos-api' }));

router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/contacts', contactsRoutes);
router.use('/alerts', alertsRoutes);
router.use('/directory', directoryRoutes);
router.use('/firstaid', firstAidRoutes);
router.use('/meta', metaRoutes);
router.use('/emergency', emergencyRoutes);

module.exports = router;
