import { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { Pencil, Trash2, Building } from 'lucide-react';
import unidadeService from '../../services/unidadeService';
import { useToast }   from '../../hooks/useToast';
import PageHeader    from '../../components/ui/PageHeader';
import Button        from '../../components/common/Button';
import Input         from '../../components/common/Input';
import Modal         from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import SearchBar     from '../../components/common/SearchBar';
import SkeletonRow   from '../../components/common/SkeletonRow';
import EmptyState    from '../../components/common/EmptyState';
import Pagination    from '../../components/common/Pagination';
import { usePagination } from '../../hooks/usePagination';
import s from '../../styles/crud.module.css';

const DEFAULT = { nome: '', sigla: '' };

export default function Unidades() {
  const toast = useToast();
  const [unidades, setUnidades]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [deleting, setDeleting]   = useState(false);
  const [search, setSearch]       = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected]   = useState(null); // item em edição
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const filtered = useMemo(() =>
    unidades.filter(u =>
      u.nome.toLowerCase().includes(search.toLowerCase()) ||
      u.sigla.toLowerCase().includes(search.toLowerCase())
    ), [unidades, search]);

  const pg = usePagination(filtered, 10);

  function load() {
    setLoading(true);
    unidadeService.listar()
      .then(setUnidades)
      .catch(e => toast.error(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []); // eslint-disable-line

  function openCreate() {
    setSelected(null);
    reset(DEFAULT);
    setModalOpen(true);
  }

  function openEdit(u) {
    setSelected(u);
    reset({ nome: u.nome, sigla: u.sigla });
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setSelected(null);
  }

  async function onSubmit(data) {
    setSaving(true);
    try {
      if (selected) {
        await unidadeService.atualizar(selected.id, data);
        toast.success('Unidade Acadêmica atualizada!');
      } else {
        await unidadeService.criar(data);
        toast.success('Unidade Acadêmica criada!');
      }
      closeModal();
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await unidadeService.excluir(deleteTarget.id);
      toast.success('Unidade excluída!');
      setDeleteTarget(null);
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Unidades Acadêmicas"
        subtitle={`${unidades.length} unidade(s) cadastrada(s)`}
        actions={<Button onClick={openCreate}>+ Nova Unidade</Button>}
      />

      <div className={s.card}>
        <div className={s.toolbar}>
          <SearchBar placeholder="Buscar por nome ou sigla…" onSearch={v => { setSearch(v); pg.reset(); }} />
          <span className={s.count}>{filtered.length} resultado(s)</span>
        </div>

        <table className={s.table}>
          <thead className={s.thead}>
            <tr>
              <th>#</th>
              <th>Nome</th>
              <th>Sigla</th>
              <th className={s.right}>Ações</th>
            </tr>
          </thead>
          <tbody className={s.tbody}>
            {loading ? (
              <tr><td colSpan={4} style={{ padding: 0 }}><SkeletonRow cols={4} rows={5} /></td></tr>
            ) : pg.items.length === 0 ? (
              <tr><td colSpan={4}><EmptyState icon={Building} title="Nenhuma unidade encontrada" description="Crie a primeira unidade acadêmica usando o botão acima." /></td></tr>
            ) : pg.items.map((u) => (
              <tr key={u.id}>
                <td className={s.textSecondary}>{u.id}</td>
                <td style={{ fontWeight: 500 }}>{u.nome}</td>
                <td><span className={s.textMono}>{u.sigla}</span></td>
                <td>
                  <div className={s.actions}>
                    <Button variant="ghost" size="sm" onClick={() => openEdit(u)}><Pencil size={14} /> Editar</Button>
                    <Button variant="danger" size="sm" onClick={() => setDeleteTarget(u)}><Trash2 size={14} /> Excluir</Button>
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

      {/* Modal Criar / Editar */}
      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={selected ? 'Editar Unidade Acadêmica' : 'Nova Unidade Acadêmica'}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={closeModal}>Cancelar</Button>
            <Button type="submit" form="unidade-form" loading={saving}>
              {selected ? 'Salvar alterações' : 'Criar Unidade'}
            </Button>
          </>
        }
      >
        <form id="unidade-form" onSubmit={handleSubmit(onSubmit)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <Input
              label="Nome"
              required
              placeholder="Ex: Instituto de Ciências Exatas"
              error={errors.nome?.message}
              {...register('nome', { required: 'Nome é obrigatório' })}
            />
            <Input
              label="Sigla"
              required
              placeholder="Ex: ICE"
              error={errors.sigla?.message}
              {...register('sigla', { required: 'Sigla é obrigatória', maxLength: { value: 10, message: 'Máximo 10 caracteres' } })}
            />
          </div>
        </form>
      </Modal>

      {/* Dialog de confirmação de exclusão */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Excluir Unidade Acadêmica"
        message={`Tem certeza que deseja excluir "${deleteTarget?.nome}"? Esta ação não pode ser desfeita.`}
        confirmLabel="Sim, excluir"
      />
    </div>
  );
}
