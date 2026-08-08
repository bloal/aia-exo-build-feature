'use client';
import { useState } from 'react';
import { computeMonthlyAverages, type Review } from '@/lib/reviews';

type Props = { reviews: Review[] };

const WIDTH = 560;
const HEIGHT = 180;
const PADDING = 24;

const MONTH_LABELS = [
  'janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin',
  'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.',
];

function formatMonth(key: string): string {
  const [, month] = key.split('-');
  return MONTH_LABELS[Number(month) - 1];
}

export function MonthlyChart({ reviews }: Props) {
  const [hovered, setHovered] = useState<number | null>(null);
  const months = computeMonthlyAverages(reviews, new Date(), 12);

  const xStep = (WIDTH - PADDING * 2) / (months.length - 1);
  const yFor = (average: number) =>
    HEIGHT - PADDING - ((average - 1) / 4) * (HEIGHT - PADDING * 2);
  const xFor = (i: number) => PADDING + i * xStep;

  const points = months
    .map((m, i) => (m.average === null ? null : { x: xFor(i), y: yFor(m.average), i }))
    .filter((p): p is { x: number; y: number; i: number } => p !== null);

  const segments: Array<{ x: number; y: number }[]> = [];
  let current: { x: number; y: number }[] = [];
  months.forEach((m, i) => {
    if (m.average === null) {
      if (current.length > 1) segments.push(current);
      current = [];
    } else {
      current.push({ x: xFor(i), y: yFor(m.average) });
    }
  });
  if (current.length > 1) segments.push(current);

  const hoveredMonth = hovered !== null ? months[hovered] : null;

  return (
    <section className="flex flex-col gap-3 rounded-card bg-paper-white p-6 shadow-feature">
      <p className="text-body font-medium text-ink-black">Note moyenne par mois</p>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full" role="img" aria-label="Note moyenne par mois sur les 12 derniers mois">
        <line
          x1={PADDING}
          y1={HEIGHT - PADDING}
          x2={WIDTH - PADDING}
          y2={HEIGHT - PADDING}
          stroke="var(--color-frost-gray)"
          strokeWidth={1}
        />
        {segments.map((segment, idx) => (
          <polyline
            key={idx}
            points={segment.map((p) => `${p.x},${p.y}`).join(' ')}
            fill="none"
            stroke="var(--color-aia-blue)"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
        {points.map((p) => (
          <circle
            key={p.i}
            cx={p.x}
            cy={p.y}
            r={5}
            fill="var(--color-aia-blue)"
            stroke="var(--color-paper-white)"
            strokeWidth={2}
            onMouseEnter={() => setHovered(p.i)}
            onMouseLeave={() => setHovered(null)}
          />
        ))}
        {months.map((m, i) =>
          i % 2 === 0 ? (
            <text
              key={m.month}
              x={xFor(i)}
              y={HEIGHT - 4}
              textAnchor="middle"
              className="fill-slate-gray"
              fontSize={10}
            >
              {formatMonth(m.month)}
            </text>
          ) : null,
        )}
      </svg>
      <p className="h-5 text-body text-slate-gray">
        {hoveredMonth
          ? hoveredMonth.average !== null
            ? `${formatMonth(hoveredMonth.month)} : ${hoveredMonth.average.toFixed(1)}/5 (${hoveredMonth.count} avis)`
            : `${formatMonth(hoveredMonth.month)} : aucun avis`
          : ''}
      </p>
    </section>
  );
}
