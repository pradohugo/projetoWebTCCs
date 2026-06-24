import { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { Pencil, Trash2, Users } from 'lucide-react';
import professorService    from '../../services/professorService';
import departamentoService from '../../services/departamentoService';
import { useToast }        from '../../hooks/useToast';
import { usePagination }   from '../../hooks/usePagination';
import PageHeader    from '../../components/ui/PageHeader';
import Button        from '../../components/common/Button';
import Input         from '../../components/common/Input';
import Select        from '../../components/common/Select';
import Modal         from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import SearchBar     from '../../components/common/SearchBar';
import SkeletonRow   from '../../components/common/SkeletonRow';
import EmptyState    from '../../components/common/EmptyState';
import Pagination    from '../../components/common/Pagination';
import { initials }  from '../../utils/formatters';
import s from '../../styles/crud.module.css';
import styles from './Professores.module.css';

export default function Professores() {
  const toast = useToast();
  const [profs, setProfs]       = useState([]);
  const [deps, setDeps]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch]     = useState('');
  const [modalOpen, setModalOpen]   = useState(false);
  const [selected, setSelected]     = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const filtered = useMemo(() =>
    profs.filter(p => p.nome.toLowerCase().includes(search.toLowerCase())),
    [profs, search]);

  const pg = usePagination(filtered, 10);
  const depMap = useMemo(() => Object.fromEntries(deps.map(d => [d.id, d.nome])), [deps]);

  function load() {
    setLoading(true);
    Promise.all([professorService.listar(), departamentoService.listar()])
      .then(([p, d]) => { setProfs(p); setDeps(d); })
      .catch(e => toast.error(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []); // eslint-disable-line

  function openCreate() { setSelected(null); reset({ nome: '', departamento: '' }); setModalOpen(true); }
  function openEdit(p) { setSelected(p); reset({ nome: p.nome, departamento: p.departamento }); setModalOpen(true); }
  function closeModal() { setModalOpen(false); setSelected(null); }

  async function onSubmit(data) {
    setSaving(true);
    try {
      const payload = { ...data, departamento: Number(data.departamento) };
      if (selected) { await professorService.atualizar(selected.id, payload); toast.success('Professor atualizado!'); }
      else          { await professorService.criar(payload); toast.success('Professor criado!'); }
      closeModal(); load();
    } catch (e) { toast.error(e.message); }
    finally { setSaving(false); }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await professorService.excluir(deleteTarget.id);
      toast.success('Professor excluído!');
      setDeleteTarget(null); load();
    } catch (e) { toast.error(e.message); }
    finally { setDeleting(false); }
  }

  return (
    <div>
      <PageHeader
        title="Professores"
        subtitle={`${profs.length} professor(es) cadastrado(s)`}
        actions={<Button onClick={openCreate}>+ Novo Professor</Button>}
      />

      <div className={s.card}>
        <div className={s.toolbar}>
          <SearchBar placeholder="Buscar professor…" onSearch={v => { setSearch(v); pg.reset(); }} />
          <span className={s.count}>{filtered.length} resultado(s)</span>
        </div>

        <table className={s.table}>
          <thead className={s.thead}>
            <tr><th>Professor</th><th>Departamento</th><th className={s.right}>Ações</th></tr>
          </thead>
          <tbody className={s.tbody}>
            {loading ? (
              <tr><td colSpan={3} style={{ padding: 0 }}><SkeletonRow cols={3} rows={5} /></td></tr>
            ) : pg.items.length === 0 ? (
              <tr><td colSpan={3}><EmptyState icon={Users} title="Nenhum professor encontrado" /></td></tr>
            ) : pg.items.map(p => (
              <tr key={p.id}>
                <td>
                  <div className={styles.nameCell}>
                    <div className={styles.avatar}>{initials(p.nome)}</div>
                    <span style={{ fontWeight: 500 }}>{p.nome}</span>
                  </div>
                </td>
                <td className={s.textSecondary}>{depMap[p.departamento] ?? '—'}</td>
                <td>
                  <div className={s.actions}>
                    <Button variant="ghost" size="sm" onClick={() => openEdit(p)}><Pencil size={14} /> Editar</Button>
                    <Button variant="danger" size="sm" onClick={() => setDeleteTarget(p)}><Trash2 size={14} /> Excluir</Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ padding: '0 var(--space-5)' }}>
          <Pagination {...pg} onPage={pg.goTo} />
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={closeModal}
        title={selected ? 'Editar Professor' : 'Novo Professor'} size="sm"
        footer={<>
          <Button variant="secondary" onClick={closeModal}>Cancelar</Button>
          <Button type="submit" form="prof-form" loading={saving}>{selected ? 'Salvar' : 'Criar'}</Button>
        </>}
      >
        <form id="prof-form" onSubmit={handleSubmit(onSubmit)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <Input label="Nome completo" required placeholder="Ex: Prof. Dr. João Silva"
              error={errors.nome?.message}
              {...register('nome', { required: 'Nome é obrigatório' })} />
            <Select label="Departamento" required placeholder="Selecione o departamento"
              error={errors.departamento?.message}
              {...register('departamento', { required: 'Departamento é obrigatório' })}>
              {deps.map(d => <option key={d.id} value={d.id}>{d.nome}</option>)}
            </Select>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete} loading={deleting}
        title="Excluir Professor"
        message={`Tem certeza que deseja excluir o professor "${deleteTarget?.nome}"?`}
        confirmLabel="Sim, excluir" />
    </div>
  );
}
