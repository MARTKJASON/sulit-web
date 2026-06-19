/**
 * Toast notifications (client). useToast() returns a push function; toasts
 * auto-dismiss. Mounted once near the app root.
 */
'use client';

import { createContext, useCallback, useContext, useState } from 'react';

type Kind = 'success' | 'error';
type Toast = { id: number; msg: string; kind: Kind };
type Push = (msg: string, kind?: Kind) => void;

const ToastCtx = createContext<Push>(() => {});
export function useToast(): Push {
  return useContext(ToastCtx);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const push = useCallback<Push>((msg, kind = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-4 right-4 z-[200] flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`glass reveal rounded-xl px-4 py-2.5 text-sm font-medium shadow-lg ${
              t.kind === 'success' ? 'text-emerald-800' : 'text-rose-800'
            }`}
          >
            {t.kind === 'success' ? '✅' : '⚠️'} {t.msg}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
