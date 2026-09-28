import { useState } from 'react';

import { SOURCES, STATUSES } from '../utils/constants';

const EMPTY = {
  name: '',
  company_name: '',
  email: '',
  phone: '',
  country: '',
  website: '',
  service_required: '',
  budget: '',
  status: 'New',
  source: 'Other',
  notes: '',
};

export default function LeadForm({ initialValues, onSubmit, submitLabel }) {
  const [values, setValues] = useState(() => ({ ...EMPTY, ...initialValues }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const setField = (key) => (e) => {
    let value = e.target.value;

    if (key === 'budget' && value !== '' && Number(value) < 0) {
      value = '0';
    }

    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = { ...values };

    if (payload.budget === '') payload.budget = null;

    try {
      await onSubmit(payload);
    } catch (err) {
      if (err?.status === 409 && err?.data?.existing_lead) {
        const dup = err.data.existing_lead;
        const field = err.data.duplicate_field;

        setError(
          `Duplicate detected (by ${field}): "${dup.name}" already exists with ${
            field === 'email' ? dup.email : dup.phone
          }.`
        );
      } else {
        setError(err?.message || 'Failed to save lead.');
      }

      setSaving(false);
    }
  };

  const textProps = { style: styles.input };

  return (
    <form onSubmit={handleSubmit}>
      <div style={styles.card}>
        <h2 style={styles.cardTitle}>Basic Info</h2>

        <div style={styles.field}>
          <label style={styles.label}>Name *</label>
          <input
            {...textProps}
            value={values.name}
            onChange={setField('name')}
            required
            minLength={2}
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Email *</label>
          <input
            {...textProps}
            type="email"
            value={values.email}
            onChange={setField('email')}
            required
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Phone</label>
          <input
            {...textProps}
            value={values.phone}
            onChange={setField('phone')}
            placeholder="+91... / optional"
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Company Name</label>
          <input
            {...textProps}
            value={values.company_name}
            onChange={setField('company_name')}
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Service Required *</label>
          <input
            {...textProps}
            value={values.service_required}
            onChange={setField('service_required')}
            required
          />
        </div>
      </div>

      <div style={styles.card}>
        <h2 style={styles.cardTitle}>Details</h2>

        <div style={styles.field}>
          <label style={styles.label}>Country</label>
          <input
            {...textProps}
            value={values.country}
            onChange={setField('country')}
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Website</label>
          <input
            {...textProps}
            type="url"
            value={values.website}
            onChange={setField('website')}
            placeholder="https://..."
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Budget (₹)</label>
          <input
            {...textProps}
            type="number"
            min="0"
            step="any"
            value={values.budget}
            onChange={setField('budget')}
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Status</label>
          <select
            style={styles.input}
            value={values.status}
            onChange={setField('status')}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Source</label>
          <select
            style={styles.input}
            value={values.source}
            onChange={setField('source')}
          >
            {SOURCES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Notes</label>
          <textarea
            style={{ ...styles.input, minHeight: '90px', resize: 'vertical' }}
            value={values.notes}
            onChange={setField('notes')}
          />
        </div>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      <button type="submit" disabled={saving} style={styles.submit}>
        {saving ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
}

const styles = {
  card: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '20px',
    marginBottom: '16px',
  },
  cardTitle: {
    margin: '0 0 14px',
    fontSize: '15px',
    color: '#0f172a',
  },
  field: {
    marginBottom: '14px',
  },
  label: {
    display: 'block',
    marginBottom: '6px',
    fontSize: '13px',
    color: '#475569',
    fontWeight: 500,
  },
  input: {
    width: '100%',
    padding: '9px 12px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
    backgroundColor: '#ffffff',
    fontFamily: 'inherit',
  },
  error: {
    padding: '10px 14px',
    backgroundColor: '#fef2f2',
    color: '#dc2626',
    borderRadius: '8px',
    fontSize: '13px',
    marginBottom: '16px',
  },
  submit: {
    padding: '11px 22px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#0f172a',
    color: '#ffffff',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
  },
};