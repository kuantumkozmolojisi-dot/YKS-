import React, { useEffect, useState } from 'react';

/** İki dokunuşla onaylanan eylem (silme, şikayet). */
export const ConfirmButton: React.FC<{
  onConfirm: () => void;
  label: string;
  confirmLabel: string;
  className?: string;
  children: React.ReactNode;
}> = ({ onConfirm, label, confirmLabel, className = '', children }) => {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const id = window.setTimeout(() => setArmed(false), 4000);
    return () => window.clearTimeout(id);
  }, [armed]);
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => {
        if (armed) onConfirm();
        setArmed(!armed);
      }}
      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${armed ? 'bg-rose-600 text-white' : 'text-stone-500 dark:text-slate-400 hover:text-rose-600'} ${className}`}
    >
      {children}
      {armed && confirmLabel}
    </button>
  );
};
