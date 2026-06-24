import { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { Pencil, Trash2, GraduationCap } from 'lucide-react';
import alunoService  from '../../services/alunoService';
import cursoService  from '../../services/cursoService';
import { useToast }  from '../../hooks/useToast';
import { usePagination } from '../../hooks/usePagination';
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
import styles from './Alunos.module.css';

export default function Alunos() {
  const toast = useToast();
  const [alunos, setAlunos]     = useState([]);
  const [cursos, setCursos]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch]     = useState('');
  const [modalOpen, setModalOpen]   = useState(false);
  const [selected, setSelected]     = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const filtered = useMemo(() =>
    alunos.filter(a =>
      a.nome.toLowerCase().includes(search.toLowerCase()) ||
      a.matricula.toLowerCase().includes(search.toLowerCase())
    ), [alunos, search]);

  const pg = usePagination(filtered, 10);
  const cursoMap = useMemo(() => Object.fromEntries(cursos.map(c => [c.id, c.nome])), [cursos]);

  function load() {
    setLoading(true);
    Promise.all([alunoService.listar(), cursoService.listar()])
      .then(([a, c]) => { setAlunos(a); setCursos(c); })
      .catch(e => toast.error(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []); // eslint-disable-line

  function openCreate() { setSelected(null); reset({ nome: '', matricula: '', curso: '' }); setModalOpen(true); }
  function openEdit(a) { setSelected(a); reset({ nome: a.nome, matricula: a.matricula, curso: a.curso }); setModalOpen(true); }
  function closeModal() { setModalOpen(false); setSelected(null); }

  async function onSubmit(data) {
    setSaving(true);
    try {
      const payload = { ...data, curso: Number(data.curso) };
      if (selected) { await alunoService.atualizar(selected.id, payload); toast.success('Aluno atualizado!'); }
      else          { await alunoService.criar(payload); toast.success('Aluno criado!'); }
      closeModal(); load();
    } catch (e) { toast.error(e.message); }
    finally { setSaving(false); }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await alunoService.excluir(deleteTarget.id);
      toast.success('Aluno excluído!');
      setDeleteTarget(null); load();
    } catch (e) { toast.error(e.message); }
    finally { setDeleting(false); }
  }

  return (
    <div>
      <PageHeader
        title="Alunos"
        subtitle={`${alunos.length} aluno(s) cadastrado(s)`}
        actions={<Button onClick={openCreate}>+ Novo Aluno</Button>}
      />

      <div className={s.card}>
        <div className={s.toolbar}>
          <SearchBar placeholder="Buscar por nome ou matrícula…" onSearch={v => { setSearch(v); pg.reset(); }} />
          <span className={s.count}>{filtered.length} resultado(s)</span>
        </div>

        <table className={s.table}>
          <thead className={s.thead}>
            <tr><th>Aluno</th><th>Matrícula</th><th>Curso</th><th className={s.right}>Ações</th></tr>
          </thead>
          <tbody className={s.tbody}>
            {loading ? (
              <tr><td colSpan={4} style={{ padding: 0 }}><SkeletonRow cols={4} rows={5} /></td></tr>
            ) : pg.items.length === 0 ? (
              <tr><td colSpan={4}><EmptyState icon={GraduationCap} title="Nenhum aluno encontrado" /></td></tr>
            ) : pg.items.map(a => (
              <tr key={a.id}>
                <td>
                  <div className={styles.nameCell}>
                    <div className={styles.avatar}>{initials(a.nome)}</div>
                    <span style={{ fontWeight: 500 }}>{a.nome}</span>
                  </div>
                </td>
                <td><span className={s.textMono}>{a.matricula}</span></td>
                <td className={s.textSecondary}>{cursoMap[a.curso] ?? '—'}</td>
                <td>
                  <div className={s.actions}>
                    <Button variant="ghost" size="sm" onClick={() => openEdit(a)}><Pencil size={14} /> Editar</Button>
                    <Button variant="danger" size="sm" onClick={() => setDeleteTarget(a)}><Trash2 size={14} /> Excluir</Button>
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
        title={selected ? 'Editar Aluno' : 'Novo Aluno'} size="sm"
        footer={<>
          <Button variant="secondary" onClick={closeModal}>Cancelar</Button>
          <Button type="submit" form="aluno-form" loading={saving}>{selected ? 'Salvar' : 'Criar'}</Button>
        </>}
      >
        <form id="aluno-form" onSubmit={handleSubmit(onSubmit)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <Input label="Nome completo" required placeholder="Ex: Maria da Silva"
              error={errors.nome?.message}
              {...register('nome', { required: 'Nome é obrigatório' })} />
            <Input label="Matrícula" required placeholder="Ex: 20210001"
              error={errors.matricula?.message}
              {...register('matricula', { required: 'Matrícula é obrigatória' })} />
            <Select label="Curso" required placeholder="Selecione o curso"
              error={errors.curso?.message}
              {...register('curso', { required: 'Curso é obrigatório' })}>
              {cursos.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </Select>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete} loading={deleting}
        title="Excluir Aluno"
        message={`Tem certeza que deseja excluir o aluno "${deleteTarget?.nome}"?`}
        confirmLabel="Sim, excluir" />
    </div>
  );
}
