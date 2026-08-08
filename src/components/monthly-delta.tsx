import { computeMonthlyDelta, type Review } from '@/lib/reviews';

type Props = { reviews: Review[] };

export function MonthlyDelta({ reviews }: Props) {
  const { currentCount, deltaAbsolute, deltaPercent } = computeMonthlyDelta(reviews, new Date());

  const direction = deltaAbsolute > 0 ? 'up' : deltaAbsolute < 0 ? 'down' : 'flat';
  const colorClass =
    direction === 'up' ? 'text-meadow-green' : direction === 'down' ? 'text-signal-orange' : 'text-slate-gray';
  const arrow = direction === 'up' ? '↑' : direction === 'down' ? '↓' : '→';
  const sign = deltaAbsolute > 0 ? '+' : '';
  const suffix = currentCount > 1 ? 'avis' : 'avis';

  const comparison =
    deltaPercent === null
      ? `${sign}${deltaAbsolute} vs mois dernier`
      : `${sign}${deltaPercent}% vs mois dernier`;

  return (
    <section className="flex items-center gap-3 rounded-card bg-paper-white p-6 shadow-feature">
      <p className="text-body-lg text-ink-black">
        <span className="font-medium">{currentCount}</span> {suffix} ce mois
      </p>
      <span className={`flex items-center gap-1 text-body-lg font-medium ${colorClass}`}>
        <span aria-hidden>{arrow}</span>
        {comparison}
      </span>
    </section>
  );
}
