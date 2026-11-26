const express = require('express');
const { listContacts, addContact, deleteContact } = require('../controllers/contactsController');
const { requireAuth } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

router.use(requireAuth);
router.get('/', asyncHandler(listContacts));
router.post('/', asyncHandler(addContact));
router.delete('/:id', asyncHandler(deleteContact));

module.exports = router;
