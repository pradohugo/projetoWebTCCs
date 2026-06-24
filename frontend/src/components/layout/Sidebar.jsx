import { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { UIContext } from '../../contexts/UIContext';
import styles from './Sidebar.module.css';

const NAV_ITEMS = [
  {
    section: 'Principal',
    items: [
      { to: '/',            icon: '🏠', label: 'Dashboard' },
      { to: '/tccs',        icon: '📋', label: 'TCCs' },
    ],
  },
  {
    section: 'Acadêmico',
    items: [
      { to: '/alunos',        icon: '🎓', label: 'Alunos' },
      { to: '/professores',   icon: '👨‍🏫', label: 'Professores' },
      { to: '/cursos',        icon: '📚', label: 'Cursos' },
    ],
  },
  {
    section: 'Estrutura',
    items: [
      { to: '/departamentos', icon: '🏛️', label: 'Departamentos' },
      { to: '/unidades',      icon: '🏫', label: 'Unidades Acadêmicas' },
    ],
  },
];

export default function Sidebar() {
  const { sidebarCollapsed, mobileSidebarOpen, toggleSidebar, closeMobileSidebar } =
    useContext(UIContext);

  const sidebarClass = [
    styles.sidebar,
    sidebarCollapsed   ? styles.collapsed   : '',
    mobileSidebarOpen  ? styles.mobileOpen  : '',
  ].filter(Boolean).join(' ');

  return (
    <>
      {/* Overlay mobile */}
      {mobileSidebarOpen && (
        <div className={styles.overlay} onClick={closeMobileSidebar} />
      )}

      <aside className={sidebarClass} aria-label="Navegação principal">
        {/* Logo */}
        <NavLink to="/" className={styles.logo} onClick={closeMobileSidebar}>
          <div className={styles.logoIcon}>📝</div>
          <div className={styles.logoText}>
            <span className={styles.logoTitle}>TCC Manager</span>
            <span className={styles.logoSub}>Sistema Acadêmico</span>
          </div>
        </NavLink>

        {/* Navegação */}
        <nav className={styles.nav}>
          {NAV_ITEMS.map(({ section, items }) => (
            <div key={section} className={styles.navSection}>
              <div className={styles.navSectionLabel}>{section}</div>
              {items.map(({ to, icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) =>
                    [styles.navItem, isActive ? styles.active : ''].filter(Boolean).join(' ')
                  }
                  onClick={closeMobileSidebar}
                >
                  <span className={styles.navIcon}>{icon}</span>
                  <span className={styles.navLabel}>{label}</span>
                  <span className={styles.tooltip}>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* Botão de colapso */}
        <div className={styles.sidebarFooter}>
          <button className={styles.collapseBtn} onClick={toggleSidebar} aria-label="Recolher sidebar">
            <span className={styles.navIcon}>{sidebarCollapsed ? '▶' : '◀'}</span>
            <span className={styles.collapseBtnLabel}>Recolher menu</span>
          </button>
        </div>
      </aside>
    </>
  );
}
