const { haversineKm } = require('./geo');
const { tokenize, expand } = require('./textSearch');

/**
 * Ranks hospitals by a blend of specialty relevance to the given condition
 * text and proximity, rather than pure nearest-neighbor: a hospital 6km
 * away with a matching cardiac unit can outrank a general clinic 2km away
 * for a heart-attack alert. Score = 0.5 * relevance + 0.5 * proximity.
 *
 * `proximity` is 1 / (1 + distanceKm / 5), so it decays smoothly rather
 * than falling off a cliff at some fixed radius.
 */
function rankHospitalsForCondition(lat, lng, conditionText, hospitalRows, k = 5) {
  const qTokens = new Set(tokenize(expand(conditionText || '')));

  const scored = hospitalRows.map((h) => {
    const hTokens = new Set(tokenize(h.tags || ''));
    const overlap = [...qTokens].filter((t) => hTokens.has(t));
    const relevance = qTokens.size > 0 ? overlap.length / qTokens.size : 0;
    const dist = haversineKm(lat, lng, h.lat, h.lng);
    const proximity = 1 / (1 + dist / 5);
    const score = 0.5 * relevance + 0.5 * proximity;
    return {
      ...h,
      distance_km: Math.round(dist * 10) / 10,
      relevance: Math.round(relevance * 100) / 100,
      score: Math.round(score * 10000) / 10000,
      matched_terms: overlap.sort(),
    };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, k);
}

module.exports = { rankHospitalsForCondition };
