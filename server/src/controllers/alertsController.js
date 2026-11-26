const db = require('../db/database');
const { HttpError } = require('../middleware/errorHandler');
const { serializeProfile } = require('./profileController');
const { serialize: serializeFirstAid } = require('./firstAidController');
const directory = require('./directoryController');
const { haversineKm } = require('../utils/geo');
const { sendSms, buildContactMessage, buildFacilityMessage, mapsUrlFor } = require('../utils/notify');

const DEFAULT_LANG = 'en';

function getTranslations(lang) {
  const rows = db.prepare('SELECT key, value FROM translations WHERE lang = ?').all(lang || DEFAULT_LANG);
  if (rows.length === 0 && lang !== DEFAULT_LANG) {
    return getTranslations(DEFAULT_LANG);
  }
  const dict = {};
  for (const r of rows) dict[r.key] = r.value;
  return dict;
}

function serializeAlert(row, { contacts, notifications, firstAid, translations }) {
  return {
    id: row.id,
    type: row.type,
    status: row.status,
    lat: row.lat,
    lng: row.lng,
    primaryCondition: row.primary_condition,
    sirenActive: !!row.siren_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    cancelledAt: row.cancelled_at,
    nearestHospital: row.nearest_hospital_id
      ? {
          id: row.nearest_hospital_id,
          distanceKm: row.nearest_hospital_km,
          ...db.prepare('SELECT name, address, city, state, direct_phone FROM hospitals WHERE id = ?').get(row.nearest_hospital_id),
        }
      : null,
    nearestPolice: row.nearest_police_id
      ? {
          id: row.nearest_police_id,
          distanceKm: row.nearest_police_km,
          ...db.prepare('SELECT name, address, city, state, direct_phone FROM police_stations WHERE id = ?').get(row.nearest_police_id),
        }
      : null,
    contacts,
    notifications,
    firstAid,
    translations,
  };
}

async function buildFullAlertPayload(alertRow) {
  const profileRow = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(alertRow.user_id);
  const profile = serializeProfile(profileRow);

  const contacts = db
    .prepare('SELECT id, name, phone, relationship FROM contacts WHERE user_id = ? ORDER BY created_at ASC')
    .all(alertRow.user_id);

  const notifications = db
    .prepare('SELECT * FROM notifications WHERE alert_id = ? ORDER BY created_at ASC')
    .all(alertRow.id);

  let firstAid = null;
  if (alertRow.type === 'medical') {
    const key = alertRow.primary_condition || 'other';
    const row = db.prepare('SELECT * FROM first_aid WHERE condition_key = ?').get(key);
    if (row) firstAid = serializeFirstAid(row);
  }

  const translations = getTranslations(profile.language);

  return {
    profile,
    alert: serializeAlert(alertRow, {
      contacts,
      notifications: notifications.map((n) => ({
        targetType: n.target_type,
        targetName: n.target_name,
        targetPhone: n.target_phone,
        status: n.status,
        createdAt: n.created_at,
      })),
      firstAid,
      translations,
    }),
  };
}

