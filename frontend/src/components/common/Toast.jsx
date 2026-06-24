import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import styles from './Toast.module.css';

const ICONS = {
  success: CheckCircle2,
  error:   XCircle,
  warning: AlertTriangle,
  info:    Info,
};

export default function Toast({ id, message, type = 'info', onClose }) {
  const Icon = ICONS[type] ?? Info;
  return (
    <div className={[styles.toast, styles[type]].join(' ')} role="alert">
      <span className={styles.icon}>
        <Icon size={16} strokeWidth={2} />
      </span>
      <div className={styles.content}>
        <p className={styles.message}>{message}</p>
      </div>
      <button className={styles.closeBtn} onClick={() => onClose(id)} aria-label="Fechar notificação">
        <X size={14} strokeWidth={2.5} />
      </button>
    </div>
  );
}
