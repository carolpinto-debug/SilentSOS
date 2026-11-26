import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';

const STEPS = [
  {
    n: '01',
    title: 'Tap SOS',
    body: 'One tap on the emergency button. No menus to find, no apps to open.',
    icon: (
      <path d="M12 9v4M12 17h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" strokeLinecap="round" strokeLinejoin="round" />
    ),
  },
  {
    n: '02',
    title: 'Confirm',
    body: 'Quick Yes/No prompt prevents accidental triggers. Auto-dismisses in seconds.',
    icon: <path d="M12 2 4 5v6c0 5.25 3.4 9.74 8 11 4.6-1.26 8-5.75 8-11V5l-8-3Z" />,
  },
  {
    n: '03',
    title: 'Choose Type',
    body: 'Tap MEDICAL or SAFETY — two large, high-contrast buttons designed for stress.',
    icon: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z" />,
  },
  {
    n: '04',
    title: 'Help Arrives',
    body: 'Contacts are notified, nearest hospital/police is located, your info is displayed.',
    icon: (
      <path d="M12 2a6 6 0 0 0-6 6c0 4-2 6-2 6h16s-2-2-2-6a6 6 0 0 0-6-6Z M9.5 21a2.5 2.5 0 0 0 5 0" />
    ),
  },
];

const FEATURES = [
  {
    title: 'Tap, Don\u2019t Talk',
    body: 'A single tap triggers the entire emergency response \u2014 no speaking, no typing required.',
    icon: <path d="M13 2 3 14h8l-1 8 10-12h-8l1-8Z" />,
  },
  {
    title: 'Offline-First',
    body: 'Hospital & police directories work without internet. Critical when networks fail.',
    icon: <path d="M12 2 4 5v6c0 5.25 3.4 9.74 8 11 4.6-1.26 8-5.75 8-11V5l-8-3Z" />,
  },
  {
    title: 'Live Location Sharing',
    body: 'Continuous GPS tracking shares your live position with emergency contacts.',
    icon: <path d="M12 21s-7-5.686-7-11a7 7 0 1 1 14 0c0 5.314-7 11-7 11Z M12 13a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />,
  },
  {
    title: 'Bystander Mode',
    body: 'Your medical profile and first-aid steps display outward for helpers to read.',
    icon: <path d="M12 21s-6.7-4.35-9.3-8.1C.86 10.2 1.4 6.6 4.2 5.1c2.1-1.1 4.5-.4 5.8 1.4L12 8.5l2-2c1.3-1.8 3.7-2.5 5.8-1.4 2.8 1.5 3.34 5.1 1.5 7.8C18.7 16.65 12 21 12 21Z" />,
  },
  {
    title: 'Auto-Contact',
    body: 'Automatically calls hospitals, police, and your emergency contacts.',
    icon: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z" />,
  },
  {
    title: '7 Languages',
    body: 'Bystander messages in English, Hindi, Kannada, Tulu, Malayalam, Tamil, and Telugu.',
    icon: <path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" />,
  },
];

