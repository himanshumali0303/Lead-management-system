import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { fetchLead, updateLead } from '../api/leads';
import LeadForm from '../components/LeadForm';

export default function LeadEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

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

  const handleUpdate = async (values) => {
    await updateLead(id, values);
    navigate(`/leads/${id}`);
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

  return (
    <div>
      <div style={styles.header}>
        <button onClick={() => navigate(-1)} style={styles.backBtn}>
          ← Back
        </button>
        <h1 style={styles.heading}>Edit Lead</h1>
      </div>

      <div style={styles.wrap}>
        <LeadForm initialValues={lead} onSubmit={handleUpdate} submitLabel="Save Changes" />
      </div>
    </div>
  );
}

const styles = {
  header: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '14px',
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
  heading: {
    margin: 0,
    fontSize: '22px',
    color: '#0f172a',
  },
  wrap: {
    maxWidth: '640px',
    margin: 0,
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
};