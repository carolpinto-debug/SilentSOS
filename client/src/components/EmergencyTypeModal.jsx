export default function EmergencyTypeModal({ open, onClose, onSelect, busy }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4">
      <div className="card relative w-full max-w-[460px] p-7 text-center">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
          </svg>
        </button>

        <h2 className="text-xl font-bold text-gray-900">What type of emergency?</h2>
        <p className="mt-1.5 text-[15px] text-gray-500">Choose the type of help you need.</p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => onSelect('medical')}
            className="flex flex-col items-center rounded-xl border-2 border-brand/25 px-4 py-6 text-center transition-colors hover:border-brand/60 disabled:opacity-50"
          >
            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-light text-brand">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 21s-6.7-4.35-9.3-8.1C.86 10.2 1.4 6.6 4.2 5.1c2.1-1.1 4.5-.4 5.8 1.4L12 8.5l2-2c1.3-1.8 3.7-2.5 5.8-1.4 2.8 1.5 3.34 5.1 1.5 7.8C18.7 16.65 12 21 12 21Z" />
              </svg>
            </span>
            <span className="text-[15px] font-extrabold tracking-wide text-brand">MEDICAL</span>
            <span className="mt-1 text-[13px] leading-snug text-gray-500">
              Hospital, first-aid, contacts
            </span>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => onSelect('safety')}
            className="flex flex-col items-center rounded-xl border-2 border-safety/30 bg-safety-light/40 px-4 py-6 text-center transition-colors hover:border-safety/60 disabled:opacity-50"
          >
            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-safety-light text-safety">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2 4 5v6c0 5.25 3.4 9.74 8 11 4.6-1.26 8-5.75 8-11V5l-8-3Z" />
              </svg>
            </span>
            <span className="text-[15px] font-extrabold tracking-wide text-safety">SAFETY</span>
            <span className="mt-1 text-[13px] leading-snug text-gray-500">
              Police, contacts, siren
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
