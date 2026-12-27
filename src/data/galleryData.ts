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
  /** Editorial concept visual or client image/video URL. */
  src: string;
  alt: string;
  poster?: string;
}

/**
 * Curated Social Media & UGC Content Format Showcase catalog featuring
 * Maello studio art-direction concept photography (ready to swap with client media).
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
      'Editorial concept slot for short-form UGC hook clips engineered to stop the scroll in the first 3 seconds.',
    mediaType: 'image',
    src: '/images/hero-agency-studio.jpg',
    alt: 'Smartphone on brass gimbal filming a minimalist smoked-glass bottle under studio softboxes',
  },
  {
    id: 'brand-reels',
    index: 1,
    label: 'Brand Reels',
    sub: 'Social Motion Format',
    category: '02 · Social Media Management',
    formatSpec: '9:16 Vertical · Instagram & Facebook',
    description:
      'Editorial concept slot for aesthetic lifestyle reels, brand storytelling cuts, and trend-aligned short video.',
    mediaType: 'image',
    src: '/images/reel-lifestyle.jpg',
    alt: 'Fluted glass of emerald iced matcha beside brushed-gold earrings in dappled golden-hour sunlight',
  },
  {
    id: 'product-demos',
    index: 2,
    label: 'Product Demos',
    sub: 'Creator Shoot Format',
    category: '03 · UGC Videos',
    formatSpec: '9:16 & 4:5 · Paid Ad Ready',
    description:
      'Editorial concept slot for commercial product demonstrations, botanical close-ups, and creator testimonials.',
    mediaType: 'image',
    src: '/images/service-ugc.jpg',
    alt: 'Cinema lens and golden reflector lighting an amber glass serum bottle on wet obsidian slate',
  },
  {
    id: 'editorial-carousels',
    index: 3,
    label: 'Carousels',
    sub: 'Monthly Calendar Format',
    category: '02 · Social Media Management',
    formatSpec: '4:5 Portrait · Instagram & LinkedIn',
    description:
      'Editorial concept slot for high-saving educational carousels, visual storytelling decks, and monthly grid series.',
    mediaType: 'image',
    src: '/images/agency-creative-team.jpg',
    alt: 'Creative strategists collaborating over printed editorial moodboards and emerald-gold swatches',
  },
  {
    id: 'ad-variations',
    index: 4,
    label: 'Hook Cuts',
    sub: 'Creative Testing Format',
    category: '03 · UGC Videos',
    formatSpec: 'Multi-hook Ad Variations · Meta',
    description:
      'Editorial concept slot for behind-the-scenes creator shoots and A/B tested ad variations sized for Meta and Reels.',
    mediaType: 'image',
    src: '/images/service-social.jpg',
    alt: 'Creative director filming vertical social video on smartphone in front of a warm golden ring light',
  },
  {
    id: 'brand-collateral',
    index: 5,
    label: 'Brand Visuals',
    sub: 'Design System Format',
    category: '06 · Graphic Designing',
    formatSpec: 'Packaging · Identity · Ad Kits',
    description:
      'Editorial concept slot for tactile packaging design, brand color systems, and luxury static ad creative kits.',
    mediaType: 'image',
    src: '/images/service-design.jpg',
    alt: 'Fanned obsidian, forest emerald, gold, and ivory paper swatches beside a brass fountain pen and packaging box',
  },
  {
    id: 'web-campaigns',
    index: 6,
    label: 'Landing Pages',
    sub: 'Conversion UI Format',
    category: '04 · Website Development',
    formatSpec: 'Desktop & Mobile-First',
    description:
      'Editorial concept slot for fast, mobile-first campaign landing pages and e-commerce brand storefronts.',
    mediaType: 'image',
    src: '/images/service-web.jpg',
    alt: 'Dark aluminum laptop and smartphone displaying clean emerald and gold editorial grids on brushed stone',
  },
  {
    id: 'event-highlights',
    index: 7,
    label: 'Launch Recap',
    sub: 'Activation Coverage',
    category: '05 · Brand Events',
    formatSpec: '16:9 & 9:16 · Event Coverage',
    description:
      'Editorial concept slot for brand launch evening installations, pop-up experiences, and event highlight reels.',
    mediaType: 'image',
    src: '/images/service-events.jpg',
    alt: 'Architectural evening brand launch gallery with brushed-gold arches, obsidian plinths, and botanical installations',
  },
];
