import styles from './SkeletonRow.module.css';

export default function SkeletonRow({ cols = 4, rows = 5 }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className={styles.row}>
          {Array.from({ length: cols }).map((_, j) => (
            <div
              key={j}
              className={[styles.cell, j === cols - 1 ? styles.short : ''].filter(Boolean).join(' ')}
            />
          ))}
        </div>
      ))}
    </>
  );
}
