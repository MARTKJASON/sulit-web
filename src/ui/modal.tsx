/**
 * Reusable modal (client) — centered glass dialog on desktop, bottom-sheet on
 * mobile. Fade overlay + slide/scale animation, Escape + overlay-tap to close.
 *
 * Rendered via a portal to <body> so the fixed overlay covers the full viewport
 * regardless of transformed ancestors (e.g. the page-transition wrapper).
 */
'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

export function Modal({
  open,
  onClose,
  title,
  icon,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  icon?: string;
  children: React.ReactNode;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Lock body scroll while open.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!mounted) return null;

  return createPortal(
    <div className={`fixed inset-0 z-[100] ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-emerald-950/40 backdrop-blur-sm transition-opacity duration-300 ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        role="dialog"
        aria-modal="true"
        className={`glass absolute inset-x-0 bottom-0 max-h-[92vh] overflow-y-auto rounded-t-3xl p-5 transition-all duration-300 ease-out sm:inset-0 sm:m-auto sm:h-fit sm:max-w-md sm:rounded-3xl ${
          open ? 'translate-y-0 sm:scale-100 sm:opacity-100' : 'translate-y-full sm:translate-y-0 sm:scale-95 sm:opacity-0'
        }`}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-emerald-950">
            {icon && <span className="text-xl">{icon}</span>}
            {title}
          </h2>
          <button onClick={onClose} aria-label="Close" className="rounded-lg px-2 py-1 text-emerald-800/50 hover:text-emerald-900">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
