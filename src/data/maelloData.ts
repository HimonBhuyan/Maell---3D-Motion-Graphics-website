export interface ServiceItem {
  number: string;
  title: string;
  shortDesc: string;
  longDesc: string;
  deliverables: string[];
  idealFor?: string;
  variant: 'emerald' | 'forest' | 'dark';
}

export const SERVICES: ServiceItem[] = [
  {
    number: '01',
    title: 'Performance Marketing',
    shortDesc: 'Meta and Google ads engineered for sales, leads and measurable return.',
    longDesc:
      'Ads built around one thing: your growth. Every rupee tracked, tested and tuned toward sales and leads.',
    deliverables: [
      'Meta Ads on Facebook and Instagram',
      'Google Ads: Search, Shopping, YouTube',
      'Ad creative direction and copy',
      'Landing page and funnel optimisation',
      'Pixel, tracking and analytics setup',
    ],
    idealFor:
      'Best for D2C and ecommerce brands, education, gifting and local businesses ready to scale.',
    variant: 'emerald',
  },
  {
    number: '02',
    title: 'Social Media Management',
    shortDesc: 'Strategy, content and community that keep your brand present and growing.',
    longDesc: 'A consistent, on-brand presence on Instagram, Facebook and LinkedIn, run for you.',
    deliverables: [
      'Content strategy and monthly calendar',
      'Posts, reels and carousels designed',
      'Captions, hashtags and scheduling',
      'Community management and replies',
      'Monthly insights and next steps',
      'Trend and competitor watch',
    ],
    idealFor:
      'Ideal for brands that want steady growth and a content calendar they never have to think about.',
    variant: 'dark',
  },
  {
    number: '03',
    title: 'UGC Videos',
    shortDesc: 'Real-feeling creator videos that stop the scroll and lift ad results.',
    longDesc: 'Creator-style videos that feel real, hook fast and make your ads work harder.',
    deliverables: [
      'Creator sourcing and briefing',
      'Scripts and scroll-stopping hooks',
      'Reels and ad-ready video shoots',
      'Edited cuts with hook variations',
      'Product demos and testimonials',
      'Formats sized for Meta and Reels',
    ],
    idealFor: 'Ideal for D2C brands running paid ads who need fresh creatives every month.',
    variant: 'dark',
  },
  {
    number: '04',
    title: 'Website Development',
    shortDesc: 'Fast, mobile-first websites and landing pages built to convert.',
    longDesc: 'Websites and landing pages that load fast and turn visitors into customers.',
    deliverables: [
      'Business websites and landing pages',
      'Ecommerce stores, mobile-first',
      'Lead forms, tracking and SEO basics',
      'Ready to plug into your ads',
    ],
    variant: 'dark',
  },
  {
    number: '05',
    title: 'Brand Events',
    shortDesc: 'Launches and activations that turn your brand into an experience.',
    longDesc: 'Launches and activations that people remember and talk about.',
    deliverables: [
      'Brand launches and product activations',
      'Pop-ups, promotions and store events',
      'Invites, branding and collateral',
      'Event coverage and social promotion',
    ],
    variant: 'dark',
  },
  {
    number: '06',
    title: 'Graphic Designing',
    shortDesc: 'Logos, creatives and print that make your brand unmistakable.',
    longDesc: 'A visual identity and creatives that keep every touchpoint consistent.',
    deliverables: [
      'Logo and brand identity',
      'Social posts and ad creatives',
      'Brochures, menus, packaging, print',
      'Presentations and pitch decks',
    ],
    variant: 'forest',
  },
];

export const PERFORMANCE_METRICS = [
  'ROAS: return on every ad spend',
  'CPA and cost per lead',
  'CTR and creative performance',
  'Conversion rate and cart actions',
  'Weekly report in plain language',
];

export const PERFORMANCE_STEPS = [
  { num: '01', label: 'Audit and brief' },
  { num: '02', label: 'Build campaigns' },
  { num: '03', label: 'Test and optimise' },
  { num: '04', label: 'Scale and report' },
];

export const WORK_PROCESS = [
  {
    num: '01',
    title: 'Brief',
    desc: 'We learn your brand, goals, audience and budget in one focused call.',
  },
  {
    num: '02',
    title: 'Strategy',
    desc: 'We map the right mix of services and a clear plan with timelines.',
  },
  {
    num: '03',
    title: 'Create',
    desc: 'Ads, content, videos, designs and pages made by our team.',
  },
  {
    num: '04',
    title: 'Launch',
    desc: 'Everything goes live, tracked and checked before spend begins.',
  },
  {
    num: '05',
    title: 'Grow',
    desc: 'Weekly insights, testing and scaling, so results keep climbing.',
  },
];
