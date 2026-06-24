import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  GraduationCap, LayoutDashboard, FileText, Users, UserSquare2,
  Building2, Menu, Sun, Moon, MonitorSmartphone, SlidersHorizontal,
  Type, MousePointer2, RotateCcw,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'

const NAV_ITEMS = [
  { to: '/', label: 'Painel', icon: LayoutDashboard, end: true },
  { to: '/tccs', label: 'TCCs', icon: FileText },
  { to: '/alunos', label: 'Alunos', icon: Users },
  { to: '/professores', label: 'Professores', icon: UserSquare2 },
  { to: '/estrutura', label: 'Estrutura Acadêmica', icon: Building2 },
]

export function AppShell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()

  useEffect(() => { setSidebarOpen(false) }, [location.pathname])

  return (
    <div className="app-root">
      <div className="shell">
        {sidebarOpen && <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="main">
          <Topbar onMenuClick={() => setSidebarOpen((v) => !v)} />
          <div className="page animate-in">{children}</div>
        </div>
      </div>
    </div>
  )
}

function Sidebar({ open, onClose }) {
  return (
    <aside className={`sidebar glass ${open ? 'open' : ''}`} aria-label="Navegação principal">
      <div className="sidebar__brand">
        <span className="sidebar__brand-icon"><GraduationCap size={22} /></span>
        <span className="sidebar__brand-text">
          <span className="sidebar__brand-title">Gestão de TCCs</span>
          <span className="sidebar__brand-sub">UFLA · Trabalhos de Conclusão</span>
        </span>
      </div>
      <nav className="sidebar__nav">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <item.icon size={18} />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar__footer">
        <div className="sidebar__footer-text">Conectado à API em<br /><span className="mono">localhost:8000</span></div>
      </div>
    </aside>
  )
}

function Topbar({ onMenuClick }) {
  const [a11yOpen, setA11yOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function onClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setA11yOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  return (
    <header className="topbar glass glass--flat">
      <button className="icon-btn topbar__menu-btn" onClick={onMenuClick} aria-label="Abrir menu">
        <Menu size={18} />
      </button>
      <div className="topbar__actions" ref={ref} style={{ position: 'relative' }}>
        <button
          className={`icon-btn ${a11yOpen ? 'icon-btn--active' : ''}`}
          onClick={() => setA11yOpen((v) => !v)}
          aria-label="Acessibilidade e tema"
          aria-expanded={a11yOpen}
        >
          <SlidersHorizontal size={17} />
        </button>
        {a11yOpen && <AccessibilityPanel />}
      </div>
    </header>
  )
}

function AccessibilityPanel() {
  const { mode, setMode, saturation, setSaturation, fontScale, setFontScale, reducedMotion, setReducedMotion, resetPrefs } = useTheme()

  return (
    <div className="a11y-panel glass glass--strong">
      <div className="a11y-panel__title"><SlidersHorizontal size={16} /> Aparência e acessibilidade</div>

      <div className="a11y-group">
        <span className="a11y-group__label">Tema</span>
        <div className="segmented">
          <button className={mode === 'light' ? 'active' : ''} onClick={() => setMode('light')}><Sun size={14} /> Claro</button>
          <button className={mode === 'dark' ? 'active' : ''} onClick={() => setMode('dark')}><Moon size={14} /> Escuro</button>
          <button className={mode === 'system' ? 'active' : ''} onClick={() => setMode('system')}><MonitorSmartphone size={14} /> Sistema</button>
        </div>
      </div>

      <div className="a11y-group">
        <span className="a11y-group__label">Saturação das cores</span>
        <input
          type="range" min="0" max="160" step="10"
          className="a11y-slider"
          value={saturation}
          onChange={(e) => setSaturation(Number(e.target.value))}
          aria-label="Ajustar saturação das cores"
        />
        <div className="a11y-row"><span>Tons de cinza</span><span>{saturation}%</span><span>Vívido</span></div>
      </div>

      <div className="a11y-group">
        <span className="a11y-group__label"><Type size={13} style={{ verticalAlign: '-2px' }} /> Tamanho do texto</span>
        <div className="segmented">
          <button className={fontScale === 0.92 ? 'active' : ''} onClick={() => setFontScale(0.92)}>A-</button>
          <button className={fontScale === 1 ? 'active' : ''} onClick={() => setFontScale(1)}>A</button>
          <button className={fontScale === 1.12 ? 'active' : ''} onClick={() => setFontScale(1.12)}>A+</button>
          <button className={fontScale === 1.25 ? 'active' : ''} onClick={() => setFontScale(1.25)}>A++</button>
        </div>
      </div>

      <div className="a11y-group row-between">
        <span className="a11y-group__label" style={{ marginBottom: 0 }}><MousePointer2 size={13} style={{ verticalAlign: '-2px' }} /> Reduzir movimento</span>
        <button
          className={`toggle-switch ${reducedMotion ? 'on' : ''}`}
          role="switch" aria-checked={reducedMotion}
          aria-label="Reduzir animações e movimento"
          onClick={() => setReducedMotion(!reducedMotion)}
        >
          <span className="toggle-switch__dot" />
        </button>
      </div>

      <button className="btn btn--ghost btn--sm a11y-reset" onClick={resetPrefs}>
        <RotateCcw size={14} /> Restaurar padrões
      </button>
    </div>
  )
}
