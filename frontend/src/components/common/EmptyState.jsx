import { InboxIcon } from 'lucide-react';
import styles from './EmptyState.module.css';

export default function EmptyState({
  icon: Icon = InboxIcon,
  title = 'Nenhum registro encontrado',
  description,
  action,
}) {
  return (
    <div className={styles.empty}>
      <div className={styles.icon}>
        <Icon size={40} strokeWidth={1.25} />
      </div>
      <h3 className={styles.title}>{title}</h3>
      {description && <p className={styles.description}>{description}</p>}
      {action}
    </div>
  );
}
