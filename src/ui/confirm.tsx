/**
 * Confirmation dialog (client). useConfirm() returns an async function that
 * resolves true/false. Mounted once near the app root; renders via Modal.
 */
'use client';

import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Modal } from './modal';

type Opts = { title?: string; message: string; confirmLabel?: string };
type Confirm = (o: Opts) => Promise<boolean>;

const ConfirmCtx = createContext<Confirm>(async () => false);
export function useConfirm(): Confirm {
  return useContext(ConfirmCtx);
}

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [opts, setOpts] = useState<Opts | null>(null);
  const resolver = useRef<((v: boolean) => void) | null>(null);

  const confirm = useCallback<Confirm>(
    (o) =>
      new Promise<boolean>((resolve) => {
        resolver.current = resolve;
        setOpts(o);
      }),
    [],
  );

  const settle = (v: boolean) => {
    resolver.current?.(v);
    resolver.current = null;
    setOpts(null);
  };

  return (
    <ConfirmCtx.Provider value={confirm}>
      {children}
      <Modal open={!!opts} onClose={() => settle(false)} title={opts?.title ?? 'Please confirm'} icon="⚠️">
        <p className="text-sm text-emerald-900/70">{opts?.message}</p>
        <div className="mt-5 flex gap-2">
          <button onClick={() => settle(false)} className="flex-1 rounded-xl border border-emerald-200 bg-white/70 py-2.5 text-sm font-medium text-emerald-800">
            Cancel
          </button>
          <button onClick={() => settle(true)} className="flex-1 rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">
            {opts?.confirmLabel ?? 'Delete'}
          </button>
        </div>
      </Modal>
    </ConfirmCtx.Provider>
  );
}
