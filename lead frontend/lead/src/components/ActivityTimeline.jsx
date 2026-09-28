import { useEffect, useState } from 'react';

import { fetchActivities } from '../api/leads';

export default function ActivityTimeline({ leadId }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    fetchActivities(leadId)
      .then((res) => {
        if (!cancelled) setItems(res);
      })
      .catch((err) => {
        if (!cancelled) setError(err?.message || 'Failed to load activities.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [leadId]);

  return (
    <div style={styles.block}>
      <h2 style={styles.blockTitle}>Activity History</h2>

      {error && <div style={styles.error}>{error}</div>}

      {loading ? (
        <div style={styles.muted}>Loading activities...</div>
      ) : items.length === 0 ? (
        <div style={styles.muted}>No activity yet.</div>
      ) : (
        <ul style={styles.list}>
          {items.map((item) => (
            <li key={item.id} style={styles.item}>
              <div style={styles.dot} />
              <div style={styles.content}>
                <div style={styles.action}>{item.action}</div>
                {item.description && (
                  <div style={styles.description}>{item.description}</div>
                )}
                <div style={styles.meta}>
                  {item.created_by?.username || '—'} ·{' '}
                  {new Date(item.created_at).toLocaleString()}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const styles = {
  block: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '20px',
    marginBottom: '20px',
  },
  blockTitle: {
    margin: '0 0 14px',
    fontSize: '16px',
    color: '#0f172a',
  },
  error: {
    padding: '8px 12px',
    backgroundColor: '#fef2f2',
    color: '#dc2626',
    borderRadius: '8px',
    fontSize: '13px',
    marginBottom: '12px',
  },
  list: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
  },
  item: {
    display: 'flex',
    gap: '12px',
    paddingBottom: '14px',
    marginBottom: '14px',
    borderBottom: '1px solid #f1f5f9',
  },
  dot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    backgroundColor: '#2563eb',
    flexShrink: 0,
    marginTop: '5px',
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
  action: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#0f172a',
  },
  description: {
    fontSize: '13px',
    color: '#475569',
    margin: '2px 0',
  },
  meta: {
    fontSize: '12px',
    color: '#94a3b8',
  },
  muted: {
    fontSize: '13px',
    color: '#94a3b8',
  },
};