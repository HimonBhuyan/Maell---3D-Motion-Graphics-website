export interface ClientReview {
  id: string;
  name: string;
  business: string;
  service: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface NewReviewInput {
  name: string;
  business: string;
  service: string;
  rating: number;
  comment: string;
}

export type ReviewsStorageMode = 'cloud' | 'local';

const STORAGE_KEY = 'maello_client_reviews_v1';

export function loadLocalReviews(): ClientReview[] {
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

export function saveLocalReviews(reviews: ClientReview[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
  } catch {
    // Ignore storage restrictions
  }
}

/**
 * Fetches shared public reviews from `/api/reviews` when a cloud database is wired,
 * falling back cleanly to browser localStorage when running statically.
 */
export async function fetchReviews(): Promise<{
  mode: ReviewsStorageMode;
  reviews: ClientReview[];
}> {
  try {
    const res = await fetch('/api/reviews', { headers: { Accept: 'application/json' } });
    if (res.ok) {
      const contentType = res.headers.get('content-type') ?? '';
      if (contentType.includes('application/json')) {
        const data = (await res.json()) as {
          mode?: ReviewsStorageMode;
          reviews?: ClientReview[];
        };
        if (data.mode === 'cloud' && Array.isArray(data.reviews)) {
          return { mode: 'cloud', reviews: data.reviews };
        }
      }
    }
  } catch {
    // Local dev or offline — fall back silently to localStorage
  }

  return { mode: 'local', reviews: loadLocalReviews() };
}

/**
 * Submits a review to `/api/reviews` when cloud mode is active, or persists locally.
 */
export async function submitReview(
  input: NewReviewInput,
  mode: ReviewsStorageMode
): Promise<{ mode: ReviewsStorageMode; review: ClientReview }> {
  if (mode === 'cloud') {
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (res.ok) {
      const data = (await res.json()) as { mode: ReviewsStorageMode; review: ClientReview };
      return { mode: 'cloud', review: data.review };
    }
  }

  const localReview: ClientReview = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: input.name,
    business: input.business,
    service: input.service,
    rating: input.rating,
    comment: input.comment,
    createdAt: new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
  };

  const updated = [localReview, ...loadLocalReviews()];
  saveLocalReviews(updated);
  return { mode: 'local', review: localReview };
}
