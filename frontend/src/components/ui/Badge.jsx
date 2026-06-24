import styles from './Badge.module.css';

/**
 * @param {'success'|'danger'|'warning'|'info'|'neutral'|'primary'} variant
 */
export default function Badge({ children, variant = 'neutral', dot = false }) {
  return (
    <span className={[styles.badge, styles[variant]].join(' ')}>
      {dot && <span className={styles.dot} />}
      {children}
    </span>
  );
}
