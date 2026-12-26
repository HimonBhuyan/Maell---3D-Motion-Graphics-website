import { useState } from 'react';
import type { FormEvent } from 'react';
import { MessageSquarePlus, Send, Star, Trash2 } from 'lucide-react';
import { SERVICES } from '../data/maelloData';

export interface ClientReview {
  id: string;
  name: string;
  business: string;
  service: string;
  rating: number;
  comment: string;
  createdAt: string;
}

const STORAGE_KEY = 'maello_client_reviews_v1';
const MAELLO_WHATSAPP_NUMBER = '918755939122';

const SERVICE_OPTIONS = [...SERVICES.map((s) => s.title), 'Full-Stack Marketing'] as const;

function loadSavedReviews(): ClientReview[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ClientReview =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as ClientReview).id === 'string' &&
        typeof (item as ClientReview).name === 'string' &&
        typeof (item as ClientReview).comment === 'string' &&
        typeof (item as ClientReview).rating === 'number'
    );
  } catch {
    return [];
  }
}

function persistReviews(reviews: ClientReview[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

/**
 * Interactive Client Reviews section where customers can rate and submit genuine
 * reviews on the Maello homepage (persisted in localStorage with optional WhatsApp submission).
 */
export function ReviewsSection() {
  const [reviews, setReviews] = useState<ClientReview[]>(loadSavedReviews);
  const [name, setName] = useState('');
  const [business, setBusiness] = useState('');
  const [service, setService] = useState<string>(SERVICE_OPTIONS[0]);
  const [rating, setRating] = useState<number>(5);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [lastSubmitted, setLastSubmitted] = useState<ClientReview | null>(null);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedComment = comment.trim();

    if (!trimmedName) {
      setError('Please enter your name.');
      return;
    }
    if (trimmedComment.length < 10) {
      setError('Please write at least a short sentence (10+ characters) for your review.');
      return;
    }

    const newReview: ClientReview = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: trimmedName,
      business: business.trim(),
      service,
      rating,
      comment: trimmedComment,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    };

    const updated = [newReview, ...reviews];
    setReviews(updated);
    persistReviews(updated);
    setLastSubmitted(newReview);
    setName('');
    setBusiness('');
    setRating(5);
    setComment('');
    setError('');
  };

  const handleDelete = (id: string) => {
    const updated = reviews.filter((r) => r.id !== id);
    setReviews(updated);
    persistReviews(updated);
    if (lastSubmitted?.id === id) {
      setLastSubmitted(null);
    }
  };

  const shareToWhatsAppUrl = lastSubmitted
    ? `https://wa.me/${MAELLO_WHATSAPP_NUMBER}?text=${encodeURIComponent(
        [
          'New Client Review for Maello:',
          `• Name: ${lastSubmitted.name}${lastSubmitted.business ? ` (${lastSubmitted.business})` : ''}`,
          `• Service: ${lastSubmitted.service}`,
          `• Rating: ${lastSubmitted.rating} / 5`,
          `• Review: "${lastSubmitted.comment}"`,
        ].join('\n')
      )}`
    : null;

  const activeStars = hoveredRating || rating;

  return (
    <div
      id="reviews"
      data-panel-reveal
      className="pointer-events-auto mx-auto mb-12 w-full max-w-5xl"
    >
      <div className="maello-glass-panel rounded-3xl p-7 sm:p-11">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <p className="maello-eyebrow-rule text-[11px] font-semibold tracking-[0.28em] text-[#ddb653] uppercase">
              Client Reviews
            </p>
            <h2 className="font-serif-display mt-3 text-3xl leading-[1.06] font-bold tracking-[-0.02em] text-[#f5f5f0] sm:text-5xl">
              Words from brands we <span className="text-[#ddb653] italic">grow.</span>
            </h2>
          </div>

          {avgRating && (
            <div className="flex items-center gap-3 rounded-2xl border border-[#ddb653]/30 bg-[#113b29]/45 px-4 py-2.5">
              <div className="flex items-center gap-1 text-[#ddb653]">
                <Star className="h-4 w-4 fill-[#ddb653]" />
                <span className="font-serif-display text-xl font-bold text-[#f5f5f0]">
                  {avgRating}
                </span>
              </div>
              <span className="text-xs text-[#b8bfb8]">
                {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
              </span>
            </div>
          )}
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Interactive Write-a-Review Form */}
          <form onSubmit={handleSubmit} className="space-y-4 lg:col-span-5">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-[#ddb653] uppercase">
              <MessageSquarePlus className="h-4 w-4 text-[#17a967]" />
              <span>Add Your Review</span>
            </div>

            {/* Interactive 5-Star Rating Selector */}
            <div>
              <span className="text-[11px] font-semibold tracking-wider text-[#b8bfb8] uppercase">
                Your Rating
              </span>
              <div
                role="radiogroup"
                aria-label="Star rating"
                onMouseLeave={() => setHoveredRating(0)}
                className="mt-1.5 flex items-center gap-1.5"
              >
                {[1, 2, 3, 4, 5].map((value) => {
                  const filled = value <= activeStars;
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={rating === value}
                      aria-label={`Rate ${value} out of 5 stars`}
                      onClick={() => setRating(value)}
                      onMouseEnter={() => setHoveredRating(value)}
                      data-cursor="INSPECT"
                      className="cursor-pointer p-1 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#ddb653]"
                    >
                      <Star
                        className={`h-6 w-6 transition-colors ${
                          filled
                            ? 'fill-[#ddb653] text-[#ddb653]'
                            : 'fill-transparent text-white/25'
                        }`}
                      />
                    </button>
                  );
                })}
                <span className="ml-2 text-xs font-semibold text-[#ddb653]">{rating} / 5</span>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-[11px] font-semibold tracking-wider text-[#b8bfb8] uppercase">
                  Your Name *
                </span>
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#0c100d] px-3.5 py-2.5 text-sm text-[#f5f5f0] placeholder:text-[#667066] focus:border-[#ddb653] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-[11px] font-semibold tracking-wider text-[#b8bfb8] uppercase">
                  Brand / Company
                </span>
                <input
                  type="text"
                  maxLength={70}
                  value={business}
                  onChange={(e) => setBusiness(e.target.value)}
                  placeholder="Optional"
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#0c100d] px-3.5 py-2.5 text-sm text-[#f5f5f0] placeholder:text-[#667066] focus:border-[#ddb653] focus:outline-none"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-[11px] font-semibold tracking-wider text-[#b8bfb8] uppercase">
                Service Used
              </span>
              <select
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/15 bg-[#0c100d] px-3.5 py-2.5 text-sm text-[#f5f5f0] focus:border-[#ddb653] focus:outline-none"
              >
                {SERVICE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} className="bg-[#0b0e0c]">
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold tracking-wider text-[#b8bfb8] uppercase">
                Your Experience *
              </span>
              <textarea
                rows={3}
                required
                maxLength={500}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share what it was like working with Maello..."
                className="mt-1 w-full resize-none rounded-xl border border-white/15 bg-[#0c100d] px-3.5 py-2.5 text-sm text-[#f5f5f0] placeholder:text-[#667066] focus:border-[#ddb653] focus:outline-none"
              />
            </label>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-400/40 bg-red-950/50 px-3.5 py-2 text-xs text-red-200"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              data-cursor="BOOK"
              className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#17a967] px-6 py-2.5 text-sm font-bold text-[#080a08] transition-all hover:scale-[1.01] hover:bg-[#1ec478]"
            >
              <Send className="h-4 w-4" />
              Post Review
            </button>

            {shareToWhatsAppUrl && (
              <div
                role="status"
                className="rounded-xl border border-[#17a967]/40 bg-[#113b29]/45 p-3.5 text-xs text-[#d7e2db]"
              >
                <p className="font-semibold text-[#ddb653]">Review added on this device.</p>
                <a
                  href={shareToWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-block font-semibold text-[#f5f5f0] underline decoration-[#ddb653] underline-offset-4 hover:text-[#ddb653]"
                >
                  Send to Maello on WhatsApp to feature publicly →
                </a>
              </div>
            )}
          </form>

          {/* Submitted Reviews Feed */}
          <div className="flex flex-col lg:col-span-7">
            {reviews.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#0b0e0c]/60 p-8 text-center">
                <div className="flex gap-1 text-[#ddb653]/70">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} className="h-5 w-5" />
                  ))}
                </div>
                <p className="font-serif-display mt-4 text-xl font-bold text-[#f5f5f0]">
                  No reviews posted yet
                </p>
                <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#9ca39c]">
                  Worked with Maello on performance ads, social media, UGC, web, events, or design?
                  Share your honest feedback using the form to publish it here.
                </p>
              </div>
            ) : (
              <div
                data-lenis-prevent
                className="grid max-h-[420px] gap-4 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-1"
              >
                {reviews.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-white/10 bg-[#0d110e]/85 p-5 transition-colors hover:border-[#ddb653]/35"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-1 text-[#ddb653]">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className={`h-3.5 w-3.5 ${
                              n <= item.rating
                                ? 'fill-[#ddb653] text-[#ddb653]'
                                : 'fill-transparent text-white/20'
                            }`}
                          />
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        aria-label={`Remove review by ${item.name}`}
                        className="cursor-pointer rounded-full p-1 text-[#737d73] transition-colors hover:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[#e2e7e2]">
                      &ldquo;{item.comment}&rdquo;
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs">
                      <div>
                        <span className="font-semibold text-[#f5f5f0]">{item.name}</span>
                        {item.business && (
                          <span className="text-[#9ca39c]"> · {item.business}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full border border-[#17a967]/40 bg-[#113b29]/50 px-2.5 py-0.5 text-[10px] font-semibold text-[#ddb653]">
                          {item.service}
                        </span>
                        <span className="text-[10px] text-[#7c857c]">{item.createdAt}</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
