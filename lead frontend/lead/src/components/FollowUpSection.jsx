import { useEffect, useState } from 'react';

import {
  createFollowUp,
  deleteFollowUp,
  fetchFollowUps,
  updateFollowUp,
} from '../api/leads';
import { FOLLOWUP_COLORS, FOLLOWUP_STATUSES } from '../utils/constants';

export default function FollowUpSection({ leadId, role }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [date, setDate] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    let cancelled = false;

    fetchFollowUps(leadId)
      .then((res) => {
        if (!cancelled) setItems(res);
      })
      .catch((err) => {
        if (!cancelled) setError(err?.message || 'Failed to load follow-ups.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [leadId]);

  const canDelete = role !== 'employee';

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const body = { follow_up_date: date, note };
      const created = await createFollowUp(leadId, body);
      setItems((prev) => [...prev, created]);
      setDate('');
      setNote('');
    } catch (err) {
      setError(err?.message || 'Failed to add follow-up.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (item) => {
    const next =
      item.status === 'Pending'
        ? 'Completed'
        : item.status === 'Completed'
          ? 'Cancelled'
          : 'Pending';

    try {
      const updated = await updateFollowUp(leadId, item.id, { status: next });
      setItems((prev) => prev.map((x) => (x.id === item.id ? updated : x)));
    } catch (err) {
      setError(err?.message || 'Failed to update follow-up.');
    }
  };

  const handleDelete = async (item) => {
    try {
      await deleteFollowUp(leadId, item.id);
      setItems((prev) => prev.filter((x) => x.id !== item.id));
    } catch (err) {
      setError(err?.message || 'Failed to delete follow-up.');
    }
  };

  return (
    <div style={styles.block}>
      <h2 style={styles.blockTitle}>Follow-ups</h2>

      <form onSubmit={handleAdd} style={styles.form}>
        <input
          type="datetime-local"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
          style={styles.input}
        />
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Follow-up note"
          style={styles.input}
        />
        <button type="submit" disabled={saving} style={styles.addBtn}>
          {saving ? 'Saving...' : 'Add'}
        </button>
      </form>

      {error && <div style={styles.error}>{error}</div>}

      {loading ? (
        <div style={styles.muted}>Loading follow-ups...</div>
      ) : items.length === 0 ? (
        <div style={styles.muted}>No follow-ups yet.</div>
      ) : (
        <ul style={styles.list}>
          {items.map((item) => {
            const meta = FOLLOWUP_COLORS[item.status] || {
              bg: '#f1f5f9',
              color: '#64748b',
            };

            return (
              <li key={item.id} style={styles.item}>
                <div style={styles.itemHead}>
                  <span style={styles.itemDate}>
                    {new Date(item.follow_up_date).toLocaleString()}
                  </span>
                  <span
                    style={{
                      ...styles.badge,
                      backgroundColor: meta.bg,
                      color: meta.color,
                    }}
                  >
                    {item.status}
                  </span>
                </div>
                {item.note && <p style={styles.itemNote}>{item.note}</p>}
                <div style={styles.itemFoot}>
                  <span style={styles.muted}>
                    {item.created_by?.username || '—'}
                  </span>
                  <div style={styles.actions}>
                    <button
                      onClick={() => handleToggleStatus(item)}
                      style={styles.linkBtn}
                    >
                      Mark {nextStatusLabel(item.status)}
                    </button>
                    {canDelete && (
                      <button
                        onClick={() => handleDelete(item)}
                        style={styles.dangerBtn}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function nextStatusLabel(status) {
  if (status === 'Pending') return 'Completed';
  if (status === 'Completed') return 'Cancelled';
  return 'Pending';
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
  form: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginBottom: '16px',
  },
  input: {
    flex: '1 1 200px',
    padding: '9px 12px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
  },
  addBtn: {
    padding: '9px 16px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#0f172a',
    color: '#ffffff',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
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
    border: '1px solid #f1f5f9',
    borderRadius: '10px',
    padding: '12px 14px',
    marginBottom: '10px',
  },
  itemHead: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '12px',
  },
  itemDate: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#0f172a',
  },
  badge: {
    padding: '3px 10px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 600,
    whiteSpace: 'nowrap',
  },
  itemNote: {
    margin: '8px 0',
    fontSize: '13px',
    color: '#475569',
  },
  itemFoot: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '8px',
    marginTop: '8px',
  },
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '10px',
  },
  linkBtn: {
    padding: 0,
    border: 'none',
    backgroundColor: 'transparent',
    color: '#2563eb',
    fontSize: '13px',
    cursor: 'pointer',
  },
  dangerBtn: {
    padding: 0,
    border: 'none',
    backgroundColor: 'transparent',
    color: '#dc2626',
    fontSize: '13px',
    cursor: 'pointer',
  },
  muted: {
    fontSize: '13px',
    color: '#94a3b8',
  },
};