import styles from './Toast.module.css';

const ICONS = {
  success: '✅',
  error:   '❌',
  warning: '⚠️',
  info:    'ℹ️',
};

export default function Toast({ id, message, type = 'info', onClose }) {
  return (
    <div className={[styles.toast, styles[type]].join(' ')} role="alert">
      <span className={styles.icon}>{ICONS[type]}</span>
      <div className={styles.content}>
        <p className={styles.message}>{message}</p>
      </div>
      <button className={styles.closeBtn} onClick={() => onClose(id)} aria-label="Fechar notificação">
        ✕
      </button>
    </div>
  );
}
