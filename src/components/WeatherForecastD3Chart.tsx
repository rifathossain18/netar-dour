import * as d3 from 'd3';
import {useMemo} from 'react';
import {
  getWeatherIntensitySeries1000m,
  type WeatherIntensityPoint,
} from '../game/weatherController';
import type {DistrictId, GameMode, WeatherKind} from '../types/game';

interface WeatherForecastD3ChartProps {
  distance: number;
  weatherIntensityPct: number;
  gameMode: GameMode;
  districtId?: DistrictId;
}

function weatherDotColor(weather: WeatherKind): string {
  if (weather === 'storm') return '#fbbf24';
  if (weather === 'rain') return '#22d3ee';
  if (weather === 'fog') return '#7dd3fc';
  return '#34d399';
}

export function WeatherForecastD3Chart({
  distance,
  weatherIntensityPct,
  gameMode,
  districtId = 'khulna',
}: WeatherForecastD3ChartProps) {
  const series = useMemo(
    () => getWeatherIntensitySeries1000m(distance, weatherIntensityPct, gameMode, districtId),
    [distance, weatherIntensityPct, gameMode, districtId],
  );

  const {linePath, areaPath, dots, yTicks} = useMemo(() => {
    const W = 212;
    const H = 64;
    const padL = 6;
    const padR = 6;
    const padT = 8;
    const padB = 8;

    const maxVal = Math.max(150, d3.max(series, (d) => d.intensityPct) ?? 150);
    const xScale = d3.scaleLinear().domain([0, 1000]).range([padL, W - padR]);
    const yScale = d3.scaleLinear().domain([0, maxVal]).range([H - padB, padT]);

    const lineGen = d3
      .line<WeatherIntensityPoint>()
      .x((d) => xScale(d.offsetMeters))
      .y((d) => yScale(d.intensityPct))
      .curve(d3.curveMonotoneX);

    const areaGen = d3
      .area<WeatherIntensityPoint>()
      .x((d) => xScale(d.offsetMeters))
      .y0(H - padB)
      .y1((d) => yScale(d.intensityPct))
      .curve(d3.curveMonotoneX);

    const keyDots = series
      .filter((pt, idx) => idx === 0 || idx === series.length - 1 || pt.landmark !== series[idx - 1].landmark)
      .map((pt) => ({
        x: xScale(pt.offsetMeters),
        y: yScale(pt.intensityPct),
        color: weatherDotColor(pt.weather),
        offsetMeters: pt.offsetMeters,
        intensityPct: pt.intensityPct,
      }));

    return {
      linePath: lineGen(series) ?? '',
      areaPath: areaGen(series) ?? '',
      dots: keyDots,
      yTicks: [50, 100, 150].map((v) => ({val: v, y: yScale(v)})),
    };
  }, [series]);

  const peakPct = useMemo(
    () => Math.max(...series.map((p) => p.intensityPct)),
    [series],
  );

  return (
    <div className="mt-2 border-t border-current/10 pt-2">
      <div className="flex items-center justify-between text-[10px] font-bold">
        <span className="opacity-75">পরবর্তী ১,০০০ মি. তীব্রতা</span>
        <span className="text-cyan-300 tabular-nums">সর্বোচ্চ {peakPct}%</span>
      </div>
      <svg
        viewBox="0 0 212 64"
        className="mt-1 h-16 w-full overflow-visible"
        role="img"
        aria-label="পরবর্তী ১০০০ মিটারের আবহাওয়ার তীব্রতার গ্রাফ"
      >
        <defs>
          <linearGradient id="wf-d3-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="wf-d3-stroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="55%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#fbbf24" />
          </linearGradient>
        </defs>

        {yTicks.map((t) => (
          <line
            key={t.val}
            x1={6}
            x2={206}
            y1={t.y}
            y2={t.y}
            stroke="currentColor"
            strokeOpacity={0.12}
            strokeDasharray="2 3"
          />
        ))}

        {areaPath && <path d={areaPath} fill="url(#wf-d3-area)" />}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke="url(#wf-d3-stroke)"
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        )}

        {dots.map((d) => (
          <g key={`${d.offsetMeters}-${d.intensityPct}`}>
            <circle
              cx={d.x}
              cy={d.y}
              r={d.offsetMeters === 0 ? 3.8 : 2.8}
              fill={d.color}
              stroke="#071015"
              strokeWidth={1.3}
            />
          </g>
        ))}
      </svg>
      <div className="flex items-center justify-between text-[9px] font-semibold opacity-70 tabular-nums">
        <span>এখন</span>
        <span>+৫০০মি</span>
        <span>+১কিমি</span>
      </div>
    </div>
  );
}
