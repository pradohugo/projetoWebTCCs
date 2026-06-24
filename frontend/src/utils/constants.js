// Espelha exatamente os "choices" definidos em core/models.py (TCC)
// para manter o front-end consistente com as regras do back-end.

export const STATUS_CHOICES = [
  { value: '0', label: 'Em Elaboração' },
  { value: '1', label: 'Enviado' },
  { value: '2', label: 'Aprovado' },
  { value: '3', label: 'Reprovado' },
]

export const TIPO_CHOICES = [
  { value: 'MONOGRAFIA', label: 'Monografia' },
  { value: 'RELATORIO_ESTAGIO', label: 'Relatório de Estágio' },
  { value: 'RELATORIO_TECNICO', label: 'Relatório Técnico' },
  { value: 'ARTIGO', label: 'Artigo' },
]

export const IDIOMA_CHOICES = [
  { value: 'PT', label: 'Português' },
  { value: 'EN', label: 'Inglês' },
]

export const SEMESTRE_CHOICES = [
  '2020/1', '2020/2', '2021/1', '2021/2', '2022/1', '2022/2',
  '2023/1', '2023/2', '2024/1', '2024/2', '2025/1', '2025/2', '2026/1',
].map((s) => ({ value: s, label: s }))

// Mapas rápidos value -> label
export const statusLabel = (v) => STATUS_CHOICES.find((s) => s.value === String(v))?.label || v || '—'
export const tipoLabel = (v) => TIPO_CHOICES.find((t) => t.value === v)?.label || v || '—'
export const idiomaLabel = (v) => IDIOMA_CHOICES.find((i) => i.value === v)?.label || v || '—'

// Tom semântico de cada status, usado em badges e gráficos.
// Mantém a paleta azul/cinza como base, com pequenos acentos semânticos
// (verde para aprovado, vermelho para reprovado) — essenciais para leitura
// rápida do status, mas dessaturados para conviver com o resto da UI.
export const statusTone = (v) => {
  switch (String(v)) {
    case '0': return 'neutral'  // Em elaboração — cinza-azulado
    case '1': return 'info'     // Enviado — azul
    case '2': return 'success'  // Aprovado — verde
    case '3': return 'danger'   // Reprovado — vermelho
    default: return 'neutral'
  }
}

// Ordena strings de semestre tipo "2023/2" cronologicamente.
export function compararSemestre(a, b) {
  const parse = (s) => {
    if (!s) return [0, 0]
    const [ano, periodo] = s.split('/')
    return [Number(ano), Number(periodo)]
  }
  const [anoA, periodoA] = parse(a)
  const [anoB, periodoB] = parse(b)
  if (anoA !== anoB) return anoA - anoB
  return periodoA - periodoB
}

export function formatarMatricula(m) {
  return m || '—'
}
