import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import AppHeader from '../components/AppHeader';
import { conditionLabel } from '../utils/conditions';

function StatusBadge({ status }) {
  const styles = {
    active: 'bg-brand-light text-brand',
    cancelled: 'bg-gray-100 text-gray-500',
    resolved: 'bg-green-50 text-green-700',
  };
  return (
    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${styles[status] || styles.cancelled}`}>
      {status}
    </span>
  );
}

export default function AlertHistory() {
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const { data } = await client.get('/alerts', {
          params: { q: query || undefined, type: typeFilter || undefined },
        });
        if (!cancelled) setAlerts(data.alerts);
      } catch {
        /* keep last known list on error */
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    const debounce = setTimeout(load, 250);
    return () => {
      cancelled = true;
      clearTimeout(debounce);
    };
  }, [query, typeFilter]);

  return (
    <div className="min-h-screen bg-cream">
      <AppHeader backTo="/dashboard" title="Alert History" />

      <main className="mx-auto max-w-3xl space-y-5 px-6 py-8">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <input
              className="input !pl-9"
              placeholder="Search by condition, type, or date&hellip;"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4.35-4.35" strokeLinecap="round" />
            </svg>
          </div>
          <select className="input sm:w-44" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="">All types</option>
            <option value="medical">Medical</option>
            <option value="safety">Safety</option>
          </select>
        </div>

        {loading && alerts.length === 0 ? (
          <div className="flex justify-center py-16">
            <div className="h-7 w-7 rounded-full border-2 border-gray-200 border-t-brand animate-spin" />
          </div>
        ) : alerts.length === 0 ? (
          <div className="card p-10 text-center text-[14px] text-gray-400">
            No alerts match your search.
          </div>
        ) : (
          <div className="space-y-2.5">
            {alerts.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => navigate(`/alert/${a.id}`)}
                className="card flex w-full items-center justify-between p-4 text-left transition-colors hover:border-gray-200"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-full ${
                      a.type === 'medical' ? 'bg-brand-light text-brand' : 'bg-safety-light text-safety'
                    }`}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      {a.type === 'medical' ? (
                        <path d="M12 21s-6.7-4.35-9.3-8.1C.86 10.2 1.4 6.6 4.2 5.1c2.1-1.1 4.5-.4 5.8 1.4L12 8.5l2-2c1.3-1.8 3.7-2.5 5.8-1.4 2.8 1.5 3.34 5.1 1.5 7.8C18.7 16.65 12 21 12 21Z" />
                      ) : (
                        <path d="M12 2 4 5v6c0 5.25 3.4 9.74 8 11 4.6-1.26 8-5.75 8-11V5l-8-3Z" />
                      )}
                    </svg>
                  </span>
                  <div>
                    <div className="text-[14px] font-bold text-gray-900">
                      {a.type === 'medical' ? conditionLabel(a.primaryCondition) || 'Medical Emergency' : 'Safety Emergency'}
                    </div>
                    <div className="text-[12px] text-gray-500">{a.createdAt} UTC</div>
                  </div>
                </div>
                <StatusBadge status={a.status} />
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
