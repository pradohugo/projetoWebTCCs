import { useState, useMemo } from 'react';

/**
 * Hook simples de paginação no cliente.
 * @param {Array} data - array completo de itens
 * @param {number} pageSize - itens por página
 */
export function usePagination(data = [], pageSize = 10) {
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(data.length / pageSize));

  // Garante que a página atual está dentro dos limites
  const safePage = Math.min(page, totalPages);

  const items = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return data.slice(start, start + pageSize);
  }, [data, safePage, pageSize]);

  const goTo    = (p) => setPage(Math.min(Math.max(1, p), totalPages));
  const next    = ()  => goTo(safePage + 1);
  const prev    = ()  => goTo(safePage - 1);
  const first   = ()  => goTo(1);
  const last    = ()  => goTo(totalPages);

  // Resetar para página 1 quando os dados mudam
  const reset   = ()  => setPage(1);

  return {
    items,
    page: safePage,
    totalPages,
    total: data.length,
    pageSize,
    goTo,
    next,
    prev,
    first,
    last,
    reset,
    hasNext: safePage < totalPages,
    hasPrev: safePage > 1,
  };
}
