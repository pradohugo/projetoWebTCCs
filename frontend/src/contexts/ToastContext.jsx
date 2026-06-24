import { createContext, useCallback, useRef, useState } from 'react';

export const ToastContext = createContext(null);

let idCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  // Manter referência para poder limpar toasts via timeout
  const timers = useRef({});

  const remove = useCallback((id) => {
    clearTimeout(timers.current[id]);
    delete timers.current[id];
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = 'info', duration = 4000) => {
      const id = ++idCounter;
      setToasts((prev) => [...prev, { id, message, type }]);

      if (duration > 0) {
        timers.current[id] = setTimeout(() => remove(id), duration);
      }

      return id;
    },
    [remove]
  );

  const success = useCallback(
    (msg, duration) => addToast(msg, 'success', duration),
    [addToast]
  );
  const error = useCallback(
    (msg, duration) => addToast(msg, 'error', duration),
    [addToast]
  );
  const warning = useCallback(
    (msg, duration) => addToast(msg, 'warning', duration),
    [addToast]
  );
  const info = useCallback(
    (msg, duration) => addToast(msg, 'info', duration),
    [addToast]
  );

  return (
    <ToastContext.Provider value={{ toasts, addToast, success, error, warning, info, remove }}>
      {children}
    </ToastContext.Provider>
  );
}
