import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import tccService     from '../../services/tccService';
import alunoService   from '../../services/alunoService';
import professorService from '../../services/professorService';
import cursoService   from '../../services/cursoService';
import StatCard       from '../../components/ui/StatCard';
import PageHeader     from '../../components/ui/PageHeader';
import Badge          from '../../components/ui/Badge';
import SkeletonRow    from '../../components/common/SkeletonRow';
import { STATUS_LABELS, TIPO_LABELS } from '../../utils/formatters';
import styles from './Dashboard.module.css';

const STATUS_VARIANT = { '0': 'neutral', '1': 'info', '2': 'success', '3': 'danger' };

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [counts, setCounts] = useState({ tccs: 0, alunos: 0, professores: 0, cursos: 0 });
  const [recentTccs, setRecentTccs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);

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
          tccs:       tccs.length,
          alunos:     alunos.length,
          professores:professores.length,
          cursos:     cursos.length,
        });
        // Últimos 8 TCCs (do fim do array)
        setRecentTccs([...tccs].reverse().slice(0, 8));
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, []);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Visão geral do sistema de Gestão de TCCs"
      />

      {error && (
        <div className={styles.errorBox}>
          ⚠️ Não foi possível carregar os dados: {error}
        </div>
      )}

      {/* Cards de estatísticas */}
      <div className={styles.statsGrid}>
        <StatCard icon="📋" label="TCCs Cadastrados"    value={loading ? '…' : counts.tccs}       color="primary" />
        <StatCard icon="🎓" label="Alunos"              value={loading ? '…' : counts.alunos}     color="info"    />
        <StatCard icon="👨‍🏫" label="Professores"       value={loading ? '…' : counts.professores} color="success" />
        <StatCard icon="📚" label="Cursos"              value={loading ? '…' : counts.cursos}     color="warning" />
        {stats && (
          <>
            <StatCard
              icon="✅"
              label="TCCs Aprovados"
              value={stats.por_status?.['Aprovado'] ?? 0}
              color="success"
            />
            <StatCard
              icon="📝"
              label="Em Elaboração"
              value={stats.por_status?.['Em Elaboração'] ?? 0}
              color="neutral"
            />
            <StatCard
              icon="📤"
              label="Enviados"
              value={stats.por_status?.['Enviado'] ?? 0}
              color="info"
            />
            <StatCard
              icon="❌"
              label="Reprovados"
              value={stats.por_status?.['Reprovado'] ?? 0}
              color="danger"
            />
          </>
        )}
      </div>

      {/* Tabela TCCs recentes */}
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
