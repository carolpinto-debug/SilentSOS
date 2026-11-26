import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import client from '../api/client';
import CancelAlertModal from '../components/CancelAlertModal';
import { LogoMark } from '../components/Logo';
import { watchPosition } from '../utils/geolocation';
import { cacheAlertPayload, readCachedAlertPayload } from '../utils/offlineCache';
import { startSiren, stopSiren } from '../utils/siren';
import { conditionLabel } from '../utils/conditions';

function useElapsedTimer(createdAt) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!createdAt) return undefined;
    const start = new Date(`${createdAt.replace(' ', 'T')}Z`).getTime();
    const tick = () => setElapsed(Math.max(0, Math.floor((Date.now() - start) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [createdAt]);
  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const ss = String(elapsed % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between border-b border-gray-50 py-2.5 last:border-0">
      <span className="text-[14px] text-gray-500">{label}</span>
      <span className="text-[14px] font-bold text-gray-900">{value}</span>
    </div>
  );
}

function SectionCard({ children, className = '' }) {
  return <div className={`card p-6 ${className}`}>{children}</div>;
}

export default function BystanderMode() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [payload, setPayload] = useState(null);
  const [offline, setOffline] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sirenMuted, setSirenMuted] = useState(false);
  const [error, setError] = useState('');
  const stopWatchRef = useRef(null);

  const fetchAlert = useCallback(async () => {
    try {
      const { data } = await client.get(`/alerts/${id}`);
      setPayload(data);
      setOffline(false);
      cacheAlertPayload(id, data);
    } catch (err) {
      const cached = readCachedAlertPayload(id);
      if (cached) {
        setPayload(cached);
        setOffline(true);
      } else {
        setError(err.message);
      }
    }
  }, [id]);

  useEffect(() => {
    fetchAlert();
  }, [fetchAlert]);

  // Keep sharing live location in the background while the alert is active,
  // per the "location keeps updating until cancelled" requirement.
  useEffect(() => {
    if (!payload || payload.alert.status !== 'active') return undefined;
    stopWatchRef.current = watchPosition((lat, lng) => {
      client.post(`/alerts/${id}/location`, { lat, lng }).catch(() => {
        /* offline - next successful tick will catch up */
      });
    });
    return () => stopWatchRef.current && stopWatchRef.current();
  }, [payload, id]);

  // Optional siren for Safety alerts, muted with one tap. Always
  // user-stoppable - see utils/siren.js.
  useEffect(() => {
    const shouldPlay = payload?.alert.type === 'safety' && payload?.alert.sirenActive && !sirenMuted;
    if (shouldPlay) startSiren();
    else stopSiren();
    return () => stopSiren();
  }, [payload, sirenMuted]);

  const t = payload?.alert.translations || {};
  const elapsed = useElapsedTimer(payload?.alert.createdAt);
  const isMedical = payload?.alert.type === 'medical';

  const headerTone = isMedical ? 'bg-brand' : 'bg-safety';
  const headerLabel = isMedical ? t.medical_emergency || 'MEDICAL EMERGENCY' : t.safety_emergency || 'SAFETY EMERGENCY';

  const conditionsDisplay = (() => {
    if (!payload) return '';
    const list = payload.profile.conditions || [];
    if (list.length === 0) return t.none_reported || 'None reported';
    return payload.alert.firstAid?.label || list.map(conditionLabel).join(', ');
  })();

  async function handleConfirmCancel() {
    setBusy(true);
    try {
      await client.post(`/alerts/${id}/cancel`);
      stopSiren();
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  if (error && !payload) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream px-4">
        <div className="card max-w-sm p-6 text-center">
          <p className="text-[15px] font-medium text-gray-700">{error}</p>
          <button type="button" onClick={() => navigate('/dashboard')} className="btn btn-primary mt-4">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!payload) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream">
        <div className="h-8 w-8 rounded-full border-2 border-gray-200 border-t-brand animate-spin" />
      </div>
    );
  }

  const { profile, alert } = payload;
  const isActive = alert.status === 'active';

  return (
    <div className="min-h-screen bg-cream pb-28">
      <div className={`${headerTone} px-6 py-5 text-white`}>
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                {isMedical ? (
                  <path d="M12 21s-6.7-4.35-9.3-8.1C.86 10.2 1.4 6.6 4.2 5.1c2.1-1.1 4.5-.4 5.8 1.4L12 8.5l2-2c1.3-1.8 3.7-2.5 5.8-1.4 2.8 1.5 3.34 5.1 1.5 7.8C18.7 16.65 12 21 12 21Z" />
                ) : (
                  <path d="M12 2 4 5v6c0 5.25 3.4 9.74 8 11 4.6-1.26 8-5.75 8-11V5l-8-3Z" />
                )}
              </svg>
            </span>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider opacity-85">{headerLabel}</div>
              <div className="text-lg font-extrabold">{t.person_needs_help || 'This person needs help'}</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-sm font-bold tabular-nums">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {isActive ? elapsed : '\u2014'}
          </div>
        </div>
      </div>

      {!isActive && (
        <div className="bg-gray-800 px-6 py-2 text-center text-[13px] font-medium text-white">
          This alert has been cancelled.
        </div>
      )}
      {offline && (
        <div className="bg-amber-100 px-6 py-2 text-center text-[13px] font-medium text-amber-800">
          You&apos;re offline — showing the last saved details.
        </div>
      )}

      <main className="mx-auto max-w-2xl space-y-5 px-6 py-6">
        <SectionCard>
          <div className="mb-1 flex items-center gap-2 text-[12px] font-bold uppercase tracking-wide text-brand">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4 3.5-7 8-7s8 3 8 7" strokeLinecap="round" />
            </svg>
            {t.immediate_assistance_heading || 'This person needs immediate assistance'}
          </div>
          <div className="mt-2">
            <InfoRow label={t.blood_group || 'Blood Group'} value={profile.bloodGroup || (t.none_reported || 'None reported')} />
            <InfoRow label={t.medical_conditions || 'Medical Conditions'} value={conditionsDisplay} />
            <InfoRow label={t.allergies || 'Allergies'} value={profile.allergies || 'NA'} />
            <InfoRow label={t.medications || 'Medications'} value={profile.medications || 'NA'} />
          </div>
        </SectionCard>

        {isMedical && alert.firstAid && (
          <SectionCard>
            <div className="mb-3 flex items-center gap-2 text-[12px] font-bold uppercase tracking-wide text-brand">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
              </svg>
              {alert.firstAid.label}
            </div>
            <ol className="space-y-2">
              {alert.firstAid.steps.map((step, i) => (
                <li key={i} className="flex gap-2.5 text-[14px] leading-relaxed text-gray-700">
                  <span className="font-bold text-brand">{i + 1}.</span>
                  {step}
                </li>
              ))}
            </ol>
            {alert.firstAid.warnings?.length > 0 && (
              <div className="mt-4 space-y-1.5 rounded-lg bg-amber-50 px-4 py-3">
                {alert.firstAid.warnings.map((w, i) => (
                  <div key={i} className="flex gap-2 text-[13px] text-amber-800">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mt-0.5 shrink-0">
                      <path d="M12 9v4M12 17h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {w}
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        )}

        {(alert.nearestHospital || alert.nearestPolice) && (
          <SectionCard>
            <div className="mb-3 flex items-center gap-2 text-[12px] font-bold uppercase tracking-wide text-gray-500">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 21s-7-5.686-7-11a7 7 0 1 1 14 0c0 5.314-7 11-7 11Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              {isMedical ? t.nearest_hospital || 'Nearest Hospital' : t.nearest_police || 'Nearest Police Station'}
            </div>
            {(() => {
              const facility = isMedical ? alert.nearestHospital : alert.nearestPolice;
              const callNumber = facility.direct_phone || (isMedical ? '108' : '100');
              return (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[15px] font-bold text-gray-900">{facility.name}</div>
                    <div className="text-[13px] text-gray-500">
                      {facility.address} {facility.distanceKm != null && `\u00b7 ${facility.distanceKm} km away`}
                    </div>
                  </div>
                  <a href={`tel:${callNumber}`} className="btn btn-outline shrink-0 !py-2 !px-3.5 text-[13px]">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.9 21 3 13.1 3 3c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.5.6 3.6.1.4 0 .8-.2 1L6.6 10.8Z" />
                    </svg>
                    Call {callNumber}
                  </a>
                </div>
              );
            })()}
          </SectionCard>
        )}

        <SectionCard>
          <div className="mb-3 flex items-center gap-2 text-[12px] font-bold uppercase tracking-wide text-gray-500">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" strokeLinecap="round" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" strokeLinecap="round" />
            </svg>
            {t.emergency_contact_info || 'Emergency Contact Information'}
          </div>
          <div className="space-y-3">
            {alert.contacts.length === 0 && (
              <p className="text-[14px] text-gray-400">No emergency contacts saved.</p>
            )}
            {alert.contacts.map((c) => (
              <div key={c.id} className="flex items-center justify-between">
                <div>
                  <div className="text-[15px] font-bold text-gray-900">{c.name}</div>
                  <div className="text-[13px] text-gray-500">
                    {c.phone} {c.relationship && `\u00b7 ${c.relationship}`}
                  </div>
                </div>
                <a href={`tel:${c.phone}`} className="btn btn-outline shrink-0 !py-2 !px-3.5 text-[13px]">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.9 21 3 13.1 3 3c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.5.6 3.6.1.4 0 .8-.2 1L6.6 10.8Z" />
                  </svg>
                  {t.call || 'Call'}
                </a>
              </div>
            ))}
          </div>
        </SectionCard>

        {payload.alert.type === 'safety' && alert.sirenActive && (
          <button
            type="button"
            onClick={() => setSirenMuted((m) => !m)}
            className="btn btn-outline w-full"
          >
            {sirenMuted ? 'Unmute Siren' : 'Mute Siren'}
          </button>
        )}

        {error && (
          <p className="rounded-lg bg-brand-light px-4 py-2 text-center text-[13px] font-medium text-brand">
            {error}
          </p>
        )}
      </main>

      {isActive && (
        <div className="fixed bottom-0 left-0 right-0 border-t border-gray-100 bg-cream/95 px-6 py-4 backdrop-blur">
          <div className="mx-auto max-w-2xl">
            <button
              type="button"
              onClick={() => setCancelOpen(true)}
              className="btn w-full border border-gray-200 bg-white text-brand hover:bg-brand-light"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
              </svg>
              {t.cancel_alert || 'Cancel Alert'}
            </button>
          </div>
        </div>
      )}

      {!isActive && (
        <div className="fixed bottom-0 left-0 right-0 border-t border-gray-100 bg-cream/95 px-6 py-4 backdrop-blur">
          <div className="mx-auto max-w-2xl">
            <button type="button" onClick={() => navigate('/dashboard')} className="btn btn-primary w-full">
              Back to Dashboard
            </button>
          </div>
        </div>
      )}

      <div className="fixed left-6 top-6 hidden lg:block">
        <LogoMark size={36} />
      </div>

      <CancelAlertModal
        open={cancelOpen}
        busy={busy}
        t={t}
        onKeepActive={() => setCancelOpen(false)}
        onConfirmCancel={handleConfirmCancel}
      />
    </div>
  );
}
