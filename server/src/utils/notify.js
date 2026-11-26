const config = require('../config');

let twilioClient = null;
if (config.twilio.accountSid && config.twilio.authToken) {
  try {
    // Lazily required so the app runs fine even if the package or
    // credentials aren't present - Twilio is entirely optional.
    // eslint-disable-next-line global-require
    const twilio = require('twilio');
    twilioClient = twilio(config.twilio.accountSid, config.twilio.authToken);
  } catch (err) {
    console.warn('[notify] TWILIO_* env vars set but the "twilio" package is not installed. Falling back to simulated notifications. Run "npm install twilio" in /server to enable real SMS.');
  }
}

/**
 * Attempts to deliver an SMS. Always returns a status ('sent' | 'simulated'
 * | 'failed') so the caller can log a notification record either way. Real
 * delivery only happens if TWILIO_* env vars are configured and the twilio
 * package is installed; otherwise every notification is recorded as
 * "simulated" so the rest of the app still behaves realistically without
 * requiring paid API credentials.
 */
async function sendSms(toPhone, message) {
  if (!twilioClient || !config.twilio.fromNumber) {
    return { status: 'simulated' };
  }
  try {
    await twilioClient.messages.create({
      to: toPhone,
      from: config.twilio.fromNumber,
      body: message,
    });
    return { status: 'sent' };
  } catch (err) {
    console.error('[notify] Twilio send failed:', err.message);
    return { status: 'failed' };
  }
}

function buildContactMessage({ userName, alertType, mapsUrl }) {
  const kind = alertType === 'medical' ? 'MEDICAL' : 'SAFETY';
  return (
    `SilentSOS Alert: ${userName || 'A contact'} has triggered a ${kind} emergency alert. ` +
    `Last known location: ${mapsUrl}. Please check on them now or call emergency services (112).`
  );
}

function buildFacilityMessage({ userName, alertType, mapsUrl, facilityKind }) {
  const kind = alertType === 'medical' ? 'a medical' : 'a safety';
  return (
    `SilentSOS Alert: A person (${userName || 'unidentified'}) nearby has triggered ${kind} emergency alert ` +
    `and may need assistance from the nearest ${facilityKind}. Location: ${mapsUrl}.`
  );
}

function mapsUrlFor(lat, lng) {
  if (lat == null || lng == null) return 'location unavailable';
  return `https://maps.google.com/?q=${lat},${lng}`;
}

module.exports = { sendSms, buildContactMessage, buildFacilityMessage, mapsUrlFor };
