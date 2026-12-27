import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { MessageSquarePlus, Send, Star, Trash2, X } from 'lucide-react';
import { SERVICES } from '../data/maelloData';
import {
  fetchReviews,
  loadLocalReviews,
  saveLocalReviews,
  submitReview,
} from '../services/reviewsApi';
import type { ClientReview, ReviewsStorageMode } from '../services/reviewsApi';

const MAELLO_WHATSAPP_NUMBER = '918755939122';
const SERVICE_OPTIONS = [...SERVICES.map((s) => s.title), 'Full-Stack Marketing'] as const;

interface ReviewsSectionProps {
  onModalStateChange?: (open: boolean) => void;
}

/**
 * Clean editorial Client Reviews showcase on the homepage with a focused
 * "+ Write a Review" glass modal, supporting both shared Vercel/Supabase API
 * storage and graceful local persistence.
 */
export function ReviewsSection({ onModalStateChange }: ReviewsSectionProps) {
  const [reviews, setReviews] = useState<ClientReview[]>(loadLocalReviews);
  const [storageMode, setStorageMode] = useState<ReviewsStorageMode>('local');
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [business, setBusiness] = useState('');
  const [service, setService] = useState<string>(SERVICE_OPTIONS[0]);
  const [rating, setRating] = useState<number>(5);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lastSubmitted, setLastSubmitted] = useState<ClientReview | null>(null);

  useEffect(() => {
    let active = true;
    void fetchReviews().then((result) => {
      if (!active) return;
      setStorageMode(result.mode);
      setReviews(result.reviews);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    onModalStateChange?.(modalOpen);
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, onModalStateChange]);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedComment = comment.trim();

    if (!trimmedName) {
      setError('Please enter your name.');
      return;
    }
    if (trimmedComment.length < 10) {
      setError('Please write at least a short sentence (10+ characters).');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const result = await submitReview(
        {
          name: trimmedName,
          business: business.trim(),
          service,
          rating,
          comment: trimmedComment,
        },
        storageMode
      );

      setStorageMode(result.mode);
      setReviews((prev) => [result.review, ...prev]);
      setLastSubmitted(result.review);
      setName('');
      setBusiness('');
      setRating(5);
      setComment('');
      setModalOpen(false);
    } catch {
      setError('Could not save your review right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteLocal = (id: string) => {
    if (storageMode !== 'local') return;
    const updated = reviews.filter((r) => r.id !== id);
    setReviews(updated);
    saveLocalReviews(updated);
    if (lastSubmitted?.id === id) setLastSubmitted(null);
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
    <>
      <div
        id="reviews"
        data-panel-reveal
        className="pointer-events-auto mx-auto mb-10 w-full max-w-5xl"
      >
        <div className="maello-glass-panel rounded-3xl p-7 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="maello-eyebrow-rule text-[11px] font-semibold tracking-[0.28em] text-[#ddb653] uppercase">
                Client Reviews
              </p>
              <h2 className="font-serif-display mt-2.5 text-3xl leading-[1.06] font-bold tracking-[-0.02em] text-[#f5f5f0] sm:text-4xl">
                Words from brands we <span className="text-[#ddb653] italic">grow.</span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {avgRating && (
                <div className="flex items-center gap-2 rounded-full border border-[#ddb653]/30 bg-[#113b29]/45 px-4 py-2">
                  <Star className="h-3.5 w-3.5 fill-[#ddb653] text-[#ddb653]" />
                  <span className="text-sm font-bold text-[#f5f5f0]">{avgRating}</span>
                  <span className="text-xs text-[#a8b2a8]">({reviews.length})</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => setModalOpen(true)}
                data-cursor="BOOK"
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-[#ddb653]/50 bg-[#ddb653]/12 px-5 py-2 text-xs font-semibold tracking-wide text-[#ddb653] transition-all hover:bg-[#ddb653] hover:text-[#080a08]"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                Write a Review
              </button>
            </div>
          </div>

          {shareToWhatsAppUrl && storageMode === 'local' && (
            <div
              role="status"
              className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#17a967]/40 bg-[#113b29]/40 px-4 py-3 text-xs text-[#d7e2db]"
            >
              <span>Thanks for your review, {lastSubmitted?.name}! Saved on this browser.</span>
              <a
                href={shareToWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#ddb653] underline underline-offset-4 hover:text-[#f5f5f0]"
              >
                Share via WhatsApp to feature publicly →
              </a>
            </div>
          )}

          {reviews.length === 0 ? (
            <div className="mt-7 flex flex-col items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0b0e0c]/60 px-6 py-7 text-center sm:flex-row sm:text-left">
              <div>
                <p className="font-serif-display text-lg font-bold text-[#f5f5f0]">
                  Worked with Maello?
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#9ca39c]">
                  Be the first client to share your honest experience with our team.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                data-cursor="BOOK"
                className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#17a967] px-5 py-2 text-xs font-bold text-[#080a08] transition-transform hover:scale-105"
              >
                + Add First Review
              </button>
            </div>
          ) : (
            <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0d110e]/80 p-5 transition-colors hover:border-[#ddb653]/35"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 text-[#ddb653]">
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
                      {storageMode === 'local' && (
                        <button
                          type="button"
                          onClick={() => handleDeleteLocal(item.id)}
                          aria-label={`Remove review by ${item.name}`}
                          className="cursor-pointer rounded-full p-1 text-[#737d73] transition-colors hover:text-red-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#e2e7e2]">
                      &ldquo;{item.comment}&rdquo;
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs">
                    <div className="truncate">
                      <span className="font-semibold text-[#f5f5f0]">{item.name}</span>
                      {item.business && <span className="text-[#9ca39c]"> · {item.business}</span>}
                    </div>
                    <span className="rounded-full border border-[#17a967]/35 bg-[#113b29]/45 px-2.5 py-0.5 text-[10px] font-semibold text-[#ddb653]">
                      {item.service}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Focused Write-a-Review Glass Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Write a client review for Maello"
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            data-lenis-prevent
            className="w-full max-w-lg rounded-3xl border border-[#ddb653]/35 bg-[#090d0b] p-6 text-[#f5f5f0] shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <p className="text-[10px] font-bold tracking-[0.24em] text-[#ddb653] uppercase">
                  Maello · Client Feedback
                </p>
                <h3 className="font-serif-display mt-1 text-2xl font-bold text-[#f5f5f0]">
                  Share your <span className="text-[#ddb653] italic">experience.</span>
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close review modal"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 text-[#9ca39c] transition-colors hover:border-[#ddb653] hover:text-[#ddb653]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
              <div>
                <span className="text-[11px] font-semibold tracking-wider text-[#b8bfb8] uppercase">
                  Rating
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
                        className="cursor-pointer p-1 transition-transform hover:scale-110"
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
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#0e1310] px-3.5 py-2.5 text-sm text-[#f5f5f0] placeholder:text-[#667066] focus:border-[#ddb653] focus:outline-none"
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
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#0e1310] px-3.5 py-2.5 text-sm text-[#f5f5f0] placeholder:text-[#667066] focus:border-[#ddb653] focus:outline-none"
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
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#0e1310] px-3.5 py-2.5 text-sm text-[#f5f5f0] focus:border-[#ddb653] focus:outline-none"
                >
                  {SERVICE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#090d0b]">
                      {opt}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-[11px] font-semibold tracking-wider text-[#b8bfb8] uppercase">
                  Your Review *
                </span>
                <textarea
                  rows={3}
                  required
                  maxLength={500}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tell others what it was like working with Maello..."
                  className="mt-1 w-full resize-none rounded-xl border border-white/15 bg-[#0e1310] px-3.5 py-2.5 text-sm text-[#f5f5f0] placeholder:text-[#667066] focus:border-[#ddb653] focus:outline-none"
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
                disabled={submitting}
                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#17a967] px-6 py-2.5 text-sm font-bold text-[#080a08] transition-all hover:bg-[#1ec478] disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {submitting ? 'Publishing...' : 'Publish Review'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
