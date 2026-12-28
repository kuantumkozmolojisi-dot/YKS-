import React, { useEffect, useState } from 'react';
import { getNextYksCountdown } from '../lib/progressStore';

const pad = (n: number) => String(n).padStart(2, '0');

/** YKS'ye kalan süre: gün, saat, dakika ve saniye olarak canlı akar. */
export const LiveCountdown: React.FC = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const c = getNextYksCountdown(now);

  return (
    <div className="relative" role="timer" aria-label={`YKS'ye ${c.days} gün ${c.hours} saat ${c.minutes} dakika kaldı`}>
      <p className="flex items-end gap-3" aria-hidden="true">
        <strong className="font-display font-extrabold tabular-nums leading-[0.8] text-[7rem] sm:text-[10rem] tracking-[-0.06em]">
          {c.days}
        </strong>
        <span className="text-lg font-bold pb-1">gün</span>
      </p>
      <div className="mt-5 grid grid-cols-3 gap-2 max-w-md" aria-hidden="true">
        {([['saat', c.hours], ['dakika', c.minutes], ['saniye', c.seconds]] as const).map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-[#171b42]/35 px-2 py-3 text-center">
            <span className="block font-display text-4xl sm:text-5xl font-extrabold tabular-nums leading-none">{pad(value)}</span>
            <span className="mt-1 block text-xs font-semibold text-white/80">{label}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm font-semibold">
        {c.targetYear} YKS, tahmini {c.targetDateLabel} saat 10.15
      </p>
    </div>
  );
};
