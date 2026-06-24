import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, Search, X, AlertTriangle, UploadCloud, FileText, Inbox } from 'lucide-react'

/* ---------------- Badge de status ---------------- */
export function StatusBadge({ tone = 'neutral', children }) {
  return <span className={`badge badge--${tone}`}>{children}</span>
}

/* ---------------- Spinner ---------------- */
export function Spinner({ size = 'md' }) {
  return <span className={`spinner ${size === 'lg' ? 'spinner--lg' : ''}`} role="status" aria-label="Carregando" />
}

export function PageLoading() {
  return (
    <div className="page-loading">
      <Spinner size="lg" />
    </div>
  )
}

/* ---------------- Skeleton de tabela ---------------- */
export function TableSkeleton({ rows = 6 }) {
  return (
    <div className="col gap-2" style={{ padding: '1.2rem' }}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton" style={{ height: '2.6rem' }} />
      ))}
    </div>
  )
}

/* ---------------- Estado vazio ---------------- */
export function EmptyState({ icon: Icon = Inbox, title, text, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon"><Icon size={26} /></div>
      <div className="empty-state__title">{title}</div>
      {text && <div className="empty-state__text">{text}</div>}
      {action}
    </div>
  )
}

/* ---------------- Campo de texto ---------------- */
export function TextField({ label, required, hint, error, ...props }) {
  return (
    <label className="field">
      {label && <span className="field__label">{label}{required && <span className="req">*</span>}</span>}
      <input className={`input ${error ? 'input--error' : ''}`} {...props} />
      {hint && !error && <span className="field__hint">{hint}</span>}
      {error && <span className="field__error">{error}</span>}
    </label>
  )
}

export function TextAreaField({ label, required, hint, error, ...props }) {
  return (
    <label className="field">
      {label && <span className="field__label">{label}{required && <span className="req">*</span>}</span>}
      <textarea className={`textarea ${error ? 'textarea--error' : ''}`} {...props} />
      {hint && !error && <span className="field__hint">{hint}</span>}
      {error && <span className="field__error">{error}</span>}
    </label>
  )
}

