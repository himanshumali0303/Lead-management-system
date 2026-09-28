export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  busy = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div style={styles.overlay} onClick={busy ? undefined : onCancel}>
      <div style={styles.dialog} onClick={(e) => e.stopPropagation()}>
        <h3 style={styles.title}>{title}</h3>
        {message && <p style={styles.message}>{message}</p>}

        <div style={styles.actions}>
          <button onClick={onCancel} disabled={busy} style={styles.cancelBtn}>
            {cancelLabel}
          </button>
          <button onClick={onConfirm} disabled={busy} style={styles.confirmBtn}>
            {busy ? 'Deleting...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  dialog: {
    width: 'min(380px, calc(100vw - 32px))',
    padding: '24px',
    backgroundColor: '#ffffff',
    borderRadius: '14px',
    boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
    boxSizing: 'border-box',
  },
  title: {
    margin: '0 0 8px',
    fontSize: '18px',
    color: '#0f172a',
  },
  message: {
    margin: '0 0 20px',
    fontSize: '14px',
    color: '#475569',
    lineHeight: 1.5,
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px',
  },
  cancelBtn: {
    padding: '9px 16px',
    minHeight: '44px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    color: '#475569',
    fontSize: '13px',
    cursor: 'pointer',
  },
  confirmBtn: {
    padding: '9px 18px',
    minHeight: '44px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#dc2626',
    color: '#ffffff',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
  },
};