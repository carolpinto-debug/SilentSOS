export default function CancelAlertModal({ open, onKeepActive, onConfirmCancel, busy, t }) {
  if (!open) return null;

  const title = t?.cancel_alert_title || 'Cancel the alert?';
  const body =
    t?.cancel_alert_body ||
    'This will stop notifying emergency contacts. Only do this if the situation is resolved.';
  const keepLabel = t?.keep_alert_active || 'Keep alert active';
  const cancelLabel = t?.yes_cancel_alert || 'Yes, cancel alert';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4">
      <div className="card w-full max-w-[440px] p-7">
        <h2 className="text-lg font-bold text-gray-900">{title}</h2>
        <p className="mt-2 text-[15px] text-gray-500">{body}</p>

        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onKeepActive} className="btn btn-outline" disabled={busy}>
            {keepLabel}
          </button>
          <button type="button" onClick={onConfirmCancel} className="btn btn-primary" disabled={busy}>
            {busy ? '…' : cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