export function SelectField({ label, required, hint, error, options, placeholder, value, ...props }) {
  return (
    <label className="field">
      {label && <span className="field__label">{label}{required && <span className="req">*</span>}</span>}
      <span className="select-wrap">
        <select className="select" value={value ?? ''} {...props}>
          {placeholder && <option value="" disabled={required}>{placeholder}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <ChevronDown size={16} className="select-caret" />
      </span>
      {hint && !error && <span className="field__hint">{hint}</span>}
      {error && <span className="field__error">{error}</span>}
    </label>
  )
}

/* ---------------- Busca simples ---------------- */
export function SearchInput({ value, onChange, placeholder = 'Buscar...' }) {
  return (
    <div className="toolbar__search">
      <Search size={16} />
      <input
        className="input"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
    </div>
  )
}

/* ---------------- Combobox com busca (para Aluno/Professor) ---------------- */
export function Combobox({ label, required, value, onChange, options, placeholder = 'Selecione...', error, getSub }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const ref = useRef(null)

  const selected = options.find((o) => String(o.value) === String(value))

  useEffect(() => {
    function onClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  const termo = query.toLowerCase().trim()
  const filtrados = termo
    ? options.filter((o) => o.label.toLowerCase().includes(termo))
    : options

  return (
    <div className="field" ref={ref}>
      {label && <span className="field__label">{label}{required && <span className="req">*</span>}</span>}
      <div className="combobox">
        <input
          className={`input combobox__input ${error ? 'input--error' : ''}`}
          placeholder={placeholder}
          value={open ? query : (selected ? selected.label : '')}
          onChange={(e) => { setQuery(e.target.value); setOpen(true) }}
          onFocus={() => { setQuery(''); setOpen(true) }}
        />
        {selected && !open && (
          <button type="button" className="combobox__clear" aria-label="Limpar seleção"
            onClick={() => onChange('')}>
            <X size={14} />
          </button>
        )}
        {open && (
          <div className="combobox__list glass glass--strong">
            {filtrados.length === 0 && <div className="combobox__empty">Nenhum resultado encontrado</div>}
            {filtrados.slice(0, 60).map((o) => (
              <div
                key={o.value}
                className="combobox__option"
                onMouseDown={() => { onChange(o.value); setOpen(false); setQuery('') }}
              >
                <span>{o.label}</span>
                {getSub && getSub(o) && <span className="combobox__option-sub">{getSub(o)}</span>}
              </div>
            ))}
          </div>
        )}
      </div>
      {error && <span className="field__error">{error}</span>}
    </div>
  )
}

/* ---------------- Upload de arquivo ---------------- */
export function FileDropField({ label, fileName, existingUrl, onChange, hint }) {
  const inputRef = useRef(null)
  return (
    <label className="field">
      {label && <span className="field__label">{label}</span>}
      <div className="file-drop" onClick={() => inputRef.current?.click()}>
        <span className="file-drop__icon"><UploadCloud size={18} /></span>
        <span className="file-drop__text">
          <span className="file-drop__name">
            {fileName || (existingUrl ? 'Arquivo já enviado — clique para substituir' : 'Clique para escolher um arquivo (PDF)')}
          </span>
          <span className="file-drop__hint">{hint || 'PDF, DOC ou DOCX até 25MB'}</span>
        </span>
        {existingUrl && !fileName && (
          <a href={existingUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="icon-btn" aria-label="Baixar arquivo atual">
            <FileText size={16} />
          </a>
        )}
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={(e) => onChange(e.target.files?.[0] || null)}
        />
      </div>
    </label>
  )
}

/* ---------------- Modal ---------------- */
export function Modal({ open, onClose, title, description, size, children, footer }) {
  useEffect(() => {
    if (!open) return
    function onKey(e) { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [open, onClose])

  if (!open) return null
  return createPortal(
    <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className={`modal glass glass--strong ${size === 'lg' ? 'modal--lg' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal__header">
          <div>
            <h2 className="modal__title">{title}</h2>
            {description && <p className="modal__desc">{description}</p>}
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Fechar"><X size={18} /></button>
        </div>
        <div className="modal__body">{children}</div>
        {footer && <div className="modal__footer">{footer}</div>}
      </div>
    </div>,
    document.body
  )
}

/* ---------------- Diálogo de confirmação ---------------- */
export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirmar', loading }) {
  if (!open) return null
  return createPortal(
    <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal glass glass--strong" style={{ maxWidth: '24rem' }} role="alertdialog" aria-modal="true">
        <div className="modal__body" style={{ paddingTop: '1.6rem' }}>
          <div className="confirm-icon"><AlertTriangle size={20} /></div>
          <h2 className="modal__title" style={{ marginBottom: '0.4rem' }}>{title}</h2>
          <p className="text-muted text-sm">{message}</p>
        </div>
        <div className="modal__footer">
          <button className="btn btn--ghost" onClick={onClose} disabled={loading}>Cancelar</button>
          <button className="btn btn--danger" onClick={onConfirm} disabled={loading}>
            {loading ? <Spinner /> : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}

/* ---------------- Drawer (painel lateral de detalhes) ---------------- */
export function Drawer({ open, onClose, title, subtitle, children, footer }) {
  useEffect(() => {
    if (!open) return
    function onKey(e) { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return createPortal(
    <div className="drawer-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="drawer glass glass--strong" role="dialog" aria-modal="true" aria-label={title}>
        <div className="drawer__header">
          <div>
            <h2 className="modal__title">{title}</h2>
            {subtitle && <p className="modal__desc">{subtitle}</p>}
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Fechar"><X size={18} /></button>
        </div>
        <div className="drawer__body">{children}</div>
        {footer && <div className="drawer__footer">{footer}</div>}
      </div>
    </div>,
    document.body
  )
}

export function DetailField({ label, value }) {
  return (
    <div className="detail-block">
      <div className="detail-block__label">{label}</div>
      <div className="detail-block__value">{value ?? '—'}</div>
    </div>
  )
}

/* ---------------- Paginação ---------------- */
export function Pagination({ page, totalPages, onChange, totalItems, pageSize }) {
  if (totalPages <= 1) return null
  const start = (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, totalItems)

  const pages = []
  const max = 5
  let from = Math.max(1, page - 2)
  let to = Math.min(totalPages, from + max - 1)
  from = Math.max(1, to - max + 1)
  for (let i = from; i <= to; i++) pages.push(i)

  return (
    <div className="pagination">
      <span className="text-xs text-faint">Mostrando {start}–{end} de {totalItems}</span>
      <div className="pagination__pages">
        <button onClick={() => onChange(Math.max(1, page - 1))} disabled={page === 1} aria-label="Página anterior">‹</button>
        {pages.map((p) => (
          <button key={p} className={p === page ? 'active' : ''} onClick={() => onChange(p)} aria-current={p === page}>{p}</button>
        ))}
        <button onClick={() => onChange(Math.min(totalPages, page + 1))} disabled={page === totalPages} aria-label="Próxima página">›</button>
      </div>
    </div>
  )
}

/* ---------------- Tabs ---------------- */
export function Tabs({ value, onChange, items }) {
  return (
    <div className="tabs glass">
      {items.map((it) => (
        <button key={it.value} className={value === it.value ? 'active' : ''} onClick={() => onChange(it.value)}>
          {it.icon && <it.icon size={15} />}{it.label}
        </button>
      ))}
    </div>
  )
}
