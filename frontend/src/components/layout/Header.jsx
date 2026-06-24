import { useContext } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { UIContext } from '../../contexts/UIContext';
import styles from './Header.module.css';

const ROUTE_LABELS = {
  '/':              'Dashboard',
  '/tccs':          'TCCs',
  '/alunos':        'Alunos',
  '/professores':   'Professores',
  '/cursos':        'Cursos',
  '/departamentos': 'Departamentos',
  '/unidades':      'Unidades Acadêmicas',
};

export default function Header() {
  const { sidebarCollapsed, toggleMobileSidebar } = useContext(UIContext);
  const location = useLocation();

  // Resolve a rota atual (considera sub-rotas como /tccs/5)
  const basePath = '/' + location.pathname.split('/')[1];
  const pageLabel = ROUTE_LABELS[basePath] ?? 'Página';

  const headerClass = [
    styles.header,
    sidebarCollapsed ? styles.collapsed : '',
  ].filter(Boolean).join(' ');

  return (
    <header className={headerClass}>
      {/* Botão hamburguer — apenas mobile */}
      <button
        className={styles.menuBtn}
        onClick={toggleMobileSidebar}
        aria-label="Abrir menu"
      >
        <Menu size={20} strokeWidth={2} />
      </button>

      {/* Breadcrumb */}
      <div className={styles.breadcrumb}>
        <span className={styles.breadcrumbHome}>Sistema TCC</span>
        <span className={styles.breadcrumbSep}>›</span>
        <span className={styles.breadcrumbCurrent}>{pageLabel}</span>
      </div>

      {/* Ações do header */}
      <div className={styles.actions}>
        <div className={styles.systemBadge}>
          <span className={styles.dot} />
          API Conectada
        </div>
        <div className={styles.avatar} title="Coordenador">CO</div>
      </div>
    </header>
  );
}
