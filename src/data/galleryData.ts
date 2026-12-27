export type GalleryMediaType = 'placeholder' | 'image' | 'video' | 'gltf';

export interface GalleryMediaItem {
  id: string;
  index: number;
  label: string;
  sub: string;
  category: string;
  formatSpec: string;
  description: string;
  mediaType: GalleryMediaType;
  /** Optional asset URL for ImageTexture, VideoTexture (.mp4/.webm), or GLTF/GLB model. */
  src?: string;
  poster?: string;
}

/**
 * Shared 3D anchor coordinates for Scene 03's six service sculptures,
 * arranged as a crisp, balanced 3×2 studio gallery formation filling the
 * right half beside the Services panel (and consumed by CameraRig zoom).
 */
export const SERVICE_SCULPTURE_ANCHORS: ReadonlyArray<{
  pos: [number, number, number];
  color: string;
  accent: string;
}> = [
  { pos: [1.15, 0.92, -27.4], color: '#17a967', accent: '#ddb653' },
  { pos: [2.35, 0.96, -28.1], color: '#ddb653', accent: '#17a967' },
  { pos: [3.52, 0.88, -28.8], color: '#ddb653', accent: '#1f2b25' },
  { pos: [1.18, -0.88, -28.0], color: '#17a967', accent: '#ddb653' },
  { pos: [2.38, -0.92, -28.7], color: '#ddb653', accent: '#17a967' },
  { pos: [3.55, -0.84, -29.4], color: '#113b29', accent: '#ddb653' },
];

/**
 * Scene 04 floating 3D callout labels — strictly metric categories and ad platforms
 * from the Maello brochure (zero invented numerical results).
 */
export const PERFORMANCE_CALLOUTS: ReadonlyArray<{
  label: string;
  kind: 'Metric' | 'Platform';
  nodeIndex: number;
}> = [
  { label: 'ROAS', kind: 'Metric', nodeIndex: 1 },
  { label: 'CPA', kind: 'Metric', nodeIndex: 5 },
  { label: 'CTR', kind: 'Metric', nodeIndex: 9 },
  { label: 'Meta', kind: 'Platform', nodeIndex: 13 },
  { label: 'Google', kind: 'Platform', nodeIndex: 16 },
  { label: 'YouTube', kind: 'Platform', nodeIndex: 20 },
];

/**
 * Scene 05 Video-Ready 3D Gallery catalog.
 * Uses honest studio format placeholders until real client image, video, or GLB assets are supplied.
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
      'Placeholder slot ready for muted looping UGC hook variation video clips (VideoTexture / MP4).',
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
      'Placeholder slot ready for designed reels and short-form social edits (VideoTexture / ImageTexture).',
    mediaType: 'placeholder',
  },
  {
    id: 'product-demos',
    index: 2,
    label: 'Product Demos',
    sub: 'Creator Shoot Format',
    category: '03 · UGC Videos',
    formatSpec: '9:16 & 4:5 · Paid Ad Ready',
    description: 'Placeholder slot ready for authentic creator product demos and testimonial cuts.',
    mediaType: 'placeholder',
  },
  {
    id: 'editorial-carousels',
    index: 3,
    label: 'Carousels',
    sub: 'Monthly Calendar Format',
    category: '02 · Social Media Management',
    formatSpec: '4:5 Portrait · Instagram & LinkedIn',
    description: 'Placeholder slot ready for high-resolution carousel slides (ImageTexture).',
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
      'Placeholder slot ready for edited hook variations sized for Meta and Reels testing.',
    mediaType: 'placeholder',
  },
  {
    id: 'packaging-3d',
    index: 5,
    label: 'Brand Showcase',
    sub: 'GLB / 3D Asset Slot',
    category: '06 · Graphic Designing',
    formatSpec: 'GLTF / GLB Interactive Slot',
    description:
      'Placeholder slot supporting interactive GLTF/GLB packaging or brand collateral models.',
    mediaType: 'placeholder',
  },
  {
    id: 'story-grids',
    index: 6,
    label: 'Feed Identity',
    sub: 'On-Brand Presence',
    category: '02 · Social Media Management',
    formatSpec: '1:1 & 4:5 · Monthly Grid',
    description: 'Placeholder slot ready for curated social feed artwork and community campaigns.',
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
      'Placeholder slot ready for brand launch, pop-up, and store activation highlight footage.',
    mediaType: 'placeholder',
  },
];
