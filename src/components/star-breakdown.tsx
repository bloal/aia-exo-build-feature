import { computeStarBreakdown, type Review } from '@/lib/reviews';

type Props = { reviews: Review[] };

export function StarBreakdown({ reviews }: Props) {
  const breakdown = computeStarBreakdown(reviews);

  return (
    <section className="flex flex-col gap-3 rounded-card bg-paper-white p-6 shadow-feature">
      {breakdown.map(({ star, count, percent }) => (
        <div key={star} className="flex items-center gap-3">
          <span className="w-8 shrink-0 text-body text-ink-black">{star}★</span>
          <div className="h-2 flex-1 overflow-hidden rounded-pill bg-cloud-canvas">
            <div className="h-full rounded-pill bg-aia-blue" style={{ width: `${percent}%` }} />
          </div>
          <span className="w-24 shrink-0 text-right text-body text-slate-gray">
            {percent}% ({count})
          </span>
        </div>
      ))}
    </section>
  );
}
