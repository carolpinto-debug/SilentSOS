import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import client from '../api/client';
import AppHeader from '../components/AppHeader';
import { CONDITION_LABELS } from '../utils/conditions';

const CONDITIONS = Object.entries(CONDITION_LABELS);

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const LANGUAGES = [
  ['en', 'English'],
  ['kn', 'Kannada'],
  ['hi', 'Hindi'],
];

function Switch({ on, onChange, label, sublabel }) {
  return (
    <div className="flex items-center justify-between py-2.5">
      <div>
        <div className="text-[14px] font-semibold text-gray-900">{label}</div>
        {sublabel && <div className="text-[13px] text-gray-500">{sublabel}</div>}
      </div>
      <button
        type="button"
        onClick={() => onChange(!on)}
        className={`switch ${on ? 'switch-on' : 'switch-off'}`}
        aria-pressed={on}
      >
        <span className={`switch-knob ${on ? 'translate-x-[22px]' : 'translate-x-[3px]'}`} />
      </button>
    </div>
  );
}

export default function Settings() {
  const location = useLocation();
  const [profile, setProfile] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [maxContacts, setMaxContacts] = useState(5);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const [error, setError] = useState('');

  const [newContact, setNewContact] = useState({ name: '', phone: '', relationship: '' });
  const [contactError, setContactError] = useState('');

  // Symptom search helper - free-text -> suggested condition pills.
  const [symptomQuery, setSymptomQuery] = useState('');
  const [symptomResults, setSymptomResults] = useState([]);
  const searchTimer = useRef(null);

  useEffect(() => {
    async function load() {
      try {
        const [{ data: p }, { data: c }] = await Promise.all([
          client.get('/profile'),
          client.get('/contacts'),
        ]);
        setProfile(p.profile);
        setContacts(c.contacts);
        setMaxContacts(c.max);
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, []);

  useEffect(() => {
    if (!symptomQuery.trim()) {
      setSymptomResults([]);
      return;
    }
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(async () => {
      try {
        const { data } = await client.get('/firstaid/search', { params: { q: symptomQuery, k: 3 } });
        setSymptomResults(data.results);
      } catch {
        setSymptomResults([]);
      }
    }, 350);
    return () => clearTimeout(searchTimer.current);
  }, [symptomQuery]);

  function toggleCondition(key) {
    setProfile((p) => {
      const set = new Set(p.conditions);
      if (set.has(key)) set.delete(key);
      else set.add(key);
      return { ...p, conditions: [...set] };
    });
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setSaving(true);
    setSaveMsg('');
    setError('');
    try {
      const { data } = await client.put('/profile', profile);
      setProfile(data.profile);
      setSaveMsg('Saved!');
      setTimeout(() => setSaveMsg(''), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleAddContact(e) {
    e.preventDefault();
    setContactError('');
    if (contacts.length >= maxContacts) {
      setContactError(`You can save at most ${maxContacts} emergency contacts.`);
      return;
    }
    try {
      const { data } = await client.post('/contacts', newContact);
      setContacts((prev) => [...prev, data.contact]);
      setNewContact({ name: '', phone: '', relationship: '' });
    } catch (err) {
      setContactError(err.message);
    }
  }

  async function handleDeleteContact(id) {
    setContacts((prev) => prev.filter((c) => c.id !== id));
    try {
      await client.delete(`/contacts/${id}`);
    } catch (err) {
      setError(err.message);
    }
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream">
        <div className="h-8 w-8 rounded-full border-2 border-gray-200 border-t-brand animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <AppHeader backTo="/dashboard" title="Settings" />

      <main className="mx-auto max-w-3xl space-y-6 px-6 py-8">
        {location.state?.welcome && (
          <div className="rounded-xl bg-brand-light px-4 py-3 text-[14px] font-medium text-brand">
            Welcome to SilentSOS! Fill in your medical profile and add a few emergency contacts to
            get started.
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="card p-6">
          <div className="mb-5 flex items-center gap-2 text-[13px] font-bold uppercase tracking-wide text-gray-500">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4 3.5-7 8-7s8 3 8 7" strokeLinecap="round" />
            </svg>
            Medical Profile
          </div>

          <div className="space-y-5">
            <div>
              <label className="label" htmlFor="fullName">Name</label>
              <input
                id="fullName"
                className="input"
                value={profile.fullName}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
              />
            </div>

            <div>
              <label className="label" htmlFor="bloodGroup">Blood group</label>
              <select
                id="bloodGroup"
                className="input"
                value={profile.bloodGroup}
                onChange={(e) => setProfile({ ...profile, bloodGroup: e.target.value })}
              >
                <option value="">Select&hellip;</option>
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="label !mb-0">Medical conditions</label>
              </div>

              {/* Additive helper: free-text symptom search that suggests which
                  pill(s) to select, powered by the backend's TF-IDF matcher.
                  Doesn't change the pill-selection UI itself. */}
              <div className="relative mt-2 mb-3">
                <input
                  type="text"
                  className="input !pl-9"
                  placeholder="Not sure what to call it? Describe it &mdash; e.g. &ldquo;clutching chest, sweating&rdquo;"
                  value={symptomQuery}
                  onChange={(e) => setSymptomQuery(e.target.value)}
                />
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m21 21-4.35-4.35" strokeLinecap="round" />
                </svg>
                {symptomResults.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    <span className="self-center text-[12px] text-gray-400">Suggested:</span>
                    {symptomResults.map((r) => (
                      <button
                        key={r.conditionKey}
                        type="button"
                        onClick={() => {
                          toggleCondition(r.conditionKey);
                          setSymptomQuery('');
                          setSymptomResults([]);
                        }}
                        className="pill border-brand/30 bg-brand-light text-brand"
                      >
                        + {r.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {CONDITIONS.map(([key, label]) => {
                  const active = profile.conditions.includes(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleCondition(key)}
                      className={`pill ${active ? 'pill-active' : ''}`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="label" htmlFor="allergies">Allergies</label>
              <input
                id="allergies"
                className="input"
                placeholder="NA"
                value={profile.allergies}
                onChange={(e) => setProfile({ ...profile, allergies: e.target.value })}
              />
            </div>

            <div>
              <label className="label" htmlFor="medications">Medications</label>
              <input
                id="medications"
                className="input"
                placeholder="NA"
                value={profile.medications}
                onChange={(e) => setProfile({ ...profile, medications: e.target.value })}
              />
            </div>

            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="w-40">
                <label className="label" htmlFor="language">Language</label>
                <select
                  id="language"
                  className="input"
                  value={profile.language}
                  onChange={(e) => setProfile({ ...profile, language: e.target.value })}
                >
                  {LANGUAGES.map(([code, label]) => (
                    <option key={code} value={code}>{label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="rounded-xl border border-gray-100 bg-gray-50/60 px-4">
              <Switch
                on={profile.sirenEnabled}
                onChange={(v) => setProfile({ ...profile, sirenEnabled: v })}
                label="Siren"
                sublabel="Play a loud siren sound during Safety alerts"
              />
              <div className="border-t border-gray-100" />
              <Switch
                on={profile.notifyHospital}
                onChange={(v) => setProfile({ ...profile, notifyHospital: v })}
                label="Notify nearest hospital"
                sublabel="Automatically alert the nearest hospital during Medical alerts"
              />
              <div className="border-t border-gray-100" />
              <Switch
                on={profile.notifyPolice}
                onChange={(v) => setProfile({ ...profile, notifyPolice: v })}
                label="Notify nearest police station"
                sublabel="Automatically alert the nearest police station during Safety alerts"
              />
            </div>

            {error && <p className="text-[13px] font-medium text-brand">{error}</p>}

            <button type="submit" className="btn btn-primary w-full" disabled={saving}>
              {saving ? 'Saving\u2026' : saveMsg || 'Save profile'}
            </button>
          </div>
        </form>

        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-wide text-gray-500">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" strokeLinecap="round" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" strokeLinecap="round" />
              </svg>
              Emergency Contacts
            </div>
            <span className="text-[12px] font-semibold text-gray-400">
              {contacts.length}/{maxContacts}
            </span>
          </div>

          <div className="space-y-2">
            {contacts.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3">
                <div>
                  <div className="text-[14px] font-bold text-gray-900">{c.name}</div>
                  <div className="text-[13px] text-gray-500">
                    {c.phone} {c.relationship && `\u00b7 ${c.relationship}`}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteContact(c.id)}
                  aria-label={`Remove ${c.name}`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-brand hover:bg-brand-light"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            ))}
          </div>

          {contacts.length < maxContacts ? (
            <form onSubmit={handleAddContact} className="mt-4 space-y-2.5">
              <input
                className="input"
                placeholder="Name"
                required
                value={newContact.name}
                onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
              />
              <input
                className="input"
                placeholder="Phone number"
                required
                value={newContact.phone}
                onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
              />
              <input
                className="input"
                placeholder="Relationship (optional)"
                value={newContact.relationship}
                onChange={(e) => setNewContact({ ...newContact, relationship: e.target.value })}
              />
              {contactError && <p className="text-[13px] font-medium text-brand">{contactError}</p>}
              <button type="submit" className="btn btn-outline w-full">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                </svg>
                Add contact
              </button>
            </form>
          ) : (
            <p className="mt-4 text-center text-[13px] text-gray-400">
              Maximum of {maxContacts} emergency contacts reached.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
