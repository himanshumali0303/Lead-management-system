export default function Pagination({ page, totalPages, count, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div style={styles.bar}>
      <span style={styles.info}>
        {count} leads · page {page} of {totalPages}
      </span>

      <div style={styles.buttons}>
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          style={page <= 1 ? { ...styles.btn, ...styles.disabledBtn } : styles.btn}
        >
          Prev
        </button>

        {pages.map((p) => (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            style={p === page ? { ...styles.btn, ...styles.activeBtn } : styles.btn}
          >
            {p}
          </button>
        ))}

        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          style={page >= totalPages ? { ...styles.btn, ...styles.disabledBtn } : styles.btn}
        >
          Next
        </button>
      </div>
    </div>
  );
}

const styles = {
  bar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
    marginTop: '16px',
  },
  info: {
    fontSize: '13px',
    color: '#94a3b8',
  },
  buttons: {
    display: 'flex',
    gap: '6px',
    flexWrap: 'wrap',
  },
  btn: {
    padding: '6px 12px',
    fontSize: '13px',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    color: '#0f172a',
    cursor: 'pointer',
  },
  activeBtn: {
    backgroundColor: '#0f172a',
    color: '#ffffff',
    borderColor: '#0f172a',
  },
  disabledBtn: {
    opacity: 0.4,
    cursor: 'not-allowed',
  },
};