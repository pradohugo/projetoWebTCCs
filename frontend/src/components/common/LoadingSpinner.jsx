import styles from './LoadingSpinner.module.css';

export default function LoadingSpinner({ size = 'md', label = 'Carregando...' }) {
  return (
    <div className={styles.wrapper} role="status" aria-label={label}>
      <div className={[styles.spinner, size !== 'md' ? styles[size] : ''].filter(Boolean).join(' ')} />
      {label && <span className={styles.label}>{label}</span>}
    </div>
  );
}
