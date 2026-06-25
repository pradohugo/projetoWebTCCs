import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Calendar, User, GraduationCap, Tag,
  FileText, Paperclip, Download, ArrowLeft,
} from 'lucide-react';
import tccService       from '../../services/tccService';
import professorService from '../../services/professorService';
import alunoService     from '../../services/alunoService';
import { useToast }     from '../../hooks/useToast';
import Badge    from '../../components/ui/Badge';
import Button   from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import styles from './TCCs.module.css';

const STATUS_MAP = {
  '0': { variant: 'neutral',  label: 'Em Elaboração' },
  '1': { variant: 'info',     label: 'Enviado' },
  '2': { variant: 'success',  label: 'Aprovado' },
  '3': { variant: 'danger',   label: 'Reprovado' },
};

const TIPO_LABEL = {
  MONOGRAFIA: 'Monografia',
  RELATORIO_ESTAGIO: 'Relatório de Estágio',
  RELATORIO_TECNICO: 'Relatório Técnico',
  ARTIGO: 'Artigo',
};

const IDIOMA_LABEL = { PT: 'Português', EN: 'Inglês' };

export default function TCCDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [tcc, setTcc]       = useState(null);
  const [profMap, setProfMap] = useState({});
  const [alunoMap, setAlunoMap] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      tccService.obter(id),
      professorService.listar(),
      alunoService.listar(),
    ])
      .then(([t, profs, alunos]) => {
        setTcc(t);
        setProfMap(Object.fromEntries(profs.map(p => [p.id, p.nome])));
        setAlunoMap(Object.fromEntries(alunos.map(a => [a.id, a.nome])));
      })
      .catch(e => {
        toast.error(e.message);
        navigate('/tccs');
      })
      .finally(() => setLoading(false));
  }, [id]); // eslint-disable-line

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-16)' }}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!tcc) return null;

  const status = STATUS_MAP[String(tcc.status)] ?? { variant: 'neutral', label: tcc.status };
  const keywords = tcc.palavras_chave
    ? tcc.palavras_chave.split(',').map(k => k.trim()).filter(Boolean)
    : [];

  return (
    <div className={styles.detailWrapper}>
      {/* Breadcrumb / Voltar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
        <Link to="/tccs" className={styles.backLink}>
          <ArrowLeft size={16} /> Voltar para TCCs
        </Link>
        <Badge variant={status.variant} dot>{status.label}</Badge>
      </div>

      {/* Título e tipo */}
      <div>
        <h1 style={{
          fontSize: 'var(--font-size-2xl)',
          fontWeight: 'var(--font-weight-bold)',
          color: 'var(--color-text-primary)',
          lineHeight: 'var(--line-height-tight)',
          marginBottom: 'var(--space-2)',
        }}>
          {tcc.titulo}
        </h1>
        <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap', alignItems: 'center' }}>
          <Badge variant="info">{TIPO_LABEL[tcc.tipo] ?? tcc.tipo_display ?? tcc.tipo}</Badge>
          <Badge variant="neutral">{IDIOMA_LABEL[tcc.idioma] ?? tcc.idioma_display ?? tcc.idioma}</Badge>
          {tcc.semestre_letivo_defesa && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
              <Calendar size={14} /> {tcc.semestre_letivo_defesa}
            </span>
          )}
        </div>
      </div>

      {/* Informações principais */}
      <div className={styles.detailCard}>
        <div className={styles.detailCardHeader}>
          <User size={18} />
          <span className={styles.detailCardTitle}>Autoria e Orientação</span>
        </div>
        <div className={styles.detailCardBody}>
          <div className={styles.infoGrid}>
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Aluno</span>
              <span className={styles.infoValue}>{alunoMap[tcc.aluno] ?? `ID ${tcc.aluno}`}</span>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Orientador</span>
              <span className={styles.infoValue}>{profMap[tcc.orientador] ?? `ID ${tcc.orientador}`}</span>
            </div>
            {tcc.coorientador && (
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Coorientador</span>
                <span className={styles.infoValue}>{profMap[tcc.coorientador] ?? `ID ${tcc.coorientador}`}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Banca Examinadora */}
      <div className={styles.detailCard}>
        <div className={styles.detailCardHeader}>
          <GraduationCap size={18} />
          <span className={styles.detailCardTitle}>Banca Examinadora</span>
        </div>
        <div className={styles.detailCardBody}>
          <div className={styles.bancaGrid}>
            <div className={styles.bancaCard}>
              <span className={styles.bancaRole}>Presidente</span>
              <span className={styles.bancaName}>{profMap[tcc.presidente] ?? `ID ${tcc.presidente}`}</span>
            </div>
            <div className={styles.bancaCard}>
              <span className={styles.bancaRole}>1º Membro</span>
              <span className={styles.bancaName}>{profMap[tcc.primeiro_membro] ?? `ID ${tcc.primeiro_membro}`}</span>
            </div>
            <div className={styles.bancaCard}>
              <span className={styles.bancaRole}>2º Membro</span>
              <span className={styles.bancaName}>{profMap[tcc.segundo_membro] ?? `ID ${tcc.segundo_membro}`}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Palavras-chave */}
      {keywords.length > 0 && (
        <div className={styles.detailCard}>
          <div className={styles.detailCardHeader}>
            <Tag size={18} />
            <span className={styles.detailCardTitle}>Palavras-chave</span>
          </div>
          <div className={styles.detailCardBody}>
            <div className={styles.keywordsList}>
              {keywords.map((k, i) => (
                <span key={i} className={styles.keyword}>{k}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Resumo */}
      {tcc.resumo && (
        <div className={styles.detailCard}>
          <div className={styles.detailCardHeader}>
            <FileText size={18} />
            <span className={styles.detailCardTitle}>Resumo</span>
          </div>
          <div className={styles.detailCardBody}>
            <p className={styles.resumoText}>{tcc.resumo}</p>
          </div>
        </div>
      )}

      {/* Arquivo */}
      {tcc.arquivo && (
        <div className={styles.detailCard}>
          <div className={styles.detailCardHeader}>
            <Paperclip size={18} />
            <span className={styles.detailCardTitle}>Arquivo</span>
          </div>
          <div className={styles.detailCardBody}>
            <a
              href={tcc.arquivo}
              target="_blank"
              rel="noreferrer"
              style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'var(--color-primary)', fontWeight: 500, fontSize: 'var(--font-size-sm)' }}
            >
              <Download size={14} /> Baixar arquivo do TCC
            </a>
          </div>
        </div>
      )}

      {/* Ações */}
      <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
        <Button variant="secondary" onClick={() => navigate('/tccs')}>
          <ArrowLeft size={16} /> Voltar
        </Button>
      </div>
    </div>
  );
}
