import styles from './Pagination.module.css';

function getPages(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = [];
  pages.push(1);
  if (current > 3) pages.push('...');
  for (let p = Math.max(2, current - 1); p <= Math.min(total - 1, current + 1); p++) {
    pages.push(p);
  }
  if (current < total - 2) pages.push('...');
  pages.push(total);
  return pages;
}

export default function Pagination({ page, totalPages, total, pageSize, onPage }) {
  if (totalPages <= 1) return null;

  const pages = getPages(page, totalPages);
  const start = (page - 1) * pageSize + 1;
  const end   = Math.min(page * pageSize, total);

  return (
    <div className={styles.pagination}>
      <span className={styles.info}>
        Mostrando {start}–{end} de {total} registros
      </span>
      <div className={styles.controls}>
        <button
          className={styles.btn}
          onClick={() => onPage(1)}
          disabled={page === 1}
          aria-label="Primeira página"
        >«</button>
        <button
          className={styles.btn}
          onClick={() => onPage(page - 1)}
          disabled={page === 1}
          aria-label="Página anterior"
        >‹</button>

        {pages.map((p, i) =>
          p === '...' ? (
            <span key={`e${i}`} className={styles.ellipsis}>…</span>
          ) : (
            <button
              key={p}
              className={[styles.btn, p === page ? styles.active : ''].filter(Boolean).join(' ')}
              onClick={() => onPage(p)}
              aria-label={`Página ${p}`}
              aria-current={p === page ? 'page' : undefined}
            >
              {p}
            </button>
          )
        )}

        <button
          className={styles.btn}
          onClick={() => onPage(page + 1)}
          disabled={page === totalPages}
          aria-label="Próxima página"
        >›</button>
        <button
          className={styles.btn}
          onClick={() => onPage(totalPages)}
          disabled={page === totalPages}
          aria-label="Última página"
        >»</button>
      </div>
    </div>
  );
}
