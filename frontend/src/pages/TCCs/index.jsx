import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Pencil, Trash2, Eye, FileText, Download } from 'lucide-react';
import tccService from '../../services/tccService';
import professorService from '../../services/professorService';
import alunoService from '../../services/alunoService';
import { useToast } from '../../hooks/useToast';
import { usePagination } from '../../hooks/usePagination';
import PageHeader from '../../components/ui/PageHeader';
import Badge from '../../components/ui/Badge';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Textarea from '../../components/common/Textarea';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import SearchBar from '../../components/common/SearchBar';
import SkeletonRow from '../../components/common/SkeletonRow';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import s from '../../styles/crud.module.css';
import styles from './TCCs.module.css';

const STATUS_MAP = {
  '0': { variant: 'neutral', label: 'Em Elaboração' },
  '1': { variant: 'info', label: 'Enviado' },
  '2': { variant: 'success', label: 'Aprovado' },
  '3': { variant: 'danger', label: 'Reprovado' },
};

const TIPO_MAP = {
  'MONOGRAFIA': 'Monografia',
  'RELATORIO_ESTAGIO': 'Relatório de Estágio',
  'RELATORIO_TECNICO': 'Relatório Técnico',
  'ARTIGO': 'Artigo',
};

const IDIOMA_MAP = {
  'PT': 'Português',
  'EN': 'Inglês',
};

const DEFAULT = {
  titulo: '', resumo: '', palavras_chave: '',
  tipo: 'MONOGRAFIA', idioma: 'PT', status: '0',
  semestre_letivo_defesa: '',
  aluno: '', orientador: '', coorientador: '',
  presidente: '', primeiro_membro: '', segundo_membro: '',
};

