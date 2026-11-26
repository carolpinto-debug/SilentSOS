/**
 * Great-circle distance between two lat/lng points, in kilometers.
 * Standard haversine formula - accurate enough for "nearest facility"
 * lookups; we don't need road-network routing precision here.
 */
function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Given a user's coordinates and a list of {lat, lng, ...} rows, returns the
 * nearest row augmented with a `distance_km` field, or null if the list is
 * empty or the user's coordinates are missing.
 */
function findNearest(lat, lng, rows) {
  if (lat == null || lng == null || !rows || rows.length === 0) return null;
  let best = null;
  let bestDist = Infinity;
  for (const row of rows) {
    const d = haversineKm(lat, lng, row.lat, row.lng);
    if (d < bestDist) {
      bestDist = d;
      best = row;
    }
  }
  if (!best) return null;
  return { ...best, distance_km: Math.round(bestDist * 10) / 10 };
}

module.exports = { haversineKm, findNearest };
