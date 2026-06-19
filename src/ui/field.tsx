/**
 * Premium fintech form fields (client): glass containers, green focus glow,
 * inline icons, and a chip selector. Used inside dashboard modals.
 */
'use client';

import { useState } from 'react';

const box =
  'mt-1 flex items-center gap-2 rounded-xl border border-white/60 bg-white/80 px-3 shadow-inner transition focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-300';
const inputCls = 'w-full bg-transparent py-2.5 text-sm outline-none placeholder:text-emerald-900/30';

export function Field({
  label,
  icon,
  name,
  type = 'text',
  required,
  placeholder,
  defaultValue,
  step,
  min,
}: {
  label: string;
  icon?: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  defaultValue?: string;
  step?: string;
  min?: string;
}) {
  return (
    <label className="block text-sm text-emerald-900/70">
      {label}
      <span className={box}>
        {icon && <span className="text-base">{icon}</span>}
        <input
          name={name}
          type={type}
          required={required}
          placeholder={placeholder}
          defaultValue={defaultValue}
          step={step}
          min={min}
          className={inputCls}
        />
      </span>
    </label>
  );
}

/** Big readable ₱ amount field. */
export function AmountField({ name = 'amount' }: { name?: string }) {
  return (
    <label className="block text-sm text-emerald-900/70">
      Amount
      <span className={`${box} !py-1`}>
        <span className="text-2xl font-bold text-emerald-700">₱</span>
        <input
          name={name}
          type="number"
          step="0.01"
          min="0.01"
          required
          placeholder="0.00"
          className="w-full bg-transparent py-1 text-2xl font-bold text-emerald-900 outline-none placeholder:text-emerald-900/20"
        />
      </span>
    </label>
  );
}

export type Option = { value: string; label: string };

/** Selectable chips backed by a hidden input. */
export function ChipSelect({
  label,
  name,
  options,
  defaultValue,
}: {
  label: string;
  name: string;
  options: ReadonlyArray<Option>;
  defaultValue?: string;
}) {
  const [value, setValue] = useState(defaultValue ?? options[0]?.value ?? '');
  return (
    <div className="text-sm text-emerald-900/70">
      {label}
      <input type="hidden" name={name} value={value} />
      <div className="mt-1.5 flex flex-wrap gap-2">
        {options.map((o) => {
          const active = o.value === value;
          return (
            <button
              type="button"
              key={o.value}
              onClick={() => setValue(o.value)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                active
                  ? 'bg-emerald-600 text-white shadow'
                  : 'border border-emerald-200 bg-white/70 text-emerald-800 hover:bg-emerald-50'
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
