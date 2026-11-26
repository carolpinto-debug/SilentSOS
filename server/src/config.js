require('dotenv').config();
const path = require('path');

const config = {
  port: parseInt(process.env.PORT, 10) || 5000,
  jwtSecret: process.env.JWT_SECRET || 'silentsos-dev-secret-change-me-please',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  dbPath: path.join(__dirname, '..', 'silentsos.db'),
  twilio: {
    accountSid: process.env.TWILIO_ACCOUNT_SID || '',
    authToken: process.env.TWILIO_AUTH_TOKEN || '',
    fromNumber: process.env.TWILIO_FROM_NUMBER || '',
  },
  // Max number of emergency contacts a user may store.
  maxContacts: 5,
  // If the nearest known directory entry is farther than this, we still show
  // it (India-wide coverage is intentionally sparse in this seed dataset) but
  // flag it as "far" in the API response so the client can nudge the person
  // toward the national helpline instead.
  nearFacilityThresholdKm: 30,
};

module.exports = config;
