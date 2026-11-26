// Fallback coordinates: Mangaluru city center. Used only if the browser's
// Geolocation API is unavailable or the person declines the permission
// prompt, so the app still works end-to-end rather than blocking on it.
export const FALLBACK_COORDS = { lat: 12.9141, lng: 74.856 };

/**
 * Resolves once with { lat, lng, accuracy, isFallback }. Never rejects -
 * an SOS flow shouldn't dead-end just because location permission was
 * denied or the device has no GPS fix.
 */
export function getCurrentPosition({ timeoutMs = 8000 } = {}) {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({ ...FALLBACK_COORDS, accuracy: null, isFallback: true });
      return;
    }
    const timer = setTimeout(() => {
      resolve({ ...FALLBACK_COORDS, accuracy: null, isFallback: true });
    }, timeoutMs);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        clearTimeout(timer);
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          isFallback: false,
        });
      },
      () => {
        clearTimeout(timer);
        resolve({ ...FALLBACK_COORDS, accuracy: null, isFallback: true });
      },
      { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 0 }
    );
  });
}

/**
 * Starts watching position and calls onUpdate(lat, lng) on each fix, at
 * most once every minIntervalMs. Returns a stop() function. Used while an
 * alert is active so the live location keeps updating in the background,
 * per the plan's "location keeps updating until cancelled" requirement.
 */
export function watchPosition(onUpdate, { minIntervalMs = 15000 } = {}) {
  if (!navigator.geolocation) return () => {};
  let lastSent = 0;
  const watchId = navigator.geolocation.watchPosition(
    (pos) => {
      const now = Date.now();
      if (now - lastSent < minIntervalMs) return;
      lastSent = now;
      onUpdate(pos.coords.latitude, pos.coords.longitude);
    },
    () => {
      /* silently ignore - we already have a last-known position server-side */
    },
    { enableHighAccuracy: true, maximumAge: 10000 }
  );
  return () => navigator.geolocation.clearWatch(watchId);
}
