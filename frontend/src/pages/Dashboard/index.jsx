import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText, GraduationCap, Users, BookOpen,
  CheckCircle, PenLine, Send, XCircle, AlertCircle,
} from 'lucide-react';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import tccService      from '../../services/tccService';
import alunoService    from '../../services/alunoService';
import professorService from '../../services/professorService';
import cursoService    from '../../services/cursoService';
import StatCard        from '../../components/ui/StatCard';
import PageHeader      from '../../components/ui/PageHeader';
import Badge           from '../../components/ui/Badge';
import SkeletonRow     from '../../components/common/SkeletonRow';
import { STATUS_LABELS, TIPO_LABELS } from '../../utils/formatters';
import styles from './Dashboard.module.css';


const STATUS_VARIANT = { '0': 'neutral', '1': 'info', '2': 'success', '3': 'danger' };

const CHART_COLORS = ['#6366f1', '#22d3ee', '#a3e635', '#f472b6', '#fb923c', '#facc15', '#34d399'];

/** Converte { key: count } → [{ name, value }] */
function objToData(obj = {}) {
  return Object.entries(obj).map(([name, value]) => ({ name, value }));
}

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: '8px',
      padding: '8px 12px',
      fontSize: '13px',
      color: 'var(--color-text-primary)',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    }}>
      <strong>{payload[0].name}</strong>: {payload[0].value}
    </div>
  );
};

export default function Dashboard() {
  const [stats, setStats]       = useState(null);
  const [counts, setCounts]     = useState({ tccs: 0, alunos: 0, professores: 0, cursos: 0 });
  const [recentTccs, setRecentTccs] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    Promise.all([
      tccService.estatisticas(),
      tccService.listar(),
      alunoService.listar(),
      professorService.listar(),
      cursoService.listar(),
    ])
      .then(([estatisticas, tccs, alunos, professores, cursos]) => {
        if (cancelled) return;
        setStats(estatisticas);
        setCounts({
          tccs:        tccs.length,
          alunos:      alunos.length,
          professores: professores.length,
          cursos:      cursos.length,
        });
        setRecentTccs([...tccs].reverse().slice(0, 8));
      })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, []);

  /* Dados dos gráficos derivados de stats */
  const statusData   = stats ? objToData(stats.por_status)   : [];
  const tipoData     = stats ? objToData(stats.por_tipo)     : [];
  const semestreData = stats ? objToData(stats.por_semestre) : [];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Visão geral do sistema de Gestão de TCCs"
      />

      {error && (
        <div className={styles.errorBox}>
          <AlertCircle size={16} style={{ flexShrink: 0 }} />
          Não foi possível carregar os dados: {error}
        </div>
      )}

      {/* Cards de estatísticas */}
      <div className={styles.statsGrid}>
        <StatCard icon={FileText}       label="TCCs Cadastrados" value={loading ? '…' : counts.tccs}        color="primary" />
        <StatCard icon={GraduationCap}  label="Alunos"           value={loading ? '…' : counts.alunos}      color="info"    />
        <StatCard icon={Users}          label="Professores"       value={loading ? '…' : counts.professores} color="success" />
        <StatCard icon={BookOpen}       label="Cursos"            value={loading ? '…' : counts.cursos}      color="warning" />
        {stats && (
          <>
            <StatCard icon={CheckCircle} label="TCCs Aprovados"  value={stats.por_status?.['Aprovado']      ?? 0} color="success" />
            <StatCard icon={PenLine}     label="Em Elaboração"   value={stats.por_status?.['Em Elaboração'] ?? 0} color="neutral" />
            <StatCard icon={Send}        label="Enviados"         value={stats.por_status?.['Enviado']       ?? 0} color="info"    />
            <StatCard icon={XCircle}     label="Reprovados"       value={stats.por_status?.['Reprovado']     ?? 0} color="danger"  />
          </>
        )}
      </div>

      {/* ── Gráficos ──────────────────────────────────────── */}
      <div className={styles.chartsGrid}>

        {/* Pizza — Distribuição por Status */}
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Distribuição por Status</h3>
          {statusData.length === 0 ? (
            <div className={styles.chartEmpty}>Sem dados</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%" cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {statusData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Barras — TCCs por Tipo */}
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>TCCs por Tipo</h3>
          {tipoData.length === 0 ? (
            <div className={styles.chartEmpty}>Sem dados</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={tipoData} layout="vertical" margin={{ left: 8, right: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 12, fill: 'var(--color-text-tertiary)' }} />
                <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 12, fill: 'var(--color-text-secondary)' }} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--color-surface-2)' }} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                  {tipoData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Barras — TCCs por Semestre */}
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>TCCs por Semestre</h3>
          {semestreData.length === 0 ? (
            <div className={styles.chartEmpty}>Sem dados</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={semestreData} margin={{ left: 8, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--color-text-tertiary)' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--color-text-tertiary)' }} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--color-surface-2)' }} />
                <Bar dataKey="value" fill={CHART_COLORS[0]} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

      </div>

      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Últimos TCCs Cadastrados</h2>
          <Link to="/tccs">
            <span className={styles.sectionBadge}>Ver todos →</span>
          </Link>
        </div>
        <table className={styles.table}>
          <thead className={styles.thead}>
            <tr>
              <th>Título</th>
              <th>Tipo</th>
              <th>Status</th>
              <th>Semestre</th>
            </tr>
          </thead>
          <tbody className={styles.tbody}>
            {loading ? (
              <tr>
                <td colSpan={4} style={{ padding: 0 }}>
                  <SkeletonRow cols={4} rows={6} />
                </td>
              </tr>
            ) : recentTccs.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', padding: '32px', color: 'var(--color-text-tertiary)' }}>
                  Nenhum TCC cadastrado ainda.
                </td>
              </tr>
            ) : (
              recentTccs.map((tcc) => (
                <tr key={tcc.id}>
                  <td>
                    <Link to={`/tccs/${tcc.id}`} style={{ color: 'var(--color-primary-600)', textDecoration: 'none', fontWeight: 500 }}>
                      <div className={styles.tccTitle}>{tcc.titulo}</div>
                    </Link>
                  </td>
                  <td><Badge variant="neutral">{TIPO_LABELS[tcc.tipo] ?? tcc.tipo}</Badge></td>
                  <td>
                    <Badge variant={STATUS_VARIANT[tcc.status] ?? 'neutral'} dot>
                      {STATUS_LABELS[tcc.status] ?? tcc.status}
                    </Badge>
                  </td>
                  <td style={{ color: 'var(--color-text-secondary)' }}>
                    {tcc.semestre_letivo_defesa ?? '—'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