async function createAlert(req, res) {
  const { type, lat, lng } = req.body || {};
  if (type !== 'medical' && type !== 'safety') {
    throw new HttpError(400, 'type must be "medical" or "safety".');
  }

  const latNum = lat !== undefined ? parseFloat(lat) : null;
  const lngNum = lng !== undefined ? parseFloat(lng) : null;

  const existingActive = db
    .prepare("SELECT id FROM alerts WHERE user_id = ? AND status = 'active'")
    .get(req.user.id);
  if (existingActive) {
    throw new HttpError(409, 'You already have an active alert. Cancel it before starting a new one.');
  }

  const profileRow = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(req.user.id);
  const conditions = JSON.parse(profileRow?.conditions || '[]');
  const primaryCondition = type === 'medical' ? (conditions[0] || 'other') : null;

  let nearestHospitalPick = null;
  let nearestPolicePick = null;

  if (type === 'medical' && profileRow?.notify_hospital && latNum != null && lngNum != null) {
    const conditionRow = primaryCondition
      ? db.prepare('SELECT label, keywords FROM first_aid WHERE condition_key = ?').get(primaryCondition)
      : null;
    const conditionText = conditionRow ? `${conditionRow.label} ${conditionRow.keywords}` : '';
    nearestHospitalPick = directory.bestHospitalForCondition(latNum, lngNum, conditionText);
  }
  if (type === 'safety' && profileRow?.notify_police && latNum != null && lngNum != null) {
    nearestPolicePick = directory.nearestPolice(latNum, lngNum);
  }

  const insertInfo = db
    .prepare(
      `INSERT INTO alerts (
        user_id, type, status, lat, lng, primary_condition,
        nearest_hospital_id, nearest_hospital_km, nearest_police_id, nearest_police_km, siren_active
      ) VALUES (?, ?, 'active', ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      req.user.id,
      type,
      latNum,
      lngNum,
      primaryCondition,
      nearestHospitalPick ? nearestHospitalPick.id : null,
      nearestHospitalPick ? nearestHospitalPick.distanceKm : null,
      nearestPolicePick ? nearestPolicePick.id : null,
      nearestPolicePick ? nearestPolicePick.distanceKm : null,
      type === 'safety' && profileRow?.siren_enabled ? 1 : 0
    );

  const alertId = insertInfo.lastInsertRowid;
  const mapsUrl = mapsUrlFor(latNum, lngNum);

  // Always notify emergency contacts - this is not toggleable.
  const contacts = db.prepare('SELECT * FROM contacts WHERE user_id = ?').all(req.user.id);
  const insertNotif = db.prepare(
    `INSERT INTO notifications (alert_id, target_type, target_name, target_phone, message, status)
     VALUES (?, 'contact', ?, ?, ?, ?)`
  );
  for (const c of contacts) {
    const message = buildContactMessage({ userName: profileRow?.full_name, alertType: type, mapsUrl });
    // eslint-disable-next-line no-await-in-loop
    const { status } = await sendSms(c.phone, message);
    insertNotif.run(alertId, c.name, c.phone, message, status);
  }

  if (nearestHospitalPick) {
    const message = buildFacilityMessage({ userName: profileRow?.full_name, alertType: type, mapsUrl, facilityKind: 'hospital' });
    const insertFacilityNotif = db.prepare(
      `INSERT INTO notifications (alert_id, target_type, target_name, target_phone, message, status)
       VALUES (?, 'hospital', ?, ?, ?, 'simulated')`
    );
    insertFacilityNotif.run(alertId, nearestHospitalPick.name, nearestHospitalPick.callNumber, message);
  }
  if (nearestPolicePick) {
    const message = buildFacilityMessage({ userName: profileRow?.full_name, alertType: type, mapsUrl, facilityKind: 'police station' });
    const insertFacilityNotif = db.prepare(
      `INSERT INTO notifications (alert_id, target_type, target_name, target_phone, message, status)
       VALUES (?, 'police', ?, ?, ?, 'simulated')`
    );
    insertFacilityNotif.run(alertId, nearestPolicePick.name, nearestPolicePick.callNumber, message);
  }

  const alertRow = db.prepare('SELECT * FROM alerts WHERE id = ?').get(alertId);
  const payload = await buildFullAlertPayload(alertRow);
  res.status(201).json(payload);
}

async function getActiveAlert(req, res) {
  const row = db
    .prepare("SELECT * FROM alerts WHERE user_id = ? AND status = 'active' ORDER BY created_at DESC LIMIT 1")
    .get(req.user.id);
  if (!row) return res.json({ alert: null });
  const payload = await buildFullAlertPayload(row);
  res.json(payload);
}

async function getAlert(req, res) {
  const id = parseInt(req.params.id, 10);
  const row = db.prepare('SELECT * FROM alerts WHERE id = ? AND user_id = ?').get(id, req.user.id);
  if (!row) throw new HttpError(404, 'Alert not found.');
  const payload = await buildFullAlertPayload(row);
  res.json(payload);
}

function updateLocation(req, res) {
  const id = parseInt(req.params.id, 10);
  const { lat, lng } = req.body || {};
  const latNum = parseFloat(lat);
  const lngNum = parseFloat(lng);
  if (Number.isNaN(latNum) || Number.isNaN(lngNum)) {
    throw new HttpError(400, 'lat and lng are required numbers.');
  }

  const row = db.prepare('SELECT * FROM alerts WHERE id = ? AND user_id = ?').get(id, req.user.id);
  if (!row) throw new HttpError(404, 'Alert not found.');
  if (row.status !== 'active') throw new HttpError(400, 'Alert is no longer active.');

  let hospitalKm = row.nearest_hospital_km;
  let policeKm = row.nearest_police_km;

  if (row.nearest_hospital_id) {
    const h = db.prepare('SELECT lat, lng FROM hospitals WHERE id = ?').get(row.nearest_hospital_id);
    if (h) hospitalKm = Math.round(haversineKm(latNum, lngNum, h.lat, h.lng) * 10) / 10;
  }
  if (row.nearest_police_id) {
    const p = db.prepare('SELECT lat, lng FROM police_stations WHERE id = ?').get(row.nearest_police_id);
    if (p) policeKm = Math.round(haversineKm(latNum, lngNum, p.lat, p.lng) * 10) / 10;
  }

  db.prepare(
    `UPDATE alerts SET lat = ?, lng = ?, nearest_hospital_km = ?, nearest_police_km = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(latNum, lngNum, hospitalKm, policeKm, id);

  res.json({ success: true, lat: latNum, lng: lngNum, nearestHospitalKm: hospitalKm, nearestPoliceKm: policeKm });
}

function cancelAlert(req, res) {
  const id = parseInt(req.params.id, 10);
  const row = db.prepare('SELECT * FROM alerts WHERE id = ? AND user_id = ?').get(id, req.user.id);
  if (!row) throw new HttpError(404, 'Alert not found.');
  if (row.status !== 'active') throw new HttpError(400, 'Alert is not active.');

  db.prepare(
    `UPDATE alerts SET status = 'cancelled', cancelled_at = datetime('now'), updated_at = datetime('now') WHERE id = ?`
  ).run(id);

  res.json({ success: true });
}

/**
 * Alert history, with simple filters - mirrors the "searchable incident
 * log" idea: filter by type, status, or free text over the condition/date.
 */
function listAlerts(req, res) {
  const { type, status, q } = req.query;
  let sql = 'SELECT * FROM alerts WHERE user_id = ?';
  const params = [req.user.id];

  if (type === 'medical' || type === 'safety') {
    sql += ' AND type = ?';
    params.push(type);
  }
  if (status === 'active' || status === 'cancelled' || status === 'resolved') {
    sql += ' AND status = ?';
    params.push(status);
  }
  sql += ' ORDER BY created_at DESC LIMIT 100';

  let rows = db.prepare(sql).all(...params);

  if (q && q.trim()) {
    const needle = q.trim().toLowerCase();
    rows = rows.filter(
      (r) =>
        (r.primary_condition || '').toLowerCase().includes(needle) ||
        r.type.toLowerCase().includes(needle) ||
        r.status.toLowerCase().includes(needle) ||
        r.created_at.toLowerCase().includes(needle)
    );
  }

  res.json({
    alerts: rows.map((r) => ({
      id: r.id,
      type: r.type,
      status: r.status,
      primaryCondition: r.primary_condition,
      createdAt: r.created_at,
      cancelledAt: r.cancelled_at,
      nearestHospitalKm: r.nearest_hospital_km,
      nearestPoliceKm: r.nearest_police_km,
    })),
  });
}

module.exports = {
  createAlert,
  getActiveAlert,
  getAlert,
  updateLocation,
  cancelAlert,
  listAlerts,
  buildFullAlertPayload,
};
