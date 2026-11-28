interface TrafficDensityGaugeProps {
  densityPct: number;
  labelBn: string;
  compact?: boolean;
}

export function TrafficDensityGauge({
  densityPct,
  labelBn,
  compact = false,
}: TrafficDensityGaugeProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(densityPct)));
  const size = compact ? 30 : 42;
  const strokeW = compact ? 3.5 : 4.2;
  const r = (size - strokeW) / 2;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - clamped / 100);

  const toneColor =
    clamped >= 75
      ? '#f43f5e'
      : clamped >= 45
        ? '#fbbf24'
        : '#34d399';
  const textTone =
    clamped >= 75
      ? 'text-rose-400'
      : clamped >= 45
        ? 'text-amber-300'
        : 'text-emerald-300';

  if (compact) {
    return (
      <div
        className="flex shrink-0 items-center gap-1.5"
        aria-label={`ট্রাফিক ঘনত্ব ${clamped}% (${labelBn})`}
      >
        <div className="relative flex items-center justify-center" style={{width: size, height: size}}>
          <svg width={size} height={size} className="-rotate-90">
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke="currentColor"
              strokeOpacity={0.14}
              strokeWidth={strokeW}
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={toneColor}
              strokeWidth={strokeW}
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={dashOffset}
              style={{transition: 'stroke-dashoffset 220ms ease, stroke 220ms ease'}}
            />
          </svg>
          <span className={`absolute text-[8px] font-black tabular-nums ${textTone}`}>
            {clamped}%
          </span>
        </div>
        <span className={`text-[10px] font-bold ${textTone}`}>{labelBn}</span>
      </div>
    );
  }

  return (
    <div
      className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5"
      aria-label={`ট্রাফিক ঘনত্ব ${clamped}% (${labelBn})`}
    >
      <div className="relative flex shrink-0 items-center justify-center" style={{width: size, height: size}}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.14}
            strokeWidth={strokeW}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={toneColor}
            strokeWidth={strokeW}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={dashOffset}
            style={{transition: 'stroke-dashoffset 220ms ease, stroke 220ms ease'}}
          />
        </svg>
        <span className={`absolute text-[10px] font-black tabular-nums ${textTone}`}>
          {clamped}%
        </span>
      </div>
      <div className="min-w-0 leading-tight">
        <div className="text-[10px] font-semibold opacity-75">যানবাহনের ঘনত্ব</div>
        <div className={`text-xs font-extrabold ${textTone}`}>{labelBn}</div>
      </div>
    </div>
  );
}