function IconBadge({ children, tone = 'brand' }) {
  const toneClasses = tone === 'safety' ? 'bg-safety-light text-safety' : 'bg-brand-light text-brand';
  return (
    <span className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${toneClasses}`}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        {children}
      </svg>
    </span>
  );
}

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-cream">
      <header className="border-b border-gray-100">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Logo />
          <div className="flex items-center gap-3">
            {!user && (
              <Link to="/sign-in" className="px-3 py-2 text-[15px] font-medium text-gray-700 hover:text-gray-900">
                Sign in
              </Link>
            )}
            <Link to={user ? '/dashboard' : '/sign-in'} className="btn btn-primary">
              Dashboard
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden px-6 pb-20 pt-16 text-center">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-brand/5 blur-3xl" />
        <div className="relative mx-auto max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-light px-4 py-1.5 text-[13px] font-semibold text-brand">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 9v4M12 17h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            When silence is your only option
          </span>

          <h1 className="mt-6 text-[44px] font-extrabold leading-[1.1] tracking-tight text-gray-900 sm:text-[56px]">
            Tap instead of talk,
            <br />
            <span className="text-brand">in an emergency.</span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-[17px] leading-relaxed text-gray-500">
            SilentSOS lets you get help when you can&apos;t speak or type. One tap triggers a full
            emergency response — contacts, hospitals, police — without a single word.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to={user ? '/dashboard' : '/sign-up'} className="btn btn-primary px-6 py-3.5">
              Set Up Your SOS
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <a href="#how-it-works" className="btn btn-outline px-6 py-3.5">
              See How It Works
            </a>
          </div>

          <div className="mx-auto mt-14 grid max-w-2xl grid-cols-2 gap-6 sm:grid-cols-4">
            {[
              ['< 2s', 'Trigger to Alert'],
              ['7', 'Languages'],
              ['12+', 'First-Aid Guides'],
              ['0', 'Words Needed'],
            ].map(([n, label]) => (
              <div key={label}>
                <div className="text-3xl font-extrabold text-brand">{n}</div>
                <div className="mt-1 text-[13px] text-gray-500">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Four taps to safety */}
      <section id="how-it-works" className="border-t border-gray-100 bg-white px-6 py-20">
        <div className="mx-auto max-w-6xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900">Four taps to safety</h2>
          <p className="mt-2 text-gray-500">Designed for moments when your voice isn&apos;t available.</p>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <div key={s.n} className="card p-6 text-left">
                <div className="text-[12px] font-bold tracking-wide text-brand">STEP {s.n}</div>
                <div className="mt-3">
                  <IconBadge>{s.icon}</IconBadge>
                </div>
                <h3 className="mt-4 text-[17px] font-bold text-gray-900">{s.title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-gray-500">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Built for critical moments */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-6xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900">Built for critical moments</h2>
          <p className="mt-2 text-gray-500">Every feature designed to work when everything else fails.</p>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="card p-6 text-left">
                <IconBadge>{f.icon}</IconBadge>
                <h3 className="mt-4 text-[17px] font-bold text-gray-900">{f.title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-gray-500">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Your phone speaks when you can't */}
      <section className="border-t border-gray-100 bg-white px-6 py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-light px-4 py-1.5 text-[13px] font-semibold text-brand">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              Bystander Mode
            </span>
            <h2 className="mt-5 text-[32px] font-extrabold leading-tight tracking-tight text-gray-900">
              Your phone speaks
              <br />
              <span className="text-brand">when you can&apos;t.</span>
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-gray-500">
              When help arrives, your phone automatically switches to Bystander Mode — displaying
              your medical profile, conditions, allergies, and step-by-step first-aid guidance
              outward for helpers to read.
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-gray-500">
              Available in 7 languages so anyone nearby can understand and assist — whether they
              speak English, Hindi, Kannada, Tulu, Malayalam, Tamil, or Telugu.
            </p>
          </div>

          <div className="card overflow-hidden">
            <div className="bg-brand px-6 py-5 text-white">
              <div className="text-[12px] font-bold tracking-wide opacity-90">MEDICAL EMERGENCY</div>
              <div className="text-2xl font-extrabold">HELP NEEDED</div>
            </div>
            <div className="space-y-3 p-6">
              {[
                ['Blood', 'O+'],
                ['Conditions', 'Diabetes'],
                ['Allergies', 'Penicillin'],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between text-[15px]">
                  <span className="text-gray-500">{k}</span>
                  <span className="font-bold text-gray-900">{v}</span>
                </div>
              ))}
              <div className="pt-2">
                <div className="text-[12px] font-bold tracking-wide text-brand">FIRST AID</div>
                <p className="mt-1 text-[14px] leading-relaxed text-gray-600">
                  Check blood sugar immediately. If conscious, give glucose tablets. If
                  unconscious, place in recovery position.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-24 text-center">
        <div className="mx-auto max-w-xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand text-white">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2a6 6 0 0 0-6 6c0 4-2 6-2 6h16s-2-2-2-6a6 6 0 0 0-6-6Z" />
              <path d="M9.5 21a2.5 2.5 0 0 0 5 0" />
            </svg>
          </div>
          <h2 className="mt-6 text-[32px] font-extrabold tracking-tight text-gray-900">
            Be ready before you need it.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-gray-500">
            Set up your medical profile and emergency contacts now — so when the moment comes,
            help is just a tap away.
          </p>
          <Link to={user ? '/dashboard' : '/sign-up'} className="btn btn-primary mt-7 px-6 py-3.5">
            Set Up SilentSOS
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>
      </section>

      <footer className="border-t border-gray-100 px-6 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <Logo size={28} />
          <p className="text-[13px] text-gray-400">Built with care for those who need help in silence.</p>
        </div>
      </footer>
    </div>
  );
}
