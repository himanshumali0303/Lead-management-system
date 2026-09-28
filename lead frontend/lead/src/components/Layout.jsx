import { useEffect, useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import { useDevice } from '../hooks/useMediaQuery';

import { ROLE_BADGE, ROLE_LABELS } from '../utils/constants';

export default function Layout() {
  const { username, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { isMobile, isSmallMobile, isTablet, isDesktop } = useDevice();

  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const roleMeta = ROLE_BADGE[role] || ROLE_BADGE.employee;
  const isManager = role === 'manager' || role === 'admin';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const navLinks = (isMobileNav = false) => (
    <>
      <NavLink
        to="/"
        end
        style={({ isActive }) => navLinkStyle(isActive, isMobileNav)}
      >
        Dashboard
      </NavLink>

      <NavLink
        to="/leads"
        style={({ isActive }) => navLinkStyle(isActive, isMobileNav)}
      >
        Leads
      </NavLink>

      {isManager && (
        <NavLink
          to="/performance"
          style={({ isActive }) => navLinkStyle(isActive, isMobileNav)}
        >
          Manager Center
        </NavLink>
      )}
    </>
  );

  const roleBadge = () => (
    <span
      style={{
        ...styles.badge,
        backgroundColor: roleMeta.bg,
        color: roleMeta.color,
      }}
    >
      {ROLE_LABELS[role] || role}
    </span>
  );

  if (isMobile) {
    return (
      <div style={styles.mobileShell}>
        <header
          style={{
            ...styles.mobileTopbar,
            paddingTop: 'calc(12px + env(safe-area-inset-top))',
          }}
        >
          <button
            onClick={() => setMenuOpen(true)}
            style={styles.hamburger}
            aria-label="Open menu"
          >
            ☰
          </button>
          <span style={styles.brandText}>Leads Management</span>
          {roleBadge()}
        </header>

        {menuOpen && (
          <>
            <div style={styles.backdrop} onClick={() => setMenuOpen(false)} />
            <aside
              style={{
                ...styles.drawer,
                paddingTop: 'calc(16px + env(safe-area-inset-top))',
              }}
            >
              <div style={styles.drawerHead}>
                <span style={styles.drawerUser}>
                  {username}
                  {' · '}
                  {ROLE_LABELS[role] || role}
                </span>
                <button
                  onClick={() => setMenuOpen(false)}
                  style={styles.closeBtn}
                  aria-label="Close menu"
                >
                  ✕
                </button>
              </div>
              <nav style={styles.nav}>{navLinks(true)}</nav>
              <button onClick={handleLogout} style={styles.logout}>
                Logout
              </button>
            </aside>
          </>
        )}

        <main
          style={{
            ...styles.mobileContent,
            padding: isSmallMobile ? '12px' : '16px',
            paddingBottom: 'calc(16px + env(safe-area-inset-bottom))',
          }}
        >
          <Outlet />
        </main>
      </div>
    );
  }

  return (
    <div style={styles.shell}>
      <aside style={{ ...styles.sidebar, width: isTablet ? '186px' : '220px' }}>
        <div style={styles.brand}>
          <div style={styles.brandDot} />
          <span style={styles.brandText}>Leads Management</span>
        </div>

        <nav style={styles.nav}>{navLinks(false)}</nav>

        <button onClick={handleLogout} style={styles.logout}>
          Logout
        </button>
      </aside>

      <div style={styles.main}>
        <header
          style={{ ...styles.topbar, padding: isTablet ? '12px 20px' : '14px 28px' }}
        >
          <div style={styles.topbarTitle}>Leads Management</div>
          <div style={styles.topbarRight}>
            {roleBadge()}
            <span style={styles.username}>{username}</span>
          </div>
        </header>

        <main
          style={{
            ...styles.content,
            padding: isTablet
              ? '22px'
              : isDesktop
                ? '28px'
                : styles.content.padding,
          }}
        >
          <div style={styles.contentInner}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

function navLinkStyle(isActive, isMobileNav = false) {
  return {
    display: 'block',
    padding: isMobileNav ? '12px 14px' : '10px 14px',
    borderRadius: '8px',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: 500,
    marginBottom: '4px',
    color: isActive ? '#2563eb' : '#64748b',
    backgroundColor: isActive ? '#eff6ff' : 'transparent',
  };
}

const styles = {
  shell: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  sidebar: {
    width: '220px',
    flexShrink: 0,
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#ffffff',
    borderRight: '1px solid #e2e8f0',
    padding: '16px',
    position: 'sticky',
    top: 0,
    height: '100vh',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '8px 8px 20px',
  },
  brandDot: {
    width: '10px',
    height: '10px',
    backgroundColor: '#2563eb',
    borderRadius: '50%',
  },
  brandText: {
    fontWeight: 600,
    fontSize: '16px',
    color: '#0f172a',
    flex: 1,
  },
  nav: {
    flex: 1,
  },
  logout: {
    padding: '10px 14px',
    backgroundColor: 'transparent',
    color: '#dc2626',
    border: '1px solid #fecaca',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: 500,
  },
  main: {
    flex: 1,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
  },
  contentInner: {
    width: '100%',
    maxWidth: '1600px',
    margin: '0 auto',
  },
  topbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '14px 28px',
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
  },
  topbarTitle: {
    fontSize: '14px',
    fontWeight: 500,
    color: '#475569',
  },
  topbarRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  badge: {
    padding: '3px 10px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 600,
  },
  username: {
    fontSize: '14px',
    fontWeight: 500,
    color: '#0f172a',
  },
  content: {
    flex: 1,
    padding: '28px',
  },
  mobileShell: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  mobileTopbar: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '12px 16px',
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
    position: 'sticky',
    top: 0,
    zIndex: 300,
  },
  hamburger: {
    padding: '10px 12px',
    fontSize: '18px',
    lineHeight: 1,
    minHeight: '44px',
    minWidth: '44px',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    backgroundColor: '#ffffff',
    color: '#0f172a',
    cursor: 'pointer',
  },
  closeBtn: {
    padding: '8px 10px',
    fontSize: '16px',
    lineHeight: 1,
    minHeight: '44px',
    minWidth: '44px',
    border: 'none',
    backgroundColor: 'transparent',
    color: '#64748b',
    cursor: 'pointer',
  },
  backdrop: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    zIndex: 400,
  },
  drawer: {
    position: 'fixed',
    top: 0,
    left: 0,
    bottom: 0,
    width: '260px',
    maxWidth: '80vw',
    backgroundColor: '#ffffff',
    borderRight: '1px solid #e2e8f0',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    zIndex: 500,
  },
  drawerHead: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: '14px',
    marginBottom: '8px',
    borderBottom: '1px solid #f1f5f9',
  },
  drawerUser: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#0f172a',
  },
  mobileContent: {
    flex: 1,
    padding: '16px',
  },
};