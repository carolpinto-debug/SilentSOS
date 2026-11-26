const express = require('express');
const config = require('../config');
const { VALID_BLOOD_GROUPS } = require('../controllers/profileController');

const router = express.Router();

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'Hindi' },
  { code: 'kn', label: 'Kannada' },
  { code: 'tcy', label: 'Tulu' },
  { code: 'ml', label: 'Malayalam' },
  { code: 'ta', label: 'Tamil' },
  { code: 'te', label: 'Telugu' },
];

router.get('/', (req, res) => {
  res.json({
    bloodGroups: VALID_BLOOD_GROUPS,
    languages: LANGUAGES,
    maxContacts: config.maxContacts,
  });
});

module.exports = router;
