export type GalleryMediaType = 'placeholder' | 'image' | 'video';

export interface GalleryMediaItem {
  id: string;
  index: number;
  label: string;
  sub: string;
  category: string;
  formatSpec: string;
  description: string;
  mediaType: GalleryMediaType;
  /** Optional asset URL for real client image or video clip (.mp4/.webm). */
  src?: string;
  poster?: string;
}

/**
 * Social Media & UGC Content Format Showcase catalog.
 * Uses honest studio format placeholders until real client media is supplied.
 */
export const GALLERY_ITEMS: ReadonlyArray<GalleryMediaItem> = [
  {
    id: 'ugc-hooks',
    index: 0,
    label: 'Scroll Hooks',
    sub: 'UGC Creator Format',
    category: '03 · UGC Videos',
    formatSpec: '9:16 Vertical · Reels & Meta Ads',
    description:
      'Format slot ready for short-form UGC hook variation clips designed to capture attention in the first 3 seconds.',
    mediaType: 'placeholder',
  },
  {
    id: 'brand-reels',
    index: 1,
    label: 'Brand Reels',
    sub: 'Social Motion Format',
    category: '02 · Social Media Management',
    formatSpec: '9:16 Vertical · Instagram & Facebook',
    description:
      'Format slot ready for edited brand reels, trend cuts, and short-form social stories.',
    mediaType: 'placeholder',
  },
  {
    id: 'product-demos',
    index: 2,
    label: 'Product Demos',
    sub: 'Creator Shoot Format',
    category: '03 · UGC Videos',
    formatSpec: '9:16 & 4:5 · Paid Ad Ready',
    description:
      'Format slot ready for authentic creator product demos, unboxings, and testimonial cuts.',
    mediaType: 'placeholder',
  },
  {
    id: 'editorial-carousels',
    index: 3,
    label: 'Carousels',
    sub: 'Monthly Calendar Format',
    category: '02 · Social Media Management',
    formatSpec: '4:5 Portrait · Instagram & LinkedIn',
    description:
      'Format slot ready for high-resolution educational and storytelling carousel posts.',
    mediaType: 'placeholder',
  },
  {
    id: 'ad-variations',
    index: 4,
    label: 'Hook Cuts',
    sub: 'Creative Testing Format',
    category: '03 · UGC Videos',
    formatSpec: 'Multi-hook Ad Variations · Meta',
    description:
      'Format slot ready for A/B tested ad creatives sized for Meta and Reels performance campaigns.',
    mediaType: 'placeholder',
  },
  {
    id: 'brand-collateral',
    index: 5,
    label: 'Brand Visuals',
    sub: 'Design System Format',
    category: '06 · Graphic Designing',
    formatSpec: 'Packaging · Identity · Ad Kits',
    description:
      'Format slot ready for brand identity guidelines, packaging design, and static ad creative suites.',
    mediaType: 'placeholder',
  },
  {
    id: 'story-grids',
    index: 6,
    label: 'Feed Identity',
    sub: 'On-Brand Presence',
    category: '02 · Social Media Management',
    formatSpec: '1:1 & 4:5 · Monthly Grid',
    description:
      'Format slot ready for curated social feed artwork, story highlights, and community campaigns.',
    mediaType: 'placeholder',
  },
  {
    id: 'event-highlights',
    index: 7,
    label: 'Launch Recap',
    sub: 'Activation Coverage',
    category: '05 · Brand Events',
    formatSpec: '16:9 & 9:16 · Event Coverage',
    description:
      'Format slot ready for brand launch, pop-up, and store activation highlight reels.',
    mediaType: 'placeholder',
  },
];
