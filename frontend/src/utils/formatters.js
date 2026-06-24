/**
 * Formata uma data ISO (YYYY-MM-DD ou ISO string) para PT-BR.
 */
export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (isNaN(date.getTime())) return value;
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * Trunca um texto para o máximo de caracteres especificado.
 */
export function truncate(text, max = 80) {
  if (!text) return '';
  return text.length > max ? text.slice(0, max) + '...' : text;
}

/**
 * Retorna as iniciais de um nome (até 2 letras).
 */
export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

/**
 * Mapeia o valor de status do TCC para label legível.
 */
export const STATUS_LABELS = {
  '0': 'Em Elaboração',
  '1': 'Enviado',
  '2': 'Aprovado',
  '3': 'Reprovado',
};

export const TIPO_LABELS = {
  MONOGRAFIA:        'Monografia',
  RELATORIO_ESTAGIO: 'Relatório de Estágio',
  RELATORIO_TECNICO: 'Relatório Técnico',
  ARTIGO:            'Artigo',
};

export const IDIOMA_LABELS = {
  PT: 'Português',
  EN: 'Inglês',
};

export const SEMESTRES = [
  '2020/1','2020/2','2021/1','2021/2',
  '2022/1','2022/2','2023/1','2023/2',
  '2024/1','2024/2','2025/1','2025/2',
  '2026/1',
];
