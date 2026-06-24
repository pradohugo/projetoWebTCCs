import { createPortal } from 'react-dom';
import { useContext } from 'react';
import { ToastContext } from '../../contexts/ToastContext';
import Toast from './Toast';

const containerStyle = {
  position: 'fixed',
  bottom: '24px',
  right: '24px',
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
  zIndex: 'var(--z-toast)',
  pointerEvents: 'none',
};

export default function ToastContainer() {
  const { toasts, remove } = useContext(ToastContext);

  if (!toasts.length) return null;

  return createPortal(
    <div style={containerStyle} aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} style={{ pointerEvents: 'all' }}>
          <Toast {...t} onClose={remove} />
        </div>
      ))}
    </div>,
    document.body
  );
}
