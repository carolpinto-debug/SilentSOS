import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import AppHeader from '../components/AppHeader';
import ConfirmModal from '../components/ConfirmModal';
import EmergencyTypeModal from '../components/EmergencyTypeModal';
import { getCurrentPosition } from '../utils/geolocation';
import { cacheAlertPayload } from '../utils/offlineCache';

export default function Dashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [contactsCount, setContactsCount] = useState(0);
  const [checkingActive, setCheckingActive] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [typeOpen, setTypeOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      try {
        const [{ data: activeData }, { data: profileData }, { data: contactsData }] = await Promise.all([
          client.get('/alerts/active'),
          client.get('/profile'),
          client.get('/contacts'),
        ]);
        if (cancelled) return;
        if (activeData.alert && activeData.alert.status === 'active') {
          navigate(`/alert/${activeData.alert.id}`, { replace: true });
          return;
        }
        setProfile(profileData.profile);
        setContactsCount(contactsData.contacts.length);
      } catch {
        /* non-fatal - dashboard still renders with defaults */
      } finally {
        if (!cancelled) setCheckingActive(false);
      }
    }
    bootstrap();
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  async function handleSelectType(type) {
    setBusy(true);
    setError('');
    try {
      const { lat, lng } = await getCurrentPosition();
      const { data } = await client.post('/alerts', { type, lat, lng });
      cacheAlertPayload(data.alert.id, data);
      navigate(`/alert/${data.alert.id}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
      setTypeOpen(false);
    }
  }

  if (checkingActive) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream">
        <div className="h-8 w-8 rounded-full border-2 border-gray-200 border-t-brand animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <AppHeader />

      <main className="mx-auto flex max-w-3xl flex-col items-center px-6 py-20 text-center">
        <div className="relative flex h-[220px] w-[220px] items-center justify-center">
          <span className="absolute inset-0 rounded-full bg-brand/10" />
          <span className="absolute inset-6 animate-pulse-ring rounded-full bg-brand/20" />
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="relative flex h-[164px] w-[164px] flex-col items-center justify-center gap-1 rounded-full bg-brand text-white shadow-lg transition-transform hover:scale-[1.03] active:scale-95"
          >
            <svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2a6 6 0 0 0-6 6c0 4-2 6-2 6h16s-2-2-2-6a6 6 0 0 0-6-6Z" />
              <path d="M9.5 21a2.5 2.5 0 0 0 5 0" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
            <span className="text-xl font-extrabold tracking-wide">SOS</span>
          </button>
        </div>

        <p className="mt-8 max-w-sm text-[15px] leading-relaxed text-gray-500">
          Tap the button above to trigger an emergency alert. You&apos;ll be asked to confirm
          before anything is sent.
        </p>

        {error && (
          <p className="mt-4 rounded-lg bg-brand-light px-4 py-2 text-[13px] font-medium text-brand">
            {error}
          </p>
        )}

        <div className="mt-8 grid w-full max-w-sm grid-cols-2 gap-3">
          <div className="rounded-xl border border-brand/20 bg-brand-light/40 px-4 py-3 text-left">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-brand/80">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 21s-6.7-4.35-9.3-8.1C.86 10.2 1.4 6.6 4.2 5.1c2.1-1.1 4.5-.4 5.8 1.4L12 8.5l2-2c1.3-1.8 3.7-2.5 5.8-1.4 2.8 1.5 3.34 5.1 1.5 7.8C18.7 16.65 12 21 12 21Z" />
              </svg>
              Blood
            </div>
            <div className="mt-0.5 text-lg font-bold text-gray-900">
              {profile?.bloodGroup || 'Not set'}
            </div>
          </div>
          <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-left">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" strokeLinecap="round" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" strokeLinecap="round" />
              </svg>
              Contacts
            </div>
            <div className="mt-0.5 text-lg font-bold text-gray-900">{contactsCount} set</div>
          </div>
        </div>

        <button type="button" onClick={() => navigate('/readiness')} className="btn btn-primary mt-6">
          Emergency plans & safe arrival →
        </button>
        <button
          type="button"
          onClick={() => navigate('/history')}
          className="mt-10 text-[13px] font-semibold text-gray-400 hover:text-gray-600"
        >
          View past alerts →
        </button>
      </main>

      <ConfirmModal
        open={confirmOpen}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          setTypeOpen(true);
        }}
      />
      <EmergencyTypeModal
        open={typeOpen}
        busy={busy}
        onClose={() => !busy && setTypeOpen(false)}
        onSelect={handleSelectType}
      />
    </div>
  );
}
