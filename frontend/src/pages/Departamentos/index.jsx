import { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { Pencil, Trash2, Building2 } from 'lucide-react';
import departamentoService from '../../services/departamentoService';
import unidadeService      from '../../services/unidadeService';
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
import s from '../../styles/crud.module.css';

export default function Departamentos() {
  const toast = useToast();
  const [deps, setDeps]         = useState([]);
  const [unidades, setUnidades] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch]     = useState('');
  const [modalOpen, setModalOpen]   = useState(false);
  const [selected, setSelected]     = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const filtered = useMemo(() =>
    deps.filter(d =>
      d.nome.toLowerCase().includes(search.toLowerCase()) ||
      d.sigla.toLowerCase().includes(search.toLowerCase())
    ), [deps, search]);

  const pg = usePagination(filtered, 10);

  // Mapa id → nome de unidade
  const unidadeMap = useMemo(() =>
    Object.fromEntries(unidades.map(u => [u.id, u.nome])), [unidades]);

  function load() {
    setLoading(true);
    Promise.all([departamentoService.listar(), unidadeService.listar()])
      .then(([d, u]) => { setDeps(d); setUnidades(u); })
      .catch(e => toast.error(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []); // eslint-disable-line

  function openCreate() { setSelected(null); reset({ nome: '', sigla: '', unidade_academica: '' }); setModalOpen(true); }
  function openEdit(d) { setSelected(d); reset({ nome: d.nome, sigla: d.sigla, unidade_academica: d.unidade_academica }); setModalOpen(true); }
  function closeModal() { setModalOpen(false); setSelected(null); }

  async function onSubmit(data) {
    setSaving(true);
    try {
      const payload = { ...data, unidade_academica: Number(data.unidade_academica) };
      if (selected) { await departamentoService.atualizar(selected.id, payload); toast.success('Departamento atualizado!'); }
      else          { await departamentoService.criar(payload); toast.success('Departamento criado!'); }
      closeModal(); load();
    } catch (e) { toast.error(e.message); }
    finally { setSaving(false); }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await departamentoService.excluir(deleteTarget.id);
      toast.success('Departamento excluído!');
      setDeleteTarget(null); load();
    } catch (e) { toast.error(e.message); }
    finally { setDeleting(false); }
  }

  return (
    <div>
      <PageHeader
        title="Departamentos"
        subtitle={`${deps.length} departamento(s) cadastrado(s)`}
        actions={<Button onClick={openCreate}>+ Novo Departamento</Button>}
      />

      <div className={s.card}>
        <div className={s.toolbar}>
          <SearchBar placeholder="Buscar departamento…" onSearch={v => { setSearch(v); pg.reset(); }} />
          <span className={s.count}>{filtered.length} resultado(s)</span>
        </div>

        <table className={s.table}>
          <thead className={s.thead}>
            <tr><th>#</th><th>Nome</th><th>Sigla</th><th>Unidade Acadêmica</th><th className={s.right}>Ações</th></tr>
          </thead>
          <tbody className={s.tbody}>
            {loading ? (
              <tr><td colSpan={5} style={{ padding: 0 }}><SkeletonRow cols={5} rows={5} /></td></tr>
            ) : pg.items.length === 0 ? (
              <tr><td colSpan={5}><EmptyState icon={Building2} title="Nenhum departamento encontrado" /></td></tr>
            ) : pg.items.map(d => (
              <tr key={d.id}>
                <td className={s.textSecondary}>{d.id}</td>
                <td style={{ fontWeight: 500 }}>{d.nome}</td>
                <td><span className={s.textMono}>{d.sigla}</span></td>
                <td className={s.textSecondary}>{unidadeMap[d.unidade_academica] ?? '—'}</td>
                <td>
                  <div className={s.actions}>
                    <Button variant="ghost" size="sm" onClick={() => openEdit(d)}><Pencil size={14} /> Editar</Button>
                    <Button variant="danger" size="sm" onClick={() => setDeleteTarget(d)}><Trash2 size={14} /> Excluir</Button>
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
        title={selected ? 'Editar Departamento' : 'Novo Departamento'} size="sm"
        footer={<>
          <Button variant="secondary" onClick={closeModal}>Cancelar</Button>
          <Button type="submit" form="dep-form" loading={saving}>{selected ? 'Salvar' : 'Criar'}</Button>
        </>}
      >
        <form id="dep-form" onSubmit={handleSubmit(onSubmit)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <Input label="Nome" required placeholder="Ex: Departamento de Computação"
              error={errors.nome?.message}
              {...register('nome', { required: 'Nome é obrigatório' })} />
            <Input label="Sigla" required placeholder="Ex: DCC"
              error={errors.sigla?.message}
              {...register('sigla', { required: 'Sigla é obrigatória', maxLength: { value: 10, message: 'Máximo 10 caracteres' } })} />
            <Select label="Unidade Acadêmica" required placeholder="Selecione a unidade"
              error={errors.unidade_academica?.message}
              {...register('unidade_academica', { required: 'Unidade é obrigatória' })}>
              {unidades.map(u => <option key={u.id} value={u.id}>{u.nome} ({u.sigla})</option>)}
            </Select>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete} loading={deleting}
        title="Excluir Departamento"
        message={`Tem certeza que deseja excluir "${deleteTarget?.nome}"?`}
        confirmLabel="Sim, excluir" />
    </div>
  );
}
