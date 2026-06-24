import { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { Pencil, Trash2, BookOpen } from 'lucide-react';
import cursoService  from '../../services/cursoService';
import { useToast }  from '../../hooks/useToast';
import { usePagination } from '../../hooks/usePagination';
import PageHeader    from '../../components/ui/PageHeader';
import Button        from '../../components/common/Button';
import Input         from '../../components/common/Input';
import Modal         from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import SearchBar     from '../../components/common/SearchBar';
import SkeletonRow   from '../../components/common/SkeletonRow';
import EmptyState    from '../../components/common/EmptyState';
import Pagination    from '../../components/common/Pagination';
import s from '../../styles/crud.module.css';

export default function Cursos() {
  const toast = useToast();
  const [cursos, setCursos]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch]   = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected]   = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const filtered = useMemo(() =>
    cursos.filter(c =>
      c.nome.toLowerCase().includes(search.toLowerCase()) ||
      c.sigla.toLowerCase().includes(search.toLowerCase()) ||
      c.codigo.toLowerCase().includes(search.toLowerCase())
    ), [cursos, search]);

  const pg = usePagination(filtered, 10);

  function load() {
    setLoading(true);
    cursoService.listar()
      .then(setCursos)
      .catch(e => toast.error(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []); // eslint-disable-line

  function openCreate() { setSelected(null); reset({ nome: '', sigla: '', codigo: '' }); setModalOpen(true); }
  function openEdit(c) { setSelected(c); reset({ nome: c.nome, sigla: c.sigla, codigo: c.codigo }); setModalOpen(true); }
  function closeModal() { setModalOpen(false); setSelected(null); }

  async function onSubmit(data) {
    setSaving(true);
    try {
      if (selected) { await cursoService.atualizar(selected.id, data); toast.success('Curso atualizado!'); }
      else          { await cursoService.criar(data); toast.success('Curso criado!'); }
      closeModal(); load();
    } catch (e) { toast.error(e.message); }
    finally { setSaving(false); }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await cursoService.excluir(deleteTarget.id);
      toast.success('Curso excluído!');
      setDeleteTarget(null); load();
    } catch (e) { toast.error(e.message); }
    finally { setDeleting(false); }
  }

  return (
    <div>
      <PageHeader
        title="Cursos"
        subtitle={`${cursos.length} curso(s) cadastrado(s)`}
        actions={<Button onClick={openCreate}>+ Novo Curso</Button>}
      />

      <div className={s.card}>
        <div className={s.toolbar}>
          <SearchBar placeholder="Buscar por nome, sigla ou código…" onSearch={v => { setSearch(v); pg.reset(); }} />
          <span className={s.count}>{filtered.length} resultado(s)</span>
        </div>

        <table className={s.table}>
          <thead className={s.thead}>
            <tr><th>#</th><th>Nome</th><th>Sigla</th><th>Código</th><th className={s.right}>Ações</th></tr>
          </thead>
          <tbody className={s.tbody}>
            {loading ? (
              <tr><td colSpan={5} style={{ padding: 0 }}><SkeletonRow cols={5} rows={5} /></td></tr>
            ) : pg.items.length === 0 ? (
              <tr><td colSpan={5}><EmptyState icon={BookOpen} title="Nenhum curso encontrado" /></td></tr>
            ) : pg.items.map(c => (
              <tr key={c.id}>
                <td className={s.textSecondary}>{c.id}</td>
                <td style={{ fontWeight: 500 }}>{c.nome}</td>
                <td><span className={s.textMono}>{c.sigla}</span></td>
                <td><span className={s.textMono}>{c.codigo}</span></td>
                <td>
                  <div className={s.actions}>
                    <Button variant="ghost" size="sm" onClick={() => openEdit(c)}><Pencil size={14} /> Editar</Button>
                    <Button variant="danger" size="sm" onClick={() => setDeleteTarget(c)}><Trash2 size={14} /> Excluir</Button>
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
        title={selected ? 'Editar Curso' : 'Novo Curso'} size="sm"
        footer={<>
          <Button variant="secondary" onClick={closeModal}>Cancelar</Button>
          <Button type="submit" form="curso-form" loading={saving}>{selected ? 'Salvar' : 'Criar'}</Button>
        </>}
      >
        <form id="curso-form" onSubmit={handleSubmit(onSubmit)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <Input label="Nome" required placeholder="Ex: Ciência da Computação"
              error={errors.nome?.message}
              {...register('nome', { required: 'Nome é obrigatório' })} />
            <Input label="Sigla" required placeholder="Ex: CC"
              error={errors.sigla?.message}
              {...register('sigla', { required: 'Sigla é obrigatória', maxLength: { value: 10, message: 'Máximo 10 caracteres' } })} />
            <Input label="Código" required placeholder="Ex: BCC001"
              error={errors.codigo?.message}
              {...register('codigo', { required: 'Código é obrigatório', maxLength: { value: 50, message: 'Máximo 50 caracteres' } })} />
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete} loading={deleting}
        title="Excluir Curso"
        message={`Tem certeza que deseja excluir o curso "${deleteTarget?.nome}"?`}
        confirmLabel="Sim, excluir" />
    </div>
  );
}
