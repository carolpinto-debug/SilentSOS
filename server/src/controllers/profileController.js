const db = require('../db/database');
const { HttpError } = require('../middleware/errorHandler');

const VALID_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const VALID_LANGUAGES = ['en', 'hi', 'kn'];

function serializeProfile(row) {
  if (!row) return null;
  return {
    fullName: row.full_name || '',
    bloodGroup: row.blood_group || '',
    conditions: JSON.parse(row.conditions || '[]'),
    allergies: row.allergies || '',
    medications: row.medications || '',
    language: row.language || 'en',
    sirenEnabled: !!row.siren_enabled,
    notifyHospital: !!row.notify_hospital,
    notifyPolice: !!row.notify_police,
    updatedAt: row.updated_at,
  };
}

function getProfile(req, res) {
  const row = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(req.user.id);
  res.json({ profile: serializeProfile(row) });
}

function updateProfile(req, res) {
  const {
    fullName,
    bloodGroup,
    conditions,
    allergies,
    medications,
    language,
    sirenEnabled,
    notifyHospital,
    notifyPolice,
  } = req.body || {};

  if (bloodGroup && !VALID_BLOOD_GROUPS.includes(bloodGroup)) {
    throw new HttpError(400, `Blood group must be one of: ${VALID_BLOOD_GROUPS.join(', ')}`);
  }
  if (language && !VALID_LANGUAGES.includes(language)) {
    throw new HttpError(400, `Language must be one of: ${VALID_LANGUAGES.join(', ')}`);
  }
  if (conditions && !Array.isArray(conditions)) {
    throw new HttpError(400, 'Conditions must be an array of condition keys.');
  }

  const existing = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(req.user.id);
  if (!existing) {
    throw new HttpError(404, 'Profile not found.');
  }

  db.prepare(
    `UPDATE profiles SET
      full_name = @full_name,
      blood_group = @blood_group,
      conditions = @conditions,
      allergies = @allergies,
      medications = @medications,
      language = @language,
      siren_enabled = @siren_enabled,
      notify_hospital = @notify_hospital,
      notify_police = @notify_police,
      updated_at = datetime('now')
    WHERE user_id = @user_id`
  ).run({
    user_id: req.user.id,
    full_name: fullName !== undefined ? String(fullName).trim() : existing.full_name,
    blood_group: bloodGroup !== undefined ? bloodGroup : existing.blood_group,
    conditions: conditions !== undefined ? JSON.stringify(conditions) : existing.conditions,
    allergies: allergies !== undefined ? String(allergies).trim() : existing.allergies,
    medications: medications !== undefined ? String(medications).trim() : existing.medications,
    language: language !== undefined ? language : existing.language,
    siren_enabled: sirenEnabled !== undefined ? (sirenEnabled ? 1 : 0) : existing.siren_enabled,
    notify_hospital: notifyHospital !== undefined ? (notifyHospital ? 1 : 0) : existing.notify_hospital,
    notify_police: notifyPolice !== undefined ? (notifyPolice ? 1 : 0) : existing.notify_police,
  });

  const updated = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(req.user.id);
  res.json({ profile: serializeProfile(updated) });
}

module.exports = { getProfile, updateProfile, serializeProfile, VALID_BLOOD_GROUPS, VALID_LANGUAGES };
