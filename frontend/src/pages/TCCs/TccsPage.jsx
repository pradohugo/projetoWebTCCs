import { useEffect, useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Download, FileX2, ChevronDown } from 'lucide-react'
import { tccsApi, alunosApi, professoresApi, cursosApi, urlArquivo, extrairMensagemErro } from '../../api/client.js'
import { useResource } from '../../hooks/useResource.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { useToast } from '../../context/ToastContext.jsx'
import {
  SearchInput, SelectField, StatusBadge, EmptyState, TableSkeleton,
  Pagination, ConfirmDialog,
} from '../../components/ui.jsx'
import { STATUS_CHOICES, TIPO_CHOICES, IDIOMA_CHOICES, SEMESTRE_CHOICES, statusLabel, statusTone, tipoLabel } from '../../utils/constants.js'
import TccFormModal from './TccFormModal.jsx'
import TccDetailDrawer from './TccDetailDrawer.jsx'

const PAGE_SIZE = 9

export default function TccsPage() {
  const { dados: tccs, carregando, erro, carregar, setDados } = useResource(tccsApi)
  const { dados: alunos } = useResource(alunosApi)
  const { dados: professores } = useResource(professoresApi)
  const { dados: cursos } = useResource(cursosApi)
  const toast = useToast()

  const alunosMap = useMemo(() => Object.fromEntries(alunos.map((a) => [a.id, a])), [alunos])
  const professoresMap = useMemo(() => Object.fromEntries(professores.map((p) => [p.id, p])), [professores])
  const cursosMap = useMemo(() => Object.fromEntries(cursos.map((c) => [c.id, c])), [cursos])

  const getAlunoNome = (id) => alunosMap[id] ? `${alunosMap[id].nome} (${alunosMap[id].matricula})` : '—'
  const getProfessorNome = (id) => professoresMap[id]?.nome || '—'
  const getCursoDoAluno = (alunoId) => alunosMap[alunoId]?.curso

  const alunoOptions = useMemo(
    () => alunos.map((a) => ({ value: a.id, label: a.nome, sub: `${a.matricula} · ${cursosMap[a.curso]?.sigla || ''}` })),
    [alunos, cursosMap]
  )
  const professorOptions = useMemo(() => professores.map((p) => ({ value: p.id, label: p.nome })), [professores])

  // ---------- Filtros ----------
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search, 250)
  const [filtros, setFiltros] = useState({ status: '', tipo: '', idioma: '', curso: '', semestre: '' })
  const [page, setPage] = useState(1)
  const [filtrosAbertos, setFiltrosAbertos] = useState(false)

  useEffect(() => setPage(1), [debouncedSearch, filtros])

  const filtrados = useMemo(() => {
    const termo = debouncedSearch.toLowerCase().trim()
    return tccs.filter((t) => {
      if (filtros.status && t.status !== filtros.status) return false
      if (filtros.tipo && t.tipo !== filtros.tipo) return false
      if (filtros.idioma && t.idioma !== filtros.idioma) return false
      if (filtros.semestre && t.semestre_letivo_defesa !== filtros.semestre) return false
      if (filtros.curso && String(getCursoDoAluno(t.aluno)) !== String(filtros.curso)) return false
      if (termo) {
        const alvo = `${t.titulo} ${t.resumo} ${getAlunoNome(t.aluno)} ${getProfessorNome(t.orientador)}`.toLowerCase()
        if (!alvo.includes(termo)) return false
      }
      return true
    })
  }, [tccs, debouncedSearch, filtros, alunosMap, professoresMap])

  const totalPages = Math.max(1, Math.ceil(filtrados.length / PAGE_SIZE))
  const paginados = filtrados.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const filtrosAtivos = Object.values(filtros).filter(Boolean).length

  function limparFiltros() {
    setFiltros({ status: '', tipo: '', idioma: '', curso: '', semestre: '' })
  }

  // ---------- Modal de criação/edição ----------
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)

  function openCreate() { setEditing(null); setModalOpen(true) }
  function openEdit(tcc) { setEditing(tcc); setModalOpen(true); setDrawerTcc(null) }

  async function handleSubmit(form, arquivo) {
    setSaving(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([key, value]) => {
        const vazio = value === '' || value === undefined || value === null
        if (vazio) return // campos opcionais (coorientador, semestre) são omitidos quando vazios
        fd.append(key, value)
      })
      if (arquivo) fd.append('arquivo', arquivo)

      if (editing) {
        const atualizado = await tccsApi.atualizarComArquivo(editing.id, fd)
        setDados((prev) => prev.map((t) => (t.id === editing.id ? atualizado : t)))
        toast.success('TCC atualizado com sucesso.')
      } else {
        const criado = await tccsApi.criarComArquivo(fd)
        setDados((prev) => [criado, ...prev])
        toast.success('TCC criado com sucesso.')
      }
      setModalOpen(false)
    } catch (e) {
      toast.error(extrairMensagemErro(e))
    } finally {
      setSaving(false)
    }
  }

  // ---------- Drawer de detalhes ----------
  const [drawerTcc, setDrawerTcc] = useState(null)

  // ---------- Exclusão ----------
  const [deleting, setDeleting] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
  async function handleDelete() {
    if (!deleting) return
    setDeleteLoading(true)
    try {
      await tccsApi.remover(deleting.id)
      setDados((prev) => prev.filter((t) => t.id !== deleting.id))
      toast.success('TCC removido com sucesso.')
      setDeleting(null)
      setDrawerTcc(null)
    } catch (e) {
      toast.error(extrairMensagemErro(e))
    } finally {
      setDeleteLoading(false)
    }
  }

  const cursoOptions = cursos.map((c) => ({ value: c.id, label: c.sigla }))

  return (
    <div>
      <div className="page__header">
        <div>
          <div className="page__eyebrow">Acervo</div>
          <h1 className="page__title">Trabalhos de Conclusão de Curso</h1>
          <p className="page__subtitle">Gerencie título, banca, status e arquivo de cada TCC cadastrado no sistema.</p>
        </div>
        <button className="btn btn--primary" onClick={openCreate}>
          <Plus size={16} /> Novo TCC
        </button>
      </div>

      <div className="toolbar glass">
        <SearchInput value={search} onChange={setSearch} placeholder="Buscar por título, resumo, aluno ou orientador..." />
        <button className="btn btn--ghost btn--sm" onClick={() => setFiltrosAbertos((v) => !v)}>
          Filtros {filtrosAtivos > 0 && `(${filtrosAtivos})`} <ChevronDown size={14} style={{ transform: filtrosAbertos ? 'rotate(180deg)' : 'none', transition: 'transform .15s' }} />
        </button>
        <span className="toolbar__count">{filtrados.length} {filtrados.length === 1 ? 'resultado' : 'resultados'}</span>
      </div>

      {filtrosAbertos && (
        <div className="glass toolbar" style={{ marginTop: '-0.6rem' }}>
          <div className="toolbar__filters" style={{ flex: 1 }}>
            <SelectField placeholder="Todos os status" options={STATUS_CHOICES} value={filtros.status}
              onChange={(e) => setFiltros((f) => ({ ...f, status: e.target.value }))} />
            <SelectField placeholder="Todos os tipos" options={TIPO_CHOICES} value={filtros.tipo}
              onChange={(e) => setFiltros((f) => ({ ...f, tipo: e.target.value }))} />
            <SelectField placeholder="Todos os idiomas" options={IDIOMA_CHOICES} value={filtros.idioma}
              onChange={(e) => setFiltros((f) => ({ ...f, idioma: e.target.value }))} />
            <SelectField placeholder="Todos os cursos" options={cursoOptions} value={filtros.curso}
              onChange={(e) => setFiltros((f) => ({ ...f, curso: e.target.value }))} />
            <SelectField placeholder="Todos os semestres" options={[...SEMESTRE_CHOICES].reverse()} value={filtros.semestre}
              onChange={(e) => setFiltros((f) => ({ ...f, semestre: e.target.value }))} />
          </div>
          {filtrosAtivos > 0 && <button className="btn btn--ghost btn--sm" onClick={limparFiltros}>Limpar filtros</button>}
        </div>
      )}

      <div className="glass table-card">
        {carregando ? (
          <TableSkeleton rows={8} />
        ) : erro ? (
          <EmptyState title="Não foi possível carregar os TCCs" text={erro} />
        ) : filtrados.length === 0 ? (
          <EmptyState
            title="Nenhum TCC encontrado"
            text={tccs.length === 0 ? 'Cadastre o primeiro TCC para começar.' : 'Ajuste os filtros ou o termo de busca.'}
          />
        ) : (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Título</th>
                    <th>Aluno</th>
                    <th>Orientador</th>
                    <th>Curso</th>
                    <th>Status</th>
                    <th>Semestre</th>
                    <th style={{ textAlign: 'right' }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {paginados.map((t) => (
                    <tr key={t.id} onClick={() => setDrawerTcc(t)}>
                      <td className="cell-title">
                        {t.titulo}
                        <div className="cell-sub">{tipoLabel(t.tipo)}</div>
                      </td>
                      <td>{alunosMap[t.aluno]?.nome || '—'}</td>
                      <td>{professoresMap[t.orientador]?.nome || '—'}</td>
                      <td>{cursosMap[getCursoDoAluno(t.aluno)]?.sigla || '—'}</td>
                      <td><StatusBadge tone={statusTone(t.status)}>{statusLabel(t.status)}</StatusBadge></td>
                      <td>{t.semestre_letivo_defesa || '—'}</td>
                      <td className="cell-actions" onClick={(e) => e.stopPropagation()}>
                        {urlArquivo(t.arquivo) ? (
                          <a href={urlArquivo(t.arquivo)} target="_blank" rel="noreferrer" className="icon-btn" aria-label="Baixar arquivo"><Download size={15} /></a>
                        ) : (
                          <span className="icon-btn" style={{ opacity: 0.35, cursor: 'default' }}><FileX2 size={15} /></span>
                        )}
                        <button className="icon-btn" onClick={() => openEdit(t)} aria-label="Editar"><Pencil size={15} /></button>
                        <button className="icon-btn icon-btn--danger" onClick={() => setDeleting(t)} aria-label="Remover"><Trash2 size={15} /></button>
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

      <TccFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        editing={editing}
        alunoOptions={alunoOptions}
        professorOptions={professorOptions}
        saving={saving}
      />

      <TccDetailDrawer
        open={!!drawerTcc}
        onClose={() => setDrawerTcc(null)}
        tcc={drawerTcc}
        getAlunoNome={getAlunoNome}
        getProfessorNome={getProfessorNome}
        onEdit={openEdit}
        onDelete={(t) => setDeleting(t)}
      />

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
        title="Remover TCC?"
        message={deleting && `Tem certeza que deseja remover "${deleting.titulo}"? Esta ação não pode ser desfeita.`}
        confirmLabel="Remover"
      />
    </div>
  )
}
