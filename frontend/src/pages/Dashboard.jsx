import { useEffect, useMemo, useState } from 'react'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  AreaChart, Area, PieChart, Pie, Cell,
} from 'recharts'
import {
  FileText, CheckCircle2, Clock, XCircle, GraduationCap, Globe2,
} from 'lucide-react'
import { tccsApi } from '../api/client.js'
import { compararSemestre } from '../utils/constants.js'
import { PageLoading, EmptyState } from '../components/ui.jsx'

const COLORS = {
  blue: '#2f6fef',
  sky: '#29b3ef',
  slate: '#8a97ab',
  success: '#2fa876',
  warning: '#d99a2b',
  danger: '#e0596a',
}
const AXIS_COLOR = '#8a97ab'
const GRID_COLOR = 'rgba(138, 151, 171, 0.25)'

const tooltipStyle = {
  background: 'var(--glass-bg-strong)',
  border: '1px solid var(--glass-border)',
  borderRadius: '12px',
  fontSize: '0.8rem',
  backdropFilter: 'blur(12px)',
  color: 'var(--text-primary)',
  boxShadow: 'var(--shadow-md)',
}

function topEntries(obj = {}, n) {
  return Object.entries(obj)
    .filter(([k]) => k && k !== 'null' && k !== 'undefined')
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [erro, setErro] = useState(null)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    tccsApi.estatisticas()
      .then(setStats)
      .catch((e) => setErro(e?.message || 'Não foi possível carregar as estatísticas.'))
      .finally(() => setCarregando(false))
  }, [])

  if (carregando) return <PageLoading />
  if (erro || !stats) {
    return (
      <div className="glass">
        <EmptyState title="Não foi possível carregar o painel" text={erro || 'Verifique se a API Django está em execução.'} />
      </div>
    )
  }

  return <DashboardContent stats={stats} />
}

