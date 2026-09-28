import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { assignLead, deleteLead, fetchLead, updateLeadStatus } from '../api/leads';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import FollowUpSection from '../components/FollowUpSection';
import ActivityTimeline from '../components/ActivityTimeline';
import ConfirmDialog from '../components/ConfirmDialog';
import { STATUSES } from '../utils/constants';

function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatBudget(value) {
  if (value === null || value === undefined || value === '') return '—';
  return `₹${Number(value).toLocaleString('en-IN')}`;
}

export default function LeadDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isManager, role } = useAuth();

  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [assignId, setAssignId] = useState('');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError('');

    fetchLead(id)
      .then((res) => {
        if (!cancelled) setLead(res);
      })
      .catch((err) => {
        if (!cancelled) setError(err?.message || 'Failed to load lead.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleStatusChange = async (status) => {
    setSaving(true);
    setError('');

    try {
      const updated = await updateLeadStatus(lead.id, status);
      setLead((prev) => ({ ...prev, ...updated }));
    } catch (err) {
      setError(err?.message || 'Failed to update status.');
    } finally {
      setSaving(false);
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const updated = await assignLead(lead.id, assignId);
      setLead((prev) => ({ ...prev, ...updated }));
      setAssignId('');
    } catch (err) {
      setError(err?.message || 'Failed to assign lead.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    setError('');

    try {
      await deleteLead(lead.id);
      navigate('/leads');
    } catch (err) {
      setError(err?.message || 'Failed to delete lead.');
      setSaving(false);
    } finally {
      setShowDeleteDialog(false);
    }
  };

  if (loading) {
    return <div style={styles.center}>Loading lead...</div>;
  }

  if (error) {
    return <div style={styles.error}>{error}</div>;
  }

  if (!lead) {
    return <div style={styles.center}>Lead not found.</div>;
  }

  const info = (label, value) => (
    <div style={styles.infoItem}>
      <div style={styles.infoLabel}>{label}</div>
      <div style={styles.infoValue}>{value || '—'}</div>
    </div>
  );

  return (
    <div>
      <div style={styles.header}>
        <button onClick={() => navigate(-1)} style={styles.backBtn}>
          ← Back
        </button>

        <div style={styles.headerText}>
          <h1 style={styles.heading}>{lead.name}</h1>
          {lead.company_name && <div style={styles.muted}>{lead.company_name}</div>}
        </div>

        <div style={styles.statusWrap}>
          <StatusBadge status={lead.status} />
          <select
            value={lead.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            disabled={saving}
            style={styles.select}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div style={styles.actions}>
          <button
            onClick={() => navigate(`/leads/${lead.id}/edit`)}
            disabled={saving}
            style={styles.editBtn}
          >
            Edit
          </button>
          {isManager && (
            <button
              onClick={() => setShowDeleteDialog(true)}
              disabled={saving}
              style={styles.deleteBtn}
            >
              Delete
            </button>
          )}
        </div>
      </div>

      <div style={styles.grid}>
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Contact</h2>
          {info('Email', lead.email)}
          {info('Phone', lead.phone)}
          {info('Company', lead.company_name)}
          <div style={styles.infoItem}>
            <div style={styles.infoLabel}>Website</div>
            <div style={styles.infoValue}>
              {lead.website ? (
                <a
                  href={lead.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={styles.link}
                >
                  {lead.website}
                </a>
              ) : (
                '—'
              )}
            </div>
          </div>
        </div>

        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Details</h2>
          {info('Service Required', lead.service_required)}
          {info('Country', lead.country)}
          {info('Source', lead.source)}
          {info('Budget', formatBudget(lead.budget))}
          {info(
            'Assigned To',
            lead.assigned_to?.username || 'Unassigned'
          )}
        </div>

        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Notes</h2>
          <p style={styles.notes}>{lead.notes || 'No notes yet.'}</p>
        </div>

        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Timestamps</h2>
          {info('Created', formatDate(lead.created_at))}
          {info('Last Updated', formatDate(lead.updated_at))}
        </div>
      </div>

      {isManager && (
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Assign Lead</h2>
          <form onSubmit={handleAssign} style={styles.assignForm}>
            <input
              type="number"
              value={assignId}
              onChange={(e) => setAssignId(e.target.value)}
              placeholder="Employee user ID"
              required
              min="1"
              style={styles.assignInput}
            />
            <button type="submit" disabled={saving} style={styles.assignBtn}>
              {saving ? 'Saving...' : 'Assign'}
            </button>
          </form>
          <div style={styles.muted}>
            Current: {lead.assigned_to?.username || 'Unassigned'}
          </div>
        </div>
      )}

      <FollowUpSection leadId={lead.id} role={role} />
      <ActivityTimeline leadId={lead.id} />

      <ConfirmDialog
        open={showDeleteDialog}
        title="Delete Lead"
        message={`Are you sure you want to delete "${lead.name}"? This cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        busy={saving}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteDialog(false)}
      />
    </div>
  );
}

const styles = {
  header: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '16px',
    marginBottom: '20px',
  },
  backBtn: {
    padding: '8px 14px',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    backgroundColor: '#ffffff',
    color: '#475569',
    fontSize: '13px',
    cursor: 'pointer',
  },
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '10px',
  },
  editBtn: {
    padding: '8px 18px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
  },
  deleteBtn: {
    padding: '8px 18px',
    borderRadius: '8px',
    border: '1px solid #fecaca',
    backgroundColor: '#ffffff',
    color: '#dc2626',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
  },
  headerText: {
    flex: 1,
    minWidth: '200px',
  },
  heading: {
    margin: 0,
    fontSize: '22px',
    color: '#0f172a',
  },
  statusWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  select: {
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '13px',
    backgroundColor: '#ffffff',
    outline: 'none',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))',
    gap: '16px',
    marginBottom: '20px',
  },
  card: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '20px',
  },
  cardTitle: {
    margin: '0 0 12px',
    fontSize: '15px',
    color: '#0f172a',
  },
  infoItem: {
    padding: '6px 0',
    borderBottom: '1px solid #f8fafc',
  },
  infoLabel: {
    fontSize: '11px',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    color: '#94a3b8',
    marginBottom: '2px',
  },
  infoValue: {
    fontSize: '14px',
    color: '#0f172a',
    overflowWrap: 'break-word',
  },
  notes: {
    margin: 0,
    fontSize: '14px',
    color: '#475569',
    lineHeight: 1.5,
  },
  link: {
    color: '#2563eb',
    textDecoration: 'none',
    fontSize: '13px',
    overflowWrap: 'break-word',
  },
  assignForm: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginBottom: '8px',
  },
  assignInput: {
    flex: '1 1 160px',
    padding: '9px 12px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    outline: 'none',
  },
  assignBtn: {
    padding: '9px 16px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#0f172a',
    color: '#ffffff',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
  },
  smallLink: {
    display: 'inline-block',
    marginTop: '6px',
    fontSize: '12px',
    color: '#94a3b8',
    textDecoration: 'none',
  },
  center: {
    padding: '60px 0',
    textAlign: 'center',
    color: '#64748b',
    fontSize: '14px',
  },
  error: {
    padding: '10px 14px',
    backgroundColor: '#fef2f2',
    color: '#dc2626',
    borderRadius: '8px',
    fontSize: '13px',
  },
  muted: {
    fontSize: '13px',
    color: '#94a3b8',
  },
};