import styles from './StatCard.module.css';

/**
 * @param {React.ComponentType} icon  — componente Lucide (ex: FileText)
 * @param {'primary'|'success'|'warning'|'info'|'danger'} color
 */
export default function StatCard({ icon: Icon, label, value, sublabel, color = 'primary', trend }) {
  return (
    <div className={[styles.card, styles[color]].join(' ')}>
      <div className={styles.header}>
        <div className={styles.icon}>
          {Icon && <Icon size={22} strokeWidth={1.75} />}
        </div>
        {trend && <span className={styles.trend}>{trend}</span>}
      </div>
      <div>
        <div className={styles.value}>{value ?? '—'}</div>
        <div className={styles.label}>{label}</div>
        {sublabel && <div className={styles.sublabel}>{sublabel}</div>}
      </div>
    </div>
  );
}
