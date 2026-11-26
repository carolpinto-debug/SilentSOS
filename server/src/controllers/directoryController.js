const db = require('../db/database');
const config = require('../config');
const { findNearest } = require('../utils/geo');
const { rankHospitalsForCondition } = require('../utils/hospitalRank');
const { HttpError } = require('../middleware/errorHandler');

// India's official, verified national emergency numbers. These never
// change per-city, so the app always uses these for the actual "Call"
// action rather than a possibly-outdated local number scraped for the
// demo directory below. See README for sources.
const NATIONAL_NUMBERS = {
  unified: '112', // Police / Fire / Ambulance - works nationwide, even without a SIM
  police: '100',
  ambulance: '108',
  fire: '101',
  womenHelpline: '1091',
};

function nearestHospital(lat, lng) {
  const rows = db.prepare('SELECT * FROM hospitals').all();
  const nearest = findNearest(lat, lng, rows);
  if (!nearest) return null;
  return {
    id: nearest.id,
    name: nearest.name,
    address: nearest.address,
    city: nearest.city,
    state: nearest.state,
    facilityType: nearest.facility_type,
    distanceKm: nearest.distance_km,
    isFar: nearest.distance_km > config.nearFacilityThresholdKm,
    directPhone: nearest.direct_phone || null,
    callNumber: nearest.direct_phone || NATIONAL_NUMBERS.ambulance,
  };
}

/**
 * Picks the hospital to point a medical alert at. If a condition is known,
 * this blends specialty relevance with proximity (see hospitalRank.js) so a
 * hospital with a matching unit slightly further away can outrank a purely
 * closer one. Falls back to plain nearest when there's no condition text or
 * no hospital has any tag overlap.
 */
function bestHospitalForCondition(lat, lng, conditionLabel) {
  const rows = db.prepare('SELECT * FROM hospitals').all();
  if (conditionLabel) {
    const ranked = rankHospitalsForCondition(lat, lng, conditionLabel, rows, 1);
    if (ranked.length > 0) {
      const top = ranked[0];
      return {
        id: top.id,
        name: top.name,
        address: top.address,
        city: top.city,
        state: top.state,
        facilityType: top.facility_type,
        distanceKm: top.distance_km,
        isFar: top.distance_km > config.nearFacilityThresholdKm,
        directPhone: top.direct_phone || null,
        callNumber: top.direct_phone || NATIONAL_NUMBERS.ambulance,
        matchedSpecialtyTerms: top.matched_terms,
        relevanceScore: top.relevance,
      };
    }
  }
  return nearestHospital(lat, lng);
}

function rankHospitalsEndpoint(req, res) {
  const { lat, lng, condition } = req.query;
  const latNum = parseFloat(lat);
  const lngNum = parseFloat(lng);
  const k = Math.min(parseInt(req.query.k, 10) || 5, 20);
  if (Number.isNaN(latNum) || Number.isNaN(lngNum)) {
    throw new HttpError(400, 'Query params lat and lng are required numbers.');
  }
  const rows = db.prepare('SELECT * FROM hospitals').all();
  const ranked = rankHospitalsForCondition(latNum, lngNum, condition || '', rows, k);
  res.json({
    nationalNumbers: NATIONAL_NUMBERS,
    results: ranked.map((h) => ({
      id: h.id,
      name: h.name,
      address: h.address,
      city: h.city,
      state: h.state,
      facilityType: h.facility_type,
      distanceKm: h.distance_km,
      relevance: h.relevance,
      score: h.score,
      matchedTerms: h.matched_terms,
      isFar: h.distance_km > config.nearFacilityThresholdKm,
      directPhone: h.direct_phone || null,
      callNumber: h.direct_phone || NATIONAL_NUMBERS.ambulance,
    })),
  });
}

function nearestPolice(lat, lng) {
  const rows = db.prepare('SELECT * FROM police_stations').all();
  const nearest = findNearest(lat, lng, rows);
  if (!nearest) return null;
  return {
    id: nearest.id,
    name: nearest.name,
    address: nearest.address,
    city: nearest.city,
    state: nearest.state,
    distanceKm: nearest.distance_km,
    isFar: nearest.distance_km > config.nearFacilityThresholdKm,
    directPhone: nearest.direct_phone || null,
    callNumber: nearest.direct_phone || NATIONAL_NUMBERS.police,
  };
}

function getNearest(req, res) {
  const { type, lat, lng } = req.query;
  const latNum = parseFloat(lat);
  const lngNum = parseFloat(lng);

  if (Number.isNaN(latNum) || Number.isNaN(lngNum)) {
    throw new HttpError(400, 'Query params lat and lng are required numbers.');
  }
  if (type === 'hospital') {
    return res.json({ nationalNumbers: NATIONAL_NUMBERS, result: nearestHospital(latNum, lngNum) });
  }
  if (type === 'police') {
    return res.json({ nationalNumbers: NATIONAL_NUMBERS, result: nearestPolice(latNum, lngNum) });
  }
  throw new HttpError(400, 'Query param "type" must be "hospital" or "police".');
}

function getNationalNumbers(req, res) {
  res.json({ nationalNumbers: NATIONAL_NUMBERS });
}

module.exports = {
  getNearest,
  getNationalNumbers,
  nearestHospital,
  nearestPolice,
  bestHospitalForCondition,
  rankHospitalsEndpoint,
  NATIONAL_NUMBERS,
};
