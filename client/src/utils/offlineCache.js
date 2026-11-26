// SilentSOS's core promise is that it keeps working when things fail -
// including the network. We can't run a full backend offline from a static
// export, but we CAN make sure that once an alert screen has loaded once,
// a dropped connection doesn't blank it out: the full bystander payload is
// mirrored into sessionStorage on every successful fetch, and read back as
// a fallback if a later refetch fails.

const KEY_PREFIX = 'silentsos_alert_cache_';

export function cacheAlertPayload(alertId, payload) {
  try {
    sessionStorage.setItem(`${KEY_PREFIX}${alertId}`, JSON.stringify(payload));
  } catch {
    /* storage full or unavailable - degrade silently, this is a best-effort cache */
  }
}

export function readCachedAlertPayload(alertId) {
  try {
    const raw = sessionStorage.getItem(`${KEY_PREFIX}${alertId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearCachedAlertPayload(alertId) {
  try {
    sessionStorage.removeItem(`${KEY_PREFIX}${alertId}`);
  } catch {
    /* ignore */
  }
}
