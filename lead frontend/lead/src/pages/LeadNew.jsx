import { useNavigate } from 'react-router-dom';

import { createLead } from '../api/leads';
import LeadForm from '../components/LeadForm';

export default function LeadNew() {
  const navigate = useNavigate();

  const handleCreate = async (values) => {
    const lead = await createLead(values);
    navigate(`/leads/${lead.id}`);
  };

  return (
    <div>
      <div style={styles.header}>
        <button onClick={() => navigate(-1)} style={styles.backBtn}>
          ← Back
        </button>
        <h1 style={styles.heading}>Add Lead</h1>
      </div>

      <div style={styles.wrap}>
        <LeadForm onSubmit={handleCreate} submitLabel="Create Lead" />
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
};