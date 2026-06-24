import { useEffect, useMemo, useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useResource } from '../hooks/useResource.js'
import { useDebouncedValue } from '../hooks/useDebouncedValue.js'
import { useToast } from '../context/ToastContext.jsx'
import { extrairMensagemErro } from '../api/client.js'
import {
  SearchInput, SelectField, TextField, Modal, ConfirmDialog,
  EmptyState, TableSkeleton, Pagination,
} from './ui.jsx'

const PAGE_SIZE = 8

// Componente genérico de CRUD em tabela, usado para Alunos, Professores,
// Unidades Acadêmicas, Departamentos e Cursos — telas com a mesma forma
// (listar, buscar, criar, editar, remover) mas campos diferentes.
export default function EntityManager({
  resource,
  lookups = {},
  columns,
  fields,
  rowKey = (item) => item.id,
  searchPlaceholder = 'Buscar...',
  matchesSearch,
  emptyTitle = 'Nenhum registro encontrado',
  emptyText = 'Cadastre o primeiro registro para começar.',
  entityLabel = 'registro',
  buildDeleteWarning,
  defaultValues = {},
}) {
  const { dados, carregando, erro, carregar, setDados } = useResource(resource)
  const toast = useToast()

  const lookupKeys = Object.keys(lookups)
  const [lookupData, setLookupData] = useState({})
  useEffect(() => {
    lookupKeys.forEach(async (key) => {
      try {
        const res = await lookups[key].resource.listar()
        setLookupData((prev) => ({ ...prev, [key]: Array.isArray(res) ? res : res.results || [] }))
      } catch {
        setLookupData((prev) => ({ ...prev, [key]: [] }))
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const optionsFor = (field) => {
    if (field.optionsKey) {
      const list = lookupData[field.optionsKey] || []
      return list.map((item) => ({ value: item.id, label: lookups[field.optionsKey].label(item) }))
    }
    return field.options || []
  }

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search, 250)
  const [page, setPage] = useState(1)
  useEffect(() => setPage(1), [debouncedSearch])

  const filtrados = useMemo(() => {
    if (!debouncedSearch.trim()) return dados
    return dados.filter((item) => matchesSearch(item, debouncedSearch.toLowerCase()))
  }, [dados, debouncedSearch, matchesSearch])

  const totalPages = Math.max(1, Math.ceil(filtrados.length / PAGE_SIZE))
  const paginados = filtrados.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({})
  const [formErrors, setFormErrors] = useState({})
  const [saving, setSaving] = useState(false)

  function openCreate() {
    setEditing(null)
    setForm({ ...defaultValues })
    setFormErrors({})
    setModalOpen(true)
  }
  function openEdit(item) {
    setEditing(item)
    const initial = {}
    fields.forEach((f) => { initial[f.name] = item[f.name] ?? '' })
    setForm(initial)
    setFormErrors({})
    setModalOpen(true)
  }

  function validar() {
    const errs = {}
    fields.forEach((f) => {
      if (f.required && (form[f.name] === '' || form[f.name] === undefined || form[f.name] === null)) {
        errs[f.name] = 'Campo obrigatório.'
      }
    })
    setFormErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validar()) return
    setSaving(true)
    try {
      if (editing) {
        const atualizado = await resource.atualizar(editing.id, form)
        setDados((prev) => prev.map((it) => (it.id === editing.id ? atualizado : it)))
        toast.success(`${entityLabel} atualizado com sucesso.`)
      } else {
        const criado = await resource.criar(form)
        setDados((prev) => [...prev, criado])
        toast.success(`${entityLabel} criado com sucesso.`)
      }
      setModalOpen(false)
    } catch (e) {
      toast.error(extrairMensagemErro(e))
    } finally {
      setSaving(false)
    }
  }

  const [deleting, setDeleting] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  async function handleDelete() {
    if (!deleting) return
    setDeleteLoading(true)
    try {
      await resource.remover(deleting.id)
      setDados((prev) => prev.filter((it) => it.id !== deleting.id))
      toast.success(`${entityLabel} removido com sucesso.`)
      setDeleting(null)
    } catch (e) {
      toast.error(extrairMensagemErro(e))
    } finally {
      setDeleteLoading(false)
    }
  }

  return (
    <div>
      <div className="toolbar glass">
        <SearchInput value={search} onChange={setSearch} placeholder={searchPlaceholder} />
        <span className="toolbar__count">{filtrados.length} {filtrados.length === 1 ? 'registro' : 'registros'}</span>
        <button className="btn btn--primary" onClick={openCreate}>
          <Plus size={16} /> Novo
        </button>
      </div>

      <div className="glass table-card">
        {carregando ? (
          <TableSkeleton />
        ) : erro ? (
          <EmptyState title="Não foi possível carregar os dados" text={erro} />
        ) : filtrados.length === 0 ? (
          <EmptyState title={emptyTitle} text={emptyText} />
        ) : (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    {columns.map((c) => <th key={c.key}>{c.label}</th>)}
                    <th style={{ textAlign: 'right' }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {paginados.map((item) => (
                    <tr key={rowKey(item)} onClick={() => openEdit(item)}>
                      {columns.map((c) => <td key={c.key}>{c.render ? c.render(item, lookupData) : (item[c.key] ?? '—')}</td>)}
                      <td className="cell-actions" onClick={(e) => e.stopPropagation()}>
                        <button className="icon-btn" onClick={() => openEdit(item)} aria-label="Editar"><Pencil size={15} /></button>
                        <button className="icon-btn icon-btn--danger" onClick={() => setDeleting(item)} aria-label="Remover"><Trash2 size={15} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} totalPages={totalPages} onChange={setPage} totalItems={filtrados.length} pageSize={PAGE_SIZE} />
          </>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Editar ${entityLabel}` : `Novo ${entityLabel}`}
        footer={
          <>
            <button className="btn btn--ghost" onClick={() => setModalOpen(false)} disabled={saving}>Cancelar</button>
            <button className="btn btn--primary" onClick={handleSubmit} disabled={saving}>
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </>
        }
      >
        <form className="form-grid" onSubmit={handleSubmit}>
          {fields.map((f) => {
            if (f.type === 'select') {
              return (
                <div key={f.name} className={f.span2 ? 'span-2' : ''}>
                  <SelectField
                    label={f.label}
                    required={f.required}
                    error={formErrors[f.name]}
                    placeholder={f.placeholder || 'Selecione...'}
                    options={optionsFor(f)}
                    value={form[f.name] ?? ''}
                    onChange={(e) => setForm((p) => ({ ...p, [f.name]: e.target.value }))}
                  />
                </div>
              )
            }
            return (
              <div key={f.name} className={f.span2 ? 'span-2' : ''}>
                <TextField
                  label={f.label}
                  required={f.required}
                  error={formErrors[f.name]}
                  placeholder={f.placeholder}
                  maxLength={f.maxLength}
                  value={form[f.name] ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, [f.name]: e.target.value }))}
                />
              </div>
            )
          })}
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
        title={`Remover ${entityLabel}?`}
        message={deleting && buildDeleteWarning ? buildDeleteWarning(deleting) : 'Esta ação não pode ser desfeita.'}
        confirmLabel="Remover"
      />
    </div>
  )
}
