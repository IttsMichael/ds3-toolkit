import { createContext } from 'preact';
import { useContext, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { CheckIcon, WarningIcon } from './Icons';

interface ToastItem {
  id: number;
  message: string;
  kind: 'info' | 'error';
}

interface ToastContextValue {
  push: (message: string, kind?: 'info' | 'error') => void;
}

const ToastContext = createContext<ToastContextValue>({ push: () => {} });

let nextToastId = 1;

export function ToastProvider({ children }: { children: ComponentChildren }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const push = (message: string, kind: 'info' | 'error' = 'info') => {
    const id = nextToastId++;
    setToasts((prev) => [...prev.slice(-2), { id, message, kind }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  };

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div class="toast-container" aria-live="polite" aria-atomic="true">
        {toasts.map((t) => (
          <div key={t.id} class={`toast ${t.kind === 'error' ? 'error' : ''}`} role="status">
            {t.kind === 'error' ? <WarningIcon size={14} /> : <CheckIcon size={14} />}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