function DashboardContent({ stats }) {
  const total = stats.total_geral || 0
  const porStatus = stats.por_status || {}
  const aprovados = porStatus['Aprovado'] || 0
  const reprovados = porStatus['Reprovado'] || 0
  const emElaboracao = porStatus['Em Elaboração'] || 0
  const enviados = porStatus['Enviado'] || 0
  const pctAprovados = total ? Math.round((aprovados / total) * 100) : 0

  const statusOrdem = [
    { key: 'Em Elaboração', color: COLORS.slate },
    { key: 'Enviado', color: COLORS.blue },
    { key: 'Aprovado', color: COLORS.success },
    { key: 'Reprovado', color: COLORS.danger },
  ]

  const dadosCurso = useMemo(() => topEntries(stats.por_curso, 8).map(([nome, total]) => ({ nome, total })), [stats])
  const dadosSemestre = useMemo(
    () => Object.entries(stats.por_semestre || {})
      .sort((a, b) => compararSemestre(a[0], b[0]))
      .map(([semestre, total]) => ({ semestre, total })),
    [stats]
  )
  const topOrientadores = useMemo(() => topEntries(stats.por_orientador, 5), [stats])
  const maiorOrientador = topOrientadores[0]?.[1] || 1
  const dadosIdioma = useMemo(
    () => Object.entries(stats.por_idioma || {}).map(([nome, total]) => ({ nome, total })),
    [stats]
  )

  const raio = 64
  const circ = 2 * Math.PI * raio

  return (
    <div className="col gap-4">
      <div className="page__header">
        <div>
          <div className="page__eyebrow">Visão geral</div>
          <h1 className="page__title">Painel de TCCs</h1>
          <p className="page__subtitle">Acompanhe em tempo real o andamento dos Trabalhos de Conclusão de Curso cadastrados no sistema.</p>
        </div>
      </div>

      {/* Linha 1 — cards de estatística */}
      <div className="grid grid-4">
        <StatCard icon={FileText} tone="info" label="Total de TCCs" value={total} />
        <StatCard icon={Clock} tone="neutral" label="Em elaboração" value={emElaboracao} />
        <StatCard icon={CheckCircle2} tone="success" label="Aprovados" value={aprovados} />
        <StatCard icon={XCircle} tone="danger" label="Reprovados" value={reprovados} />
      </div>

      {/* Linha 2 — anel de aprovação + TCCs por curso */}
      <div className="grid grid-2">
        <div className="glass approval-ring-card">
          <div className="approval-ring">
            <svg viewBox="0 0 160 160">
              <defs>
                <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={COLORS.sky} />
                  <stop offset="100%" stopColor={COLORS.blue} />
                </linearGradient>
              </defs>
              <circle className="approval-ring__bg" cx="80" cy="80" r={raio} />
              <circle
                className="approval-ring__fg"
                cx="80" cy="80" r={raio}
                strokeDasharray={circ}
                strokeDashoffset={circ - (circ * pctAprovados) / 100}
              />
            </svg>
            <div className="approval-ring__center">
              <span className="approval-ring__pct">{pctAprovados}%</span>
              <span className="approval-ring__pct-label">aprovados</span>
            </div>
          </div>
          <div className="approval-ring-card__legend">
            <div className="panel-title" style={{ marginBottom: '0.3rem' }}>Distribuição por status</div>
            {statusOrdem.map(({ key, color }) => (
              <div className="legend-item" key={key}>
                <span className="legend-dot" style={{ background: color }} />
                <span className="legend-item__label">{key}</span>
                <span className="legend-item__value">{porStatus[key] || 0}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass chart-card">
          <div className="chart-card__head">
            <div>
              <div className="chart-card__title">TCCs por curso</div>
              <div className="chart-card__sub">Volume total de trabalhos por curso de graduação</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={dadosCurso} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} horizontal={false} />
              <XAxis type="number" tick={{ fill: AXIS_COLOR, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <YAxis
                type="category" dataKey="nome" width={150}
                tick={{ fill: AXIS_COLOR, fontSize: 11 }} axisLine={false} tickLine={false}
              />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(47, 111, 239, 0.08)' }} />
              <Bar dataKey="total" radius={[0, 8, 8, 0]} fill={COLORS.blue} maxBarSize={22} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Linha 3 — evolução por semestre + top orientadores */}
      <div className="grid grid-2">
        <div className="glass chart-card">
          <div className="chart-card__head">
            <div>
              <div className="chart-card__title">Evolução por semestre</div>
              <div className="chart-card__sub">Quantidade de defesas registradas por semestre letivo</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={230}>
            <AreaChart data={dadosSemestre} margin={{ left: -16, right: 8 }}>
              <defs>
                <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COLORS.sky} stopOpacity={0.45} />
                  <stop offset="100%" stopColor={COLORS.sky} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} vertical={false} />
              <XAxis dataKey="semestre" tick={{ fill: AXIS_COLOR, fontSize: 10 }} axisLine={false} tickLine={false} interval={1} />
              <YAxis tick={{ fill: AXIS_COLOR, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="total" stroke={COLORS.blue} strokeWidth={2.5} fill="url(#areaFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="glass chart-card">
          <div className="chart-card__head">
            <div>
              <div className="chart-card__title">Top orientadores</div>
              <div className="chart-card__sub">Professores com mais TCCs orientados</div>
            </div>
            <GraduationCap size={18} className="text-faint" />
          </div>
          {topOrientadores.length === 0 ? (
            <EmptyState title="Sem dados ainda" text="Nenhum TCC com orientador cadastrado." />
          ) : (
            <div className="top-list">
              {topOrientadores.map(([nome, total], i) => (
                <div className="top-list__item" key={nome}>
                  <span className="top-list__rank">{i + 1}</span>
                  <div className="top-list__body">
                    <div className="top-list__name">{nome}</div>
                    <div className="top-list__bar-track">
                      <div className="top-list__bar-fill" style={{ width: `${(total / maiorOrientador) * 100}%` }} />
                    </div>
                  </div>
                  <span className="top-list__count">{total}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Linha 4 — tipo e idioma */}
      <div className="grid grid-2">
        <div className="glass chart-card">
          <div className="chart-card__head">
            <div>
              <div className="chart-card__title">TCCs por tipo</div>
              <div className="chart-card__sub">Monografia, relatório de estágio, relatório técnico ou artigo</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={Object.entries(stats.por_tipo || {}).map(([nome, total]) => ({ nome, total }))} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} vertical={false} />
              <XAxis dataKey="nome" tick={{ fill: AXIS_COLOR, fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: AXIS_COLOR, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(47, 111, 239, 0.08)' }} />
              <Bar dataKey="total" radius={[8, 8, 0, 0]} fill={COLORS.sky} maxBarSize={46} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass chart-card">
          <div className="chart-card__head">
            <div>
              <div className="chart-card__title">Idioma</div>
              <div className="chart-card__sub">Proporção de trabalhos por idioma de redação</div>
            </div>
            <Globe2 size={18} className="text-faint" />
          </div>
          <div className="row" style={{ gap: '1.5rem' }}>
            <ResponsiveContainer width={140} height={140}>
              <PieChart>
                <Pie
                  data={dadosIdioma} dataKey="total" nameKey="nome"
                  innerRadius={42} outerRadius={62} paddingAngle={3} stroke="none"
                >
                  {dadosIdioma.map((_, i) => (
                    <Cell key={i} fill={i === 0 ? COLORS.blue : COLORS.sky} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
            <div className="col gap-2">
              {dadosIdioma.map((d, i) => (
                <div className="legend-item" key={d.nome}>
                  <span className="legend-dot" style={{ background: i === 0 ? COLORS.blue : COLORS.sky }} />
                  <span className="legend-item__label">{d.nome}</span>
                  <span className="legend-item__value">{d.total}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  function StatCard({ icon: Icon, tone, label, value }) {
    return (
      <div className="glass stat-card">
        <div className="stat-card__top">
          <span className="stat-card__icon" style={{ background: `var(--accent-soft)`, color: 'var(--accent-strong)' }}>
            <Icon size={18} />
          </span>
        </div>
        <span className="stat-card__value">{value}</span>
        <span className="stat-card__label">{label}</span>
      </div>
    )
  }
}
