export type GalleryMediaType = 'motion' | 'image' | 'video';

export interface GalleryMediaItem {
  id: string;
  index: number;
  label: string;
  sub: string;
  category: string;
  formatSpec: string;
  description: string;
  mediaType: GalleryMediaType;
  /** Optional real client image or video URL (defaults to live bespoke motion scene when empty). */
  src: string;
  alt: string;
  poster?: string;
}

/**
 * Curated Social Media & UGC Content Format Showcase catalog rendered as live bespoke
 * Maello motion-graphics scenes (ready to swap seamlessly with genuine client video/images).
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
      'Live motion concept for short-form UGC hook clips engineered to stop the scroll in the first 3 seconds.',
    mediaType: 'motion',
    src: '',
    alt: 'Animated 9:16 vertical UGC hook viewfinder and live audio equalizer',
  },
  {
    id: 'brand-reels',
    index: 1,
    label: 'Brand Reels',
    sub: 'Social Motion Format',
    category: '02 · Social Media Management',
    formatSpec: '9:16 Vertical · Instagram & Facebook',
    description:
      'Live motion concept for aesthetic lifestyle reels, brand storytelling cuts, and trend-aligned short video.',
    mediaType: 'motion',
    src: '',
    alt: 'Animated vertical brand reel frame with cascading storyboard and sonic rings',
  },
  {
    id: 'product-demos',
    index: 2,
    label: 'Product Demos',
    sub: 'Creator Shoot Format',
    category: '03 · UGC Videos',
    formatSpec: '9:16 & 4:5 · Paid Ad Ready',
    description:
      'Live motion concept for commercial product demonstrations, tactile studio lighting, and creator showcases.',
    mediaType: 'motion',
    src: '',
    alt: 'Animated luxury product showcase monolith under sweeping golden studio lighting',
  },
  {
    id: 'editorial-carousels',
    index: 3,
    label: 'Carousels',
    sub: 'Monthly Calendar Format',
    category: '02 · Social Media Management',
    formatSpec: '4:5 Portrait · Instagram & LinkedIn',
    description:
      'Live motion concept for high-saving educational carousels, visual storytelling decks, and monthly grid series.',
    mediaType: 'motion',
    src: '',
    alt: 'Animated auto-swiping 4:5 editorial social carousel deck',
  },
  {
    id: 'ad-variations',
    index: 4,
    label: 'Hook Cuts',
    sub: 'Creative Testing Format',
    category: '03 · UGC Videos',
    formatSpec: 'Multi-hook Ad Variations · Meta',
    description:
      'Live motion concept for behind-the-scenes creator shoots and A/B tested ad variations sized for Meta and Reels.',
    mediaType: 'motion',
    src: '',
    alt: 'Animated cinema clapperboard, studio ring light, and live timeline playhead',
  },
  {
    id: 'brand-collateral',
    index: 5,
    label: 'Brand Visuals',
    sub: 'Design System Format',
    category: '06 · Graphic Designing',
    formatSpec: 'Packaging · Identity · Ad Kits',
    description:
      'Live motion concept for tactile packaging design, brand color systems, and luxury static ad creative kits.',
    mediaType: 'motion',
    src: '',
    alt: 'Animated fanning obsidian, emerald, gold, and ivory brand swatches',
  },
  {
    id: 'web-campaigns',
    index: 6,
    label: 'Landing Pages',
    sub: 'Conversion UI Format',
    category: '04 · Website Development',
    formatSpec: 'Desktop & Mobile-First',
    description:
      'Live motion concept for fast, mobile-first campaign landing pages and e-commerce brand storefronts.',
    mediaType: 'motion',
    src: '',
    alt: 'Animated responsive browser and mobile conversion interface with gliding cursor',
  },
  {
    id: 'event-highlights',
    index: 7,
    label: 'Launch Recap',
    sub: 'Activation Coverage',
    category: '05 · Brand Events',
    formatSpec: '16:9 & 9:16 · Event Coverage',
    description:
      'Live motion concept for brand launch evening installations, pop-up experiences, and event highlight reels.',
    mediaType: 'motion',
    src: '',
    alt: 'Animated evening launch gallery with sweeping golden spotlights and arches',
  },
];
