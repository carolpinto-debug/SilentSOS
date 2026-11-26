const db = require('../db/database');
const config = require('../config');
const { HttpError } = require('../middleware/errorHandler');

const PHONE_RE = /^[+]?[0-9()\-.\s]{7,16}$/;

function serializeContact(row) {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    relationship: row.relationship || '',
    createdAt: row.created_at,
  };
}

function listContacts(req, res) {
  const rows = db
    .prepare('SELECT * FROM contacts WHERE user_id = ? ORDER BY created_at ASC')
    .all(req.user.id);
  res.json({ contacts: rows.map(serializeContact), max: config.maxContacts });
}

function addContact(req, res) {
  const { name, phone, relationship } = req.body || {};

  if (!name || !String(name).trim()) {
    throw new HttpError(400, 'Contact name is required.');
  }
  if (!phone || !PHONE_RE.test(String(phone).trim())) {
    throw new HttpError(400, 'Please provide a valid phone number.');
  }

  const count = db
    .prepare('SELECT COUNT(*) AS c FROM contacts WHERE user_id = ?')
    .get(req.user.id).c;

  if (count >= config.maxContacts) {
    throw new HttpError(
      400,
      `You can save at most ${config.maxContacts} emergency contacts. Remove one before adding another.`
    );
  }

  const info = db
    .prepare('INSERT INTO contacts (user_id, name, phone, relationship) VALUES (?, ?, ?, ?)')
    .run(req.user.id, String(name).trim(), String(phone).trim(), relationship ? String(relationship).trim() : '');

  const row = db.prepare('SELECT * FROM contacts WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ contact: serializeContact(row) });
}

function deleteContact(req, res) {
  const id = parseInt(req.params.id, 10);
  const row = db.prepare('SELECT * FROM contacts WHERE id = ? AND user_id = ?').get(id, req.user.id);
  if (!row) {
    throw new HttpError(404, 'Contact not found.');
  }
  db.prepare('DELETE FROM contacts WHERE id = ?').run(id);
  res.json({ success: true });
}

module.exports = { listContacts, addContact, deleteContact };
