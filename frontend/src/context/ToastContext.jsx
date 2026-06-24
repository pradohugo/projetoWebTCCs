import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react'

const ToastContext = createContext(null)
let nextId = 1

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const remove = useCallback((id) => {
    setToasts((t) => t.filter((toast) => toast.id !== id))
  }, [])

  const push = useCallback((tipo, mensagem, duracao = 4500) => {
    const id = nextId++
    setToasts((t) => [...t, { id, tipo, mensagem }])
    if (duracao) setTimeout(() => remove(id), duracao)
    return id
  }, [remove])

  const toast = useMemo(
    () => ({
      success: (msg) => push('success', msg),
      error: (msg) => push('error', msg),
      info: (msg) => push('info', msg),
      remove,
    }),
    [push, remove]
  )

  const icones = { success: CheckCircle2, error: AlertTriangle, info: Info }

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="toast-stack" role="status" aria-live="polite">
        {toasts.map((t) => {
          const Icone = icones[t.tipo] || Info
          return (
            <div key={t.id} className={`toast toast--${t.tipo}`}>
              <Icone size={18} aria-hidden="true" />
              <span className="toast__msg">{t.mensagem}</span>
              <button
                className="toast__close"
                onClick={() => remove(t.id)}
                aria-label="Fechar notificação"
              >
                <X size={14} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast deve ser usado dentro de ToastProvider')
  return ctx
}