export default function TCCs() {
  const toast = useToast();
  const navigate = useNavigate();

  const [tccs, setTccs] = useState([]);
  const [profs, setProfs] = useState([]);
  const [alunos, setAlunos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const fileInputRef = useRef(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  /* ---- Maps para lookup rápido ---- */
  const profMap = useMemo(() => Object.fromEntries(profs.map(p => [p.id, p.nome])), [profs]);
  const alunoMap = useMemo(() => Object.fromEntries(alunos.map(a => [a.id, a.nome])), [alunos]);

  const filtered = useMemo(() => {
    let list = tccs;
    if (search) list = list.filter(t => t.titulo.toLowerCase().includes(search.toLowerCase()));
    if (filterStatus) list = list.filter(t => String(t.status) === filterStatus);
    return list;
  }, [tccs, search, filterStatus]);

  const pg = usePagination(filtered, 10);

  function load() {
    setLoading(true);
    Promise.all([tccService.listar(), professorService.listar(), alunoService.listar()])
      .then(([t, p, a]) => { setTccs(t); setProfs(p); setAlunos(a); })
      .catch(e => toast.error(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []); // eslint-disable-line

  function openCreate() {
    setSelected(null);
    reset(DEFAULT);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setModalOpen(true);
  }

  function openEdit(tcc) {
    setSelected(tcc);
    reset({
      titulo: tcc.titulo,
      resumo: tcc.resumo,
      palavras_chave: tcc.palavras_chave,
      tipo: tcc.tipo,
      idioma: tcc.idioma,
      status: tcc.status,
      semestre_letivo_defesa: tcc.semestre_letivo_defesa,
      aluno: tcc.aluno,
      orientador: tcc.orientador,
      coorientador: tcc.coorientador ?? '',
      presidente: tcc.presidente,
      primeiro_membro: tcc.primeiro_membro,
      segundo_membro: tcc.segundo_membro,
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setSelected(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function onSubmit(data) {
    setSaving(true);
    try {
      const file = fileInputRef.current?.files?.[0] ?? null;
      const payload = {
        ...data,
        aluno: Number(data.aluno),
        orientador: Number(data.orientador),
        coorientador: data.coorientador ? Number(data.coorientador) : null,
        presidente: Number(data.presidente),
        primeiro_membro: Number(data.primeiro_membro),
        segundo_membro: Number(data.segundo_membro),
        ...(file ? { arquivo: file } : {}),
      };
      if (selected) {
        await tccService.atualizar(selected.id, payload);
        toast.success('TCC atualizado com sucesso!');
      } else {
        await tccService.criar(payload);
        toast.success('TCC cadastrado com sucesso!');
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
      await tccService.excluir(deleteTarget.id);
      toast.success('TCC excluído!');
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
        title="TCCs"
        subtitle={`${tccs.length} trabalho(s) cadastrado(s)`}
        actions={<Button onClick={openCreate}>+ Novo TCC</Button>}
      />

      <div className={s.card}>
        <div className={s.toolbar}>
          <SearchBar
            placeholder="Buscar por título…"
            onSearch={v => { setSearch(v); pg.reset(); }}
          />
          {/* Filtro rápido por status */}
          <select
            value={filterStatus}
            onChange={e => { setFilterStatus(e.target.value); pg.reset(); }}
            style={{
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              padding: '6px 12px',
              fontSize: 'var(--font-size-sm)',
              background: 'var(--color-surface)',
              color: 'var(--color-text-primary)',
              cursor: 'pointer',
            }}
          >
            <option value="">Todos os status</option>
            {Object.entries(STATUS_MAP).map(([code, { label }]) => (
              <option key={code} value={code}>{label}</option>
            ))}
          </select>
          <span className={s.count}>{filtered.length} resultado(s)</span>
        </div>

        <table className={s.table}>
          <thead className={s.thead}>
            <tr>
              <th>Título</th>
              <th>Aluno</th>
              <th>Orientador</th>
              <th>Tipo</th>
              <th>Semestre</th>
              <th>Status</th>
              <th className={s.right}>Ações</th>
            </tr>
          </thead>
          <tbody className={s.tbody}>
            {loading ? (
              <tr><td colSpan={7} style={{ padding: 0 }}><SkeletonRow cols={7} rows={5} /></td></tr>
            ) : pg.items.length === 0 ? (
              <tr><td colSpan={7}>
                <EmptyState icon={FileText} title="Nenhum TCC encontrado" description="Cadastre o primeiro trabalho usando o botão acima." />
              </td></tr>
            ) : pg.items.map(tcc => {
              const status = STATUS_MAP[String(tcc.status)] ?? { variant: 'neutral', label: tcc.status };
              return (
                <tr key={tcc.id}>
                  <td>
                    <div className={styles.titleCell}>
                      <span className={styles.titleText} title={tcc.titulo}>{tcc.titulo}</span>
                      <span className={styles.meta}>{IDIOMA_MAP[tcc.idioma] ?? tcc.idioma_display ?? tcc.idioma}</span>
                    </div>
                  </td>
                  <td className={s.textSecondary}>{alunoMap[tcc.aluno] ?? '—'}</td>
                  <td className={s.textSecondary}>{profMap[tcc.orientador] ?? '—'}</td>
                  <td><span className={s.textMono}>{TIPO_MAP[tcc.tipo] ?? tcc.tipo_display ?? tcc.tipo}</span></td>
                  <td className={s.textSecondary}>{tcc.semestre_letivo_defesa || '—'}</td>
                  <td><Badge variant={status.variant} dot>{status.label}</Badge></td>
                  <td>
                    <div className={s.actions}>
                      <Button variant="ghost" size="sm" onClick={() => navigate(`/tccs/${tcc.id}`)}><Eye size={14} /> Ver</Button>
                      <Button variant="ghost" size="sm" onClick={() => openEdit(tcc)}><Pencil size={14} /> Editar</Button>
                      {tcc.arquivo && (
                        <a href={tcc.arquivo} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
                          <Button variant="ghost" size="sm"><Download size={14} /> PDF</Button>
                        </a>
                      )}
                      <Button variant="danger" size="sm" onClick={() => setDeleteTarget(tcc)}><Trash2 size={14} /></Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div style={{ padding: '0 var(--space-5)' }}>
          <Pagination {...pg} onPage={pg.goTo} />
        </div>
      </div>

      {/* ----  Modal Criar / Editar ---- */}
      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={selected ? 'Editar TCC' : 'Novo TCC'}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={closeModal}>Cancelar</Button>
            <Button type="submit" form="tcc-form" loading={saving}>
              {selected ? 'Salvar alterações' : 'Cadastrar TCC'}
            </Button>
          </>
        }
      >
        <form id="tcc-form" onSubmit={handleSubmit(onSubmit)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>

            {/* Título */}
            <Input
              label="Título"
              required
              placeholder="Ex: Análise de Algoritmos de Aprendizado…"
              error={errors.titulo?.message}
              {...register('titulo', { required: 'Título é obrigatório' })}
            />

            {/* Tipo / Idioma / Status */}
            <div className={s.formGrid}>
              <Select label="Tipo" required error={errors.tipo?.message}
                {...register('tipo', { required: 'Tipo é obrigatório' })}>
                {Object.entries(TIPO_MAP).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
              </Select>
              <Select label="Idioma" required error={errors.idioma?.message}
                {...register('idioma', { required: 'Idioma é obrigatório' })}>
                {Object.entries(IDIOMA_MAP).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
              </Select>
              <Select label="Status" required error={errors.status?.message}
                {...register('status', { required: 'Status é obrigatório' })}>
                {Object.entries(STATUS_MAP).map(([code, { label }]) => <option key={code} value={code}>{label}</option>)}
              </Select>
              <Input
                label="Semestre Letivo de Defesa"
                placeholder="Ex: 2024/2"
                error={errors.semestre_letivo_defesa?.message}
                {...register('semestre_letivo_defesa')}
              />
            </div>

            {/* Aluno / Orientador / Coorientador */}
            <div className={s.formGrid}>
              <Select label="Aluno" required error={errors.aluno?.message}
                placeholder="Selecione o aluno"
                {...register('aluno', { required: 'Aluno é obrigatório' })}>
                {alunos.map(a => <option key={a.id} value={a.id}>{a.nome}</option>)}
              </Select>
              <Select label="Orientador" required error={errors.orientador?.message}
                placeholder="Selecione o orientador"
                {...register('orientador', { required: 'Orientador é obrigatório' })}>
                {profs.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </Select>
              <Select label="Coorientador (opcional)"
                placeholder="Nenhum"
                {...register('coorientador')}>
                <option value="">Nenhum</option>
                {profs.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </Select>
            </div>

            {/* Banca */}
            <div className={s.formGrid}>
              <Select label="Presidente da Banca" required error={errors.presidente?.message}
                placeholder="Selecione o presidente"
                {...register('presidente', { required: 'Presidente é obrigatório' })}>
                {profs.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </Select>
              <Select label="1º Membro da Banca" required error={errors.primeiro_membro?.message}
                placeholder="Selecione o 1º membro"
                {...register('primeiro_membro', { required: '1º membro é obrigatório' })}>
                {profs.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </Select>
              <Select label="2º Membro da Banca" required error={errors.segundo_membro?.message}
                placeholder="Selecione o 2º membro"
                {...register('segundo_membro', { required: '2º membro é obrigatório' })}>
                {profs.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </Select>
            </div>

            {/* Palavras-chave */}
            <Input
              label="Palavras-chave"
              required
              placeholder="Ex: machine learning, redes neurais, python"
              error={errors.palavras_chave?.message}
              {...register('palavras_chave', { required: 'Palavras-chave são obrigatórias' })}
            />

            {/* Resumo */}
            <Textarea
              label="Resumo"
              required
              placeholder="Escreva um resumo do trabalho…"
              rows={5}
              error={errors.resumo?.message}
              {...register('resumo', { required: 'Resumo é obrigatório' })}
            />

            {/* Upload de PDF */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <label style={{ fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-medium)', color: 'var(--color-text-primary)' }}>
                Arquivo PDF
              </label>
              {selected?.arquivo && (
                <a
                  href={selected.arquivo}
                  target="_blank"
                  rel="noreferrer"
                  style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-primary-600)', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <Download size={12} /> PDF atual já enviado - clique para visualizar
                </a>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                style={{
                  fontSize: 'var(--font-size-sm)',
                  color: 'var(--color-text-primary)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  padding: 'var(--space-2) var(--space-3)',
                  background: 'var(--color-surface)',
                  cursor: 'pointer',
                  width: '100%',
                }}
              />
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)' }}>
                {selected ? 'Deixe em branco para manter o arquivo atual.' : 'Opcional - envie o PDF do trabalho.'}
              </span>
            </div>
          </div>
        </form>
      </Modal>

      {/* ---- Confirm Delete ---- */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Excluir TCC"
        message={`Tem certeza que deseja excluir o TCC "${deleteTarget?.titulo}"? Esta ação não pode ser desfeita.`}
        confirmLabel="Sim, excluir"
      />
    </div>
  );
}
