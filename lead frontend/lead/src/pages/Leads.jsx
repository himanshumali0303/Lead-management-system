import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { fetchLeads } from '../api/leads';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';
import { useIsMobile } from '../hooks/useMediaQuery';
import { SOURCES, STATUSES } from '../utils/constants';

const PAGE_SIZE = 10;

function formatDate(value) {
  if (!value) return '—';

  const d = new Date(value);

  if (Number.isNaN(d.getTime())) return '—';

  return d.toLocaleDateString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatBudget(value) {
  if (value === null || value === undefined || value === '') return '—';
  return `₹${Number(value).toLocaleString('en-IN')}`;
}

function Th({ children }) {
  return <th style={styles.th}>{children}</th>;
}

export default function Leads() {
  const { username } = useAuth();
  const isMobile = useIsMobile();

  const searchField = isMobile ? styles.mobileInput : styles.searchInput;
  const selectField = isMobile ? styles.mobileInput : styles.select;

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState('');
  const [source, setSource] = useState('');
  const [country, setCountry] = useState('');
  const [service, setService] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [myLeads, setMyLeads] = useState(false);
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [createdFrom, setCreatedFrom] = useState('');
  const [createdTo, setCreatedTo] = useState('');
  const [showMore, setShowMore] = useState(false);
  const [page, setPage] = useState(1);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Debounce: search me typing chhodo, 400ms baad search lagti hai
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchInput), 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const changeStatus = (value) => {
    setStatus(value);
    setPage(1);
  };

  const changeSource = (value) => {
    setSource(value);
    setPage(1);
  };

  const resetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatus('');
    setSource('');
    setCountry('');
    setService('');
    setAssignedTo('');
    setMyLeads(false);
    setBudgetMin('');
    setBudgetMax('');
    setCreatedFrom('');
    setCreatedTo('');
    setPage(1);
  };

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError('');

    fetchLeads({
      page,
      page_size: PAGE_SIZE,
      search: debouncedSearch,
      status,
      source,
      country,
      service,
      assigned_to: myLeads ? username : assignedTo,
      budget_min: budgetMin,
      budget_max: budgetMax,
      created_from: createdFrom,
      created_to: createdTo,
    })
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err) => {
        if (!cancelled) setError(err?.message || 'Something went wrong');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    page,
    debouncedSearch,
    status,
    source,
    country,
    service,
    assignedTo,
    myLeads,
    budgetMin,
    budgetMax,
    createdFrom,
    createdTo,
    username,
  ]);

  const totalPages = data?.total_pages || 1;
  const hasActiveFilters = Boolean(
    searchInput ||
      status ||
      source ||
      country ||
      service ||
      assignedTo ||
      myLeads ||
      budgetMin ||
      budgetMax ||
      createdFrom ||
      createdTo
  );
  const leads = data?.results || [];

  return (
    <div>
      <div style={styles.header}>
        <h1 style={styles.heading}>Leads</h1>
        {data && <span style={styles.countBadge}>{data.count} total</span>}

        <div style={styles.headerActions}>
          <Link to="/leads/new" style={styles.addBtn}>
            + Add Lead
          </Link>
        </div>
      </div>

      <div style={styles.filterBar}>
        <input
          type="text"
          placeholder="Search name, email, phone, company..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          style={searchField}
        />

        <select
          value={status}
          onChange={(e) => changeStatus(e.target.value)}
          style={selectField}
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={source}
          onChange={(e) => changeSource(e.target.value)}
          style={selectField}
        >
          <option value="">All Sources</option>
          {SOURCES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => setShowMore((v) => !v)}
          style={{ ...styles.resetBtn, ...(showMore ? styles.btnActive : {}) }}
        >
          {showMore ? 'Hide Filters' : 'More Filters'}
        </button>

        {hasActiveFilters && (
          <button onClick={resetFilters} style={styles.resetBtn}>
            Reset
          </button>
        )}
      </div>

      {showMore && (
        <div style={styles.filterBar}>
          <input
            type="text"
            placeholder="Country"
            value={country}
            onChange={(e) => {
              setCountry(e.target.value);
              setPage(1);
            }}
            style={searchField}
          />
          <input
            type="text"
            placeholder="Service required"
            value={service}
            onChange={(e) => {
              setService(e.target.value);
              setPage(1);
            }}
            style={searchField}
          />
          <input
            type="text"
            placeholder="Assigned to (username)"
            value={assignedTo}
            onChange={(e) => {
              setAssignedTo(e.target.value);
              setPage(1);
            }}
            style={searchField}
          />
          <input
            type="number"
            placeholder="Budget min ₹"
            min="0"
            value={budgetMin}
            onChange={(e) => {
              setBudgetMin(e.target.value);
              setPage(1);
            }}
            style={selectField}
          />
          <input
            type="number"
            placeholder="Budget max ₹"
            min="0"
            value={budgetMax}
            onChange={(e) => {
              setBudgetMax(e.target.value);
              setPage(1);
            }}
            style={selectField}
          />
          <input
            type="date"
            value={createdFrom}
            onChange={(e) => {
              setCreatedFrom(e.target.value);
              setPage(1);
            }}
            style={selectField}
            title="Created from"
          />
          <input
            type="date"
            value={createdTo}
            onChange={(e) => {
              setCreatedTo(e.target.value);
              setPage(1);
            }}
            style={selectField}
            title="Created to"
          />
          <label style={styles.checkboxWrap}>
            <input
              type="checkbox"
              checked={myLeads}
              onChange={(e) => {
                setMyLeads(e.target.checked);
                setPage(1);
              }}
            />
            <span style={styles.checkboxLabel}>My Leads</span>
          </label>
        </div>
      )}

      {loading ? (
        <div style={styles.center}>Loading leads...</div>
      ) : error ? (
        <div style={styles.error}>{error}</div>
      ) : leads.length === 0 ? (
        <div style={styles.empty}>
          <p style={styles.emptyText}>No leads found.</p>
          {hasActiveFilters && (
            <button onClick={resetFilters} style={styles.resetBtn}>
              Reset filters
            </button>
          )}
        </div>
      ) : isMobile ? (
        <>
          <div style={styles.cardList}>
            {leads.map((lead) => (
              <div key={lead.id} style={styles.leadCard}>
                <div style={styles.leadCardHead}>
                  <Link to={`/leads/${lead.id}`} style={styles.nameLink}>
                    {lead.name}
                  </Link>
                  <StatusBadge status={lead.status} />
                </div>
                {lead.company_name && (
                  <div style={styles.muted}>{lead.company_name}</div>
                )}
                <div style={styles.leadRow}>
                  <span style={styles.rowLabel}>Email</span>
                  <span>{lead.email}</span>
                </div>
                <div style={styles.leadRow}>
                  <span style={styles.rowLabel}>Phone</span>
                  <span>{lead.phone || '—'}</span>
                </div>
                <div style={styles.leadRow}>
                  <span style={styles.rowLabel}>Budget</span>
                  <span>{formatBudget(lead.budget)}</span>
                </div>
                <div style={styles.leadRow}>
                  <span style={styles.rowLabel}>Source</span>
                  <span>{lead.source}</span>
                </div>
                <div style={styles.leadRow}>
                  <span style={styles.rowLabel}>Assigned</span>
                  <span>
                    {lead.assigned_to?.username || (
                      <span style={styles.unassigned}>Unassigned</span>
                    )}
                  </span>
                </div>
                <div style={styles.leadRow}>
                  <span style={styles.rowLabel}>Created</span>
                  <span>{formatDate(lead.created_at)}</span>
                </div>
              </div>
            ))}
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            count={data.count}
            onPageChange={setPage}
          />
        </>
      ) : (
        <>
          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <Th>Name</Th>
                  <Th>Contact</Th>
                  <Th>Budget</Th>
                  <Th>Source</Th>
                  <Th>Status</Th>
                  <Th>Assigned To</Th>
                  <Th>Created</Th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id} style={styles.row}>
                    <td>
                      <div>
                        <Link to={`/leads/${lead.id}`} style={styles.nameLink}>
                          {lead.name}
                        </Link>
                      </div>
                      <div style={styles.muted}>{lead.company_name || '—'}</div>
                    </td>
                    <td>
                      <div>{lead.email}</div>
                      <div style={styles.muted}>{lead.phone || '—'}</div>
                    </td>
                    <td>{formatBudget(lead.budget)}</td>
                    <td style={styles.muted}>{lead.source}</td>
                    <td>
                      <StatusBadge status={lead.status} />
                    </td>
                    <td>
                      {lead.assigned_to?.username || (
                        <span style={styles.unassigned}>Unassigned</span>
                      )}
                    </td>
                    <td style={styles.muted}>{formatDate(lead.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            count={data.count}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}

const styles = {
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '20px',
  },
  headerActions: {
    marginLeft: 'auto',
  },
  addBtn: {
    display: 'inline-block',
    padding: '9px 16px',
    borderRadius: '8px',
    textDecoration: 'none',
    backgroundColor: '#0f172a',
    color: '#ffffff',
    fontSize: '13px',
    fontWeight: 500,
  },
  heading: {
    margin: 0,
    fontSize: '24px',
    color: '#0f172a',
  },
  countBadge: {
    padding: '3px 10px',
    borderRadius: '20px',
    backgroundColor: '#f1f5f9',
    color: '#475569',
    fontSize: '12px',
    fontWeight: 600,
  },
  filterBar: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '10px',
    alignItems: 'center',
    padding: '14px',
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    marginBottom: '16px',
  },
  searchInput: {
    flex: '1 1 220px',
    padding: '9px 12px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    outline: 'none',
  },
  mobileInput: {
    flex: '1 1 100%',
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    outline: 'none',
    backgroundColor: '#ffffff',
    fontFamily: 'inherit',
  },
  select: {
    padding: '9px 12px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    backgroundColor: '#ffffff',
    outline: 'none',
  },
  resetBtn: {
    padding: '9px 14px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    color: '#475569',
    fontSize: '13px',
    cursor: 'pointer',
  },
  btnActive: {
    backgroundColor: '#eff6ff',
    borderColor: '#bfdbfe',
    color: '#2563eb',
  },
  checkboxWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    cursor: 'pointer',
  },
  checkboxLabel: {
    fontSize: '13px',
    color: '#475569',
  },
  tableWrap: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '13px',
  },
  th: {
    textAlign: 'left',
    padding: '12px 16px',
    fontSize: '11px',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    color: '#94a3b8',
    borderBottom: '1px solid #e2e8f0',
    whiteSpace: 'nowrap',
  },
  row: {
    borderBottom: '1px solid #f1f5f9',
  },
  nameLink: {
    fontWeight: 600,
    color: '#2563eb',
    textDecoration: 'none',
  },
  muted: {
    fontSize: '12px',
    color: '#94a3b8',
  },
  unassigned: {
    fontSize: '12px',
    color: '#94a3b8',
    fontStyle: 'italic',
  },
  cardList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  leadCard: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '14px 16px',
  },
  leadCardHead: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '4px',
  },
  leadRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '5px 0',
    fontSize: '13px',
    color: '#0f172a',
  },
  rowLabel: {
    flexShrink: 0,
    fontSize: '12px',
    color: '#94a3b8',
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
  empty: {
    padding: '60px 0',
    textAlign: 'center',
  },
  emptyText: {
    margin: '0 0 14px',
    fontSize: '14px',
    color: '#94a3b8',
  },
};