import { getBestReview, getWorstReview, starToNumber, type Review } from '@/lib/reviews';

type Props = { reviews: Review[] };

function formatDate(createTime: string): string {
  return new Date(createTime).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function ReviewCard({ title, review }: { title: string; review: Review | null }) {
  return (
    <div className="flex flex-1 flex-col gap-3 rounded-card bg-paper-white p-6 shadow-feature">
      <p className="text-body font-medium text-ink-black">{title}</p>
      {review ? (
        <>
          <p className="text-body text-ink-black">{starToNumber(review.starRating)}★</p>
          <p className="text-body leading-body text-ink-black">{review.comment}</p>
          <p className="text-body text-slate-gray">
            {review.reviewer.displayName} — {formatDate(review.createTime)}
          </p>
        </>
      ) : (
        <p className="text-body text-slate-gray">Aucun avis avec commentaire.</p>
      )}
    </div>
  );
}

export function ReviewHighlightCards({ reviews }: Props) {
  const best = getBestReview(reviews);
  const worst = getWorstReview(reviews);

  return (
    <div className="flex flex-col gap-4 sm:flex-row">
      <ReviewCard title="Meilleur avis" review={best} />
      <ReviewCard title="Pire avis" review={worst} />
    </div>
  );
}
