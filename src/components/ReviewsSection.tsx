import { Quote } from 'lucide-react';
import { CLIENT_REVIEWS } from '../data/portfolioData';

export function ReviewsSection() {
  return (
    <section
      id="reviews"
      className="py-16 lg:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-zinc-200 dark:border-zinc-800"
    >
      <div className="space-y-2 max-w-2xl mb-12">
        <p className="text-xs font-medium text-blue-600 dark:text-blue-400">Client Feedback</p>
        <h2
          className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
          style={{ textWrap: 'balance' }}
        >
          Outcomes verified by engineering leaders and product founders.
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {CLIENT_REVIEWS.map((review) => (
          <blockquote
            key={review.id}
            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-7 flex flex-col justify-between space-y-6"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Quote className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span className="text-xs font-mono tabular-nums text-blue-600 dark:text-blue-400">
                  {review.outcomeMetric}
                </span>
              </div>

              <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                &ldquo;{review.quote}&rdquo;
              </p>
            </div>

            <footer className="pt-4 border-t border-zinc-100 dark:border-zinc-800 space-y-0.5">
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {review.name}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {review.role} · {review.organization}
              </p>
              <p className="text-xs text-zinc-400 dark:text-zinc-500">
                Project: {review.project}
              </p>
            </footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}
