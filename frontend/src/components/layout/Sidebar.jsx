import { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  GraduationCap,
  Users,
  BookOpen,
  Building2,
  University,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { UIContext } from '../../contexts/UIContext';
import styles from './Sidebar.module.css';

const NAV_ITEMS = [
  {
    section: 'Principal',
    items: [
      { to: '/dashboard',  icon: LayoutDashboard, label: 'Dashboard' },
      { to: '/tccs',       icon: FileText,        label: 'TCCs' },
    ],
  },
  {
    section: 'Acadêmico',
    items: [
      { to: '/alunos',      icon: GraduationCap, label: 'Alunos' },
      { to: '/professores', icon: Users,          label: 'Professores' },
      { to: '/cursos',      icon: BookOpen,       label: 'Cursos' },
    ],
  },
  {
    section: 'Estrutura',
    items: [
      { to: '/departamentos', icon: Building2,  label: 'Departamentos' },
      { to: '/unidades',      icon: University, label: 'Unidades Acadêmicas' },
    ],
  },
];

export default function Sidebar() {
  const { sidebarCollapsed, mobileSidebarOpen, toggleSidebar, closeMobileSidebar } =
    useContext(UIContext);

  const sidebarClass = [
    styles.sidebar,
    sidebarCollapsed   ? styles.collapsed  : '',
    mobileSidebarOpen  ? styles.mobileOpen : '',
  ].filter(Boolean).join(' ');

  return (
    <>
      {/* Overlay mobile */}
      {mobileSidebarOpen && (
        <div className={styles.overlay} onClick={closeMobileSidebar} />
      )}

      <aside className={sidebarClass} aria-label="Navegação principal">
        {/* Logo */}
        <NavLink to="/dashboard" className={styles.logo} onClick={closeMobileSidebar}>
          <div className={styles.logoIcon}>
            <FileText size={20} strokeWidth={2} />
          </div>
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
              {items.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    [styles.navItem, isActive ? styles.active : ''].filter(Boolean).join(' ')
                  }
                  onClick={closeMobileSidebar}
                >
                  <span className={styles.navIcon}>
                    <Icon size={18} strokeWidth={1.75} />
                  </span>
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
            <span className={styles.navIcon}>
              {sidebarCollapsed
                ? <ChevronRight size={16} strokeWidth={2} />
                : <ChevronLeft  size={16} strokeWidth={2} />
              }
            </span>
            <span className={styles.collapseBtnLabel}>Recolher menu</span>
          </button>
        </div>
      </aside>
    </>
  );
}
