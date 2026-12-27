import type { IncomingMessage, ServerResponse } from 'node:http';

interface ReviewPayload {
  name?: unknown;
  business?: unknown;
  service?: unknown;
  rating?: unknown;
  comment?: unknown;
}

interface VercelRequest extends IncomingMessage {
  body?: ReviewPayload | string;
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
}

const ALLOWED_SERVICES = new Set([
  'Performance Marketing',
  'Social Media Management',
  'UGC Videos',
  'Website Development',
  'Brand Events',
  'Graphic Designing',
  'Full-Stack Marketing',
]);

function getSupabaseConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, '');
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY)?.trim();
  if (!url || !key) return null;
  return { url, key };
}

/**
 * Vercel Serverless API Route for shared public Maello Client Reviews.
 * Connects directly to Supabase PostgREST when SUPABASE_URL + key env vars are set.
 */
export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  res.setHeader('Cache-Control', 'no-store');

  const config = getSupabaseConfig();
  if (!config) {
    res.status(200).json({ mode: 'local', reviews: [] });
    return;
  }

  const headers = {
    apikey: config.key,
    Authorization: `Bearer ${config.key}`,
    'Content-Type': 'application/json',
  };

  if (req.method === 'GET') {
    try {
      const response = await fetch(
        `${config.url}/rest/v1/maello_reviews?select=id,name,business,service,rating,comment,created_at&published=eq.true&order=created_at.desc&limit=50`,
        { headers }
      );
      if (!response.ok) {
        res.status(502).json({ error: 'Unable to load reviews from database.' });
        return;
      }
      const rows = (await response.json()) as Array<{
        id: string;
        name: string;
        business: string | null;
        service: string;
        rating: number;
        comment: string;
        created_at: string;
      }>;

      const reviews = rows.map((row) => ({
        id: String(row.id),
        name: row.name,
        business: row.business ?? '',
        service: row.service,
        rating: row.rating,
        comment: row.comment,
        createdAt: new Date(row.created_at).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
      }));

      res.status(200).json({ mode: 'cloud', reviews });
    } catch {
      res.status(502).json({ error: 'Database request failed.' });
    }
    return;
  }

  if (req.method === 'POST') {
    try {
      const rawBody: ReviewPayload =
        typeof req.body === 'string' ? (JSON.parse(req.body) as ReviewPayload) : (req.body ?? {});

      const name = typeof rawBody.name === 'string' ? rawBody.name.trim().slice(0, 60) : '';
      const business =
        typeof rawBody.business === 'string' ? rawBody.business.trim().slice(0, 70) : '';
      const service =
        typeof rawBody.service === 'string' && ALLOWED_SERVICES.has(rawBody.service)
          ? rawBody.service
          : 'Performance Marketing';
      const rating =
        typeof rawBody.rating === 'number'
          ? Math.min(5, Math.max(1, Math.round(rawBody.rating)))
          : 5;
      const comment =
        typeof rawBody.comment === 'string' ? rawBody.comment.trim().slice(0, 500) : '';

      if (!name || comment.length < 10) {
        res
          .status(400)
          .json({ error: 'Name and a review of at least 10 characters are required.' });
        return;
      }

      const response = await fetch(`${config.url}/rest/v1/maello_reviews`, {
        method: 'POST',
        headers: {
          ...headers,
          Prefer: 'return=representation',
        },
        body: JSON.stringify({
          name,
          business,
          service,
          rating,
          comment,
          published: true,
        }),
      });

      if (!response.ok) {
        res.status(502).json({ error: 'Failed to save review.' });
        return;
      }

      const inserted = (await response.json()) as Array<{
        id: string;
        name: string;
        business: string | null;
        service: string;
        rating: number;
        comment: string;
        created_at: string;
      }>;
      const row = inserted[0];

      res.status(201).json({
        mode: 'cloud',
        review: {
          id: String(row.id),
          name: row.name,
          business: row.business ?? '',
          service: row.service,
          rating: row.rating,
          comment: row.comment,
          createdAt: new Date(row.created_at).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          }),
        },
      });
    } catch {
      res.status(400).json({ error: 'Invalid review payload.' });
    }
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}
