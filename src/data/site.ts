/*
  All text for the header and mega menu lives here, so it is easy to change.
  Company names, people and numbers are made up for this practice site.
*/
export const site = {
  name: 'Praxis',
  status: 'Available for Q1',
  cta: { label: 'Let\'s talk growth', href: '#contact' },
};

export type IconName =
  | 'browser' | 'sketch' | 'megaphone' | 'film' | 'code' | 'stack' | 'shuffle'
  | 'wrench' | 'trend' | 'binoculars' | 'circuitry' | 'compassRose' | 'compass'
  | 'users' | 'scroll' | 'ranking' | 'kanban' | 'newspaper' | 'strategy'
  | 'handshake' | 'images' | 'coin';

export type MenuLink = { label: string; href: string; icon: IconName };
export type MenuColumn = { title: string; links: MenuLink[] };

export const services: MenuColumn[] = [
  {
    title: 'Design',
    links: [
      { label: 'Web Design', href: '#', icon: 'browser' },
      { label: 'Branding', href: '#', icon: 'sketch' },
      { label: 'Ads & Creatives', href: '#', icon: 'megaphone' },
      { label: 'Motion Design / Product Video', href: '#', icon: 'film' },
    ],
  },
  {
    title: 'Development',
    links: [
      { label: 'Website Development', href: '#', icon: 'code' },
      { label: 'Enterprise Platform Development', href: '#', icon: 'stack' },
      { label: 'Website Migration', href: '#', icon: 'shuffle' },
    ],
  },
  {
    title: 'Growth',
    links: [
      { label: 'Website Growth', href: '#', icon: 'wrench' },
      { label: 'CRO & Experimentation + Analytics', href: '#', icon: 'trend' },
      { label: 'SEO & AEO', href: '#', icon: 'binoculars' },
      { label: 'AI Workflows', href: '#', icon: 'circuitry' },
    ],
  },
];

export const ourWork: MenuColumn = {
  title: 'Our work',
  links: [
    { label: 'Case Studies', href: '#', icon: 'compassRose' },
    { label: 'Projects', href: '#', icon: 'compass' },
    { label: 'Clients', href: '#', icon: 'users' },
  ],
};

export type CaseStudy = {
  client: string;
  logo: 'orbita' | 'kestrel' | 'stackline';
  tags: string[];
  summary: string;
  stats: { value: string; label: string }[];
  /* Photo behind the card, from public/images/cases. */
  image: string;
  /* Dark layer over the photo so the text stays readable. */
  shade: string;
};

export const caseStudies: CaseStudy[] = [
  {
    client: 'orbita',
    logo: 'orbita',
    tags: ['AI', 'SaaS'],
    summary: 'A site, campaign pages and ads that grew with Orbita from first launch to its Series A.',
    stats: [
      { value: '+54%', label: 'more visitors reaching signup' },
      { value: '+41%', label: 'more demo forms completed' },
    ],
    image: '/images/cases/purple.webp',
    shade: 'linear-gradient(90deg, rgb(18 14 34 / 0.92) 0%, rgb(26 18 60 / 0.45) 45%, rgb(60 40 160 / 0) 100%)',
  },
  {
    client: 'kestrel',
    logo: 'kestrel',
    tags: ['Project management', 'SaaS'],
    summary: 'A block library that lets marketers publish new pages fast.',
    stats: [
      { value: '+28%', label: 'more trial requests' },
      { value: '+22%', label: 'more returning visitors' },
    ],
    image: '/images/cases/blue.webp',
    shade: 'linear-gradient(90deg, rgb(12 16 34 / 0.9) 0%, rgb(16 26 66 / 0.4) 45%, rgb(30 70 200 / 0) 100%)',
  },
  {
    client: 'stackline',
    logo: 'stackline',
    tags: ['Software development'],
    summary: 'Five weeks to a faster site. A block-based build that gives Stackline room to grow.',
    stats: [
      { value: '152%', label: 'Lift in conversion rate' },
      { value: '184', label: 'Reusable blocks in one shared design system' },
    ],
    image: '/images/cases/violet.webp',
    shade: 'linear-gradient(90deg, rgb(26 20 72 / 0.88) 0%, rgb(30 22 84 / 0.45) 50%, rgb(20 16 60 / 0) 100%)',
  },
];

export const company: MenuColumn[] = [
  {
    title: site.name,
    links: [
      { label: 'Careers', href: '#', icon: 'compass' },
      { label: 'Manifesto', href: '#', icon: 'scroll' },
    ],
  },
  {
    title: 'Join our team',
    links: [
      { label: 'Growth Expert', href: '#', icon: 'trend' },
      { label: 'Marketing Lead', href: '#', icon: 'ranking' },
      { label: 'Senior Project Manager', href: '#', icon: 'kanban' },
      { label: 'Senior Web Designer', href: '#', icon: 'browser' },
    ],
  },
];

export type Person = { name: string; role: string; left: number; top: number; photo: string };

/* Positions are percentages of the scene picture. */
export const team: Person[] = [
  { name: 'Nadia Farrow', role: 'Developer', left: 62, top: 6, photo: '/images/team/p1.webp' },
  { name: 'Tomas Reyes', role: 'Developer', left: 62, top: 35, photo: '/images/team/p7.webp' },
  { name: 'Ines Calder', role: 'Co-founder', left: 72, top: 17, photo: '/images/team/p2.webp' },
  { name: 'Jonas Whit', role: 'Designer', left: 58, top: 62, photo: '/images/team/p8.webp' },
  { name: 'Amara Osei', role: 'Growth Lead', left: 71, top: 75, photo: '/images/team/p3.webp' },
  { name: 'Leo Marchetti', role: 'Developer', left: 28, top: 75, photo: '/images/team/p9.webp' },
  { name: 'Priya Anand', role: 'Developer', left: 17, top: 51, photo: '/images/team/p4.webp' },
  { name: 'Felix Brandt', role: 'Web & Product Designer', left: 13, top: 25, photo: '/images/team/p10.webp' },
  { name: 'Mira Kovac', role: 'CEO & Co-founder', left: 17, top: 6, photo: '/images/team/p5.webp' },
  { name: 'Sam Oduya', role: 'Motion Designer', left: 27, top: 19, photo: '/images/team/p11.webp' },
  { name: 'Elena Duarte', role: 'Project Manager', left: 36, top: 7, photo: '/images/team/p6.webp' },
];

export const resources: MenuColumn = {
  title: 'Resources',
  links: [
    { label: 'Blog', href: '#', icon: 'newspaper' },
    { label: 'Playbooks', href: '#', icon: 'strategy' },
    { label: 'Partners', href: '#', icon: 'handshake' },
    { label: 'Inspiration', href: '#', icon: 'images' },
    { label: 'Fundraisings', href: '#', icon: 'coin' },
  ],
};

export const featuredStory = {
  tag: 'Development',
  title: 'SaaS Website Rebuilds: How to Pick a Stack and a Team',
  author: 'Leo Marchetti',
  authorPhoto: '/images/team/p9.webp',
  date: 'December 12, 2025',
  href: '#',
};

export const fundraising = [
  {
    company: 'Northwind Labs',
    logo: 'northwind' as const,
    amount: '1.4B',
    detail: 'USD acquisition · Northgate Partners',
    strip: '/images/funding/blue.webp',
  },
  {
    company: 'Velora',
    logo: 'velora' as const,
    amount: '2.8B',
    detail: 'EUR majority stake acquisition',
    strip: '/images/funding/red.webp',
  },
  {
    company: 'Tessel',
    logo: 'tessel' as const,
    amount: '210M',
    detail: 'USD combined · Series B extension, C & D · $5.8B valuation',
    strip: '/images/funding/green.webp',
  },
];

/* ---------- Hero ---------- */

export const hero = {
  eyebrow: 'Web design and development for B2B software',
  heading: 'Design that grows category leaders.',
  text: 'We plan, design and build websites, landing pages and ad creative for B2B software teams. One team covers all three, and stays on after launch.',
  cta: { label: 'Let’s talk growth', href: '#contact' },
  /* One label above each of the three crystals. x and y are the foot of each stem in the
     1440 x 709 scene. A label and its crystal switch on when the travelling light passes x. */
  pills: [
    { label: 'Websites', x: 174, y: 352 },
    { label: 'Growth & CRO', x: 622, y: 217 },
    { label: 'Ads & landings', x: 1102, y: 183 },
  ],
  proofTitle: 'Trusted by market leaders',
};

export type ProofLogoId =
  | 'stackline' | 'orbita' | 'juniper' | 'signal' | 'tessel'
  | 'kestrel' | 'onward' | 'brightwell' | 'meridian' | 'quanta';

export type ProofItem = {
  id: ProofLogoId;
  name: string;
  /* Place in the grid; the title cell takes place 2. */
  order: number;
  /* A linked logo blurs into this label on hover. Others just turn bright. */
  link?: { label: 'Case study' | 'Website'; href: string };
  text: string;
  stats?: { value: string; label: string }[];
  backedLabel: string;
  backers: { name: string; color: string }[];
};

export const proof: ProofItem[] = [
  {
    id: 'stackline', name: 'Stackline', order: 0,
    link: { label: 'Case study', href: '#' },
    text: 'Website design and build for Stackline, a mobile engineering consultancy, live in time for the growth round that valued the firm at about EUR 110M.',
    stats: [{ value: '152%', label: 'More conversions' }, { value: '184', label: 'Reusable components' }],
    backedLabel: 'Majority investment by',
    backers: [{ name: 'Halden Global', color: '#1c3f94' }],
  },
  {
    id: 'orbita', name: 'Orbita', order: 1,
    link: { label: 'Website', href: '#' },
    text: 'Launched the website and ad campaigns for Orbita, the AI teammate that took off and raised $40M from Arcfield.',
    backedLabel: 'Raised $40M from',
    backers: [{ name: 'Arcfield', color: '#171719' }],
  },
  {
    id: 'juniper', name: 'Juniper', order: 3,
    text: 'A 50-ad sprint in two weeks for Juniper, the AI hiring platform that raised a $70M Series B at a $720M valuation.',
    backedLabel: 'Raised $70M Series B from',
    backers: [
      { name: 'Northgate', color: '#0f5132' }, { name: 'Sable Capital', color: '#1f9d62' },
      { name: 'Corvus', color: '#3d3e45' }, { name: 'Seedline', color: '#f5571d' },
    ],
  },
  {
    id: 'signal', name: 'Signal', order: 4,
    text: 'A full website rebuild for Signal, the AI sales coach for revenue teams, backed by Marlow and a $25M Series B led by Fenwick Global.',
    backedLabel: 'Series B investors',
    backers: [{ name: 'Marlow', color: '#3d3e45' }, { name: 'Fenwick Global', color: '#171719' }],
  },
  {
    id: 'tessel', name: 'Tessel', order: 5,
    link: { label: 'Website', href: '#' },
    text: 'Dynamic, data-driven event landing pages for Tessel, the GTM platform that fast-growing AI teams build on, now valued at $5.8B after a $110M Series D.',
    backedLabel: 'Raised $110M Series D',
    backers: [
      { name: 'Wexford Management', color: '#1c3f94' }, { name: 'Sable', color: '#1f9d62' }, { name: 'B12', color: '#d92c3f' },
    ],
  },
  {
    id: 'kestrel', name: 'Kestrel', order: 6,
    text: 'Ongoing website growth for Kestrel, the AI engine rethinking private market deal sourcing, backed by an $11.5M Series A.',
    backedLabel: 'Raised $11.5M Series A',
    backers: [{ name: 'Ventry', color: '#2a1a5e' }, { name: 'Nordvik Capital', color: '#3d3e45' }],
  },
  {
    id: 'onward', name: 'Onward', order: 7,
    link: { label: 'Website', href: '#' },
    text: 'Rebuilding Onward’s website and powering its growth engine with CRO, campaign landing pages and paid ad creative.',
    backedLabel: 'Raised $30M Series A',
    backers: [{ name: 'Dusk Capital', color: '#d92c3f' }, { name: 'Seedline', color: '#f5571d' }],
  },
  {
    id: 'brightwell', name: 'Brightwell', order: 8,
    link: { label: 'Website', href: '#' },
    text: 'AI-ready brand guidelines in Markdown for Brightwell, the e-ID verification platform, built to keep every team and AI tool on-brand as they move upmarket.',
    backedLabel: 'Raised $7.4M Series A',
    backers: [{ name: 'Open Tide', color: '#1c3f94' }, { name: 'Seedline', color: '#f5571d' }],
  },
  {
    id: 'meridian', name: 'Meridian', order: 9,
    text: 'Website design for Meridian, the listed immuno-oncology company working on next-generation cancer immunotherapies.',
    backedLabel: 'Listed on',
    backers: [{ name: 'Nordex', color: '#0f6fb7' }],
  },
  {
    id: 'quanta', name: 'Quanta', order: 10,
    link: { label: 'Case study', href: '#' },
    text: 'Website revamp and launch video for Quanta, a platform for testing LLM applications, shipped alongside its $7M Series A.',
    stats: [{ value: '3×', label: 'More signups' }, { value: '300%', label: 'More website traffic' }],
    backedLabel: 'Raised $7M',
    backers: [],
  },
];

/* ---------- Footer ---------- */
export const footer = {
  hiring: { note: 'We are hiring', link: 'Join us' },
  heading: 'Design that grows category leaders.',
  text: 'One team for design and development, from your first launch to every stage of growth after it.',
  cta: 'Let’s talk growth',
  partnersTitle: 'Certified partners',
  /* Made-up partner programmes: this practice site has no real partnerships to claim. */
  partners: [
    { label: 'Lumen Partner', mark: 'waves' },
    { label: 'Solace Partner', mark: 'asterisk' },
    { label: 'Northwind Enterprise', mark: 'lightning' },
  ],
  columns: [
    {
      title: 'Solutions',
      links: [
        { label: 'Website revamp', icon: 'browser' },
        { label: 'Website growth & CRO', icon: 'flow' },
        { label: 'Ads & landing pages', icon: 'lego' },
        { label: 'AI workflows', icon: 'pen' },
      ],
    },
    { title: 'Our work', links: [{ label: 'Orbita' }, { label: 'Kestrel' }, { label: 'Stackline' }, { label: 'All success stories' }] },
    { title: 'Praxis', links: [{ label: 'Who we are' }, { label: 'Our manifesto' }, { label: 'Careers' }, { label: 'Start a project' }] },
    { title: 'Explore', links: [{ label: 'Insights' }, { label: 'Playbooks' }, { label: 'Partners' }, { label: 'Client milestones' }] },
    {
      title: 'Social',
      links: [
        { label: 'Webflow', icon: 'webflow' },
        { label: 'Clutch', icon: 'clutch' },
        { label: 'LinkedIn', icon: 'linkedin' },
        { label: 'Instagram', icon: 'instagram' },
      ],
    },
  ],
  aiTitle: 'Explore AI Summary',
  /* Each tile opens that assistant. */
  aiTiles: [
    { name: 'Gemini', icon: 'gemini', href: 'https://gemini.google.com/' },
    { name: 'Grok', icon: 'grok', href: 'https://grok.com/' },
    { name: 'ChatGPT', icon: 'chatgpt', href: 'https://chatgpt.com/' },
    { name: 'Perplexity', icon: 'perplexity', href: 'https://www.perplexity.ai/' },
    { name: 'Claude', icon: 'claude', href: 'https://claude.ai/' },
  ],
  legal: ['Privacy Policy', 'GDPR', 'Cookies Settings'],
  copyright: '© 2026 Praxis Studio. All rights reserved.',
} as const;

/* ---------- Closing section, above the footer ---------- */
export const closing = {
  heading: 'Ready to take your growth further?',
  text: 'More than 150 B2B software teams rely on us for brand, website and conversion work.',
  trustedTitle: 'Trusted by',
  /* Four of the made-up companies from the hero grid. */
  logos: ['orbita', 'kestrel', 'tessel', 'stackline'] as ProofLogoId[],
};

/* ---------- Part 3: "Who we are", under the hero ---------- */
export type WhoPiece =
  | { word: string }
  | { tag: string; icon: 'browser' | 'trend' | 'megaphone'; after?: string }
  | { break: 'mobile' | 'desktop' };

export const who = {
  eyebrow: 'Who we are',
  /* Two lines on wide screens sit side by side; on phones they stack. */
  heading: [['Your', 'all-round'], ['web', 'team.']],
  /* The sentence, piece by piece. A "tag" is one of the three boxed terms. A "break" starts a new line
     on that screen size only, so the sentence wraps at the same places as the reference. */
  sentence: [
    { word: 'We' }, { word: 'build' }, { word: 'your' },
    { tag: 'AI-native website', icon: 'browser', after: ',' },
    { break: 'mobile' },
    { word: 'run' }, { word: 'the' },
    { tag: 'CRO', icon: 'trend' },
    { word: 'tests' }, { word: 'and' }, { word: 'shape' },
    { break: 'mobile' },
    { word: 'the' },
    { break: 'desktop' },
    { tag: 'ads + landings', icon: 'megaphone', after: ',' },
    { word: 'so' }, { word: 'one' }, { word: 'story' },
    { break: 'mobile' },
    { word: 'carries' }, { word: 'from' }, { word: 'first' }, { word: 'visit' }, { word: 'to' }, { word: 'signup.' },
  ] as WhoPiece[],
};

/* ---------- Part 4: Services, three cards ---------- */
export const serviceCards = [
  { id: 'revamp', title: 'Website revamp', text: 'Give your product the website it deserves.', button: 'Revamp your website' },
  { id: 'growth', title: 'Growth & CRO', text: 'A website that keeps up as your business changes.', button: 'Grow your website' },
  { id: 'ads', title: 'Ads & landing pages', text: 'One clear story from the first click to the signup.', button: 'Build your next campaign' },
] as const;

/* ---------- Part 5: Success stories ---------- */
export const work = {
  eyebrow: 'Success stories',
  /* Two lines; the second one is grey. */
  heading: ['Work that raised', 'the numbers.'],
  text: 'From a sturdier foundation to a quicker campaign launch. See what we’ve made with the teams pushing their markets forward.',
  link: 'All success stories',
  /* The three companies are made up. They are the same ones as in the hero's logo grid. */
  cards: [
    { id: 'kestrel', company: 'Kestrel', title: '+68% demo-form conversion.', text: 'One team for the website, the landing pages and the ads.' },
    { id: 'juniper', company: 'Juniper', title: '40 ads. Two weeks.', text: 'An ad creative sprint for the AI hiring platform.' },
    { id: 'stackline', company: 'Stackline', title: '+152% more conversions.', text: 'A market leader’s website, rebuilt in six weeks.' },
  ],
} as const;

/* ---------- Resource hub: four tiles ---------- */
export const hub = {
  eyebrow: 'Resource hub',
  heading: ['What we’re making,', 'shipping and learning'],
  launches: { eyebrow: 'New launches', title: 'Fresh sites we just shipped.', site: 'northwind.io', label: 'Projects: fresh sites we just shipped' },
  fundings: { eyebrow: 'Fundings', title: 'Rounds raised by the teams we work with.' },
  blog: { eyebrow: 'Blog', title: 'Ideas for your next stage of growth, from the team doing it.', words: 'DEVELOPMENT. PRAXIS TEAM. BLOG. GROWTH. SAAS. ' },
  gallery: { eyebrow: 'saas.gallery', title: 'Web, ads and video from 300+ top SaaS brands.' },
  /* Six made-up funding rounds. "ground" and "accent" are each card's own two colours.
     An investor is a small word mark in one of four letter styles, with an optional name and note. */
  rounds: [
    { id: 'stackline', ground: '#0D0A17', accent: '#A88FFF', round: 'Acquisition', amount: '320M EUR',
      backers: [{ mark: 'Norsk', style: 'serif', name: 'Northgate Partners', note: 'Majority stake' }] },
    { id: 'kestrel', ground: '#180E3E', accent: '#B09EFF', round: 'Combined · Series A & B · $1.6B valuation', amount: '$140M',
      backers: [{ mark: 'ARC', style: 'stack', note: 'Lead investor, Series B' }, { mark: 'Lumen', style: 'serif', note: 'Lead investor, Series A' }, { mark: 'alto', style: 'heavy' }] },
    { id: 'quanta', ground: '#090A08', accent: '#E3F25C', round: 'Series A', amount: '$6M',
      backers: [{ mark: 'meridian', style: 'wide', note: 'Lead investor' }, { mark: 'Solace', style: 'heavy' }] },
    { id: 'juniper', ground: '#2E123E', accent: '#DEB4FF', round: 'Series B · $700M valuation', amount: '$60M',
      backers: [{ mark: 'ARC', style: 'stack', note: 'Lead investor' }, { mark: 'BRIGHTWELL', style: 'spaced' }] },
    { id: 'signal', ground: '#17112E', accent: '#C7F240', round: 'Series B', amount: '$24M',
      backers: [{ mark: 'nv', style: 'round', name: 'Nova Ventures', note: 'Lead investor' }, { mark: 'alto', style: 'heavy' }] },
    { id: 'onward', ground: '#171717', accent: '#E64228', round: 'Series A', amount: '$27M',
      backers: [{ mark: 'DUNE', style: 'spaced-serif', note: 'Lead investor' }, { mark: 'Kiln', style: 'boxed' }] },
  ],
} as const;

/* ---------- Growth story: the dark section that plays as you scroll ---------- */
export const growth = {
  label: 'The Praxis way',
  /* Three steps. Each has a two-line heading and one sentence. */
  steps: [
    { heading: ['Most studios stop', 'at the website.'], text: 'Growth slips away everywhere else, and each problem ends up back on your desk.' },
    { heading: ['We take on the', 'whole engine.'], text: 'Strategy, paid, data, web and testing. Run from start to finish by one senior team.' },
    { heading: ['You set the targets.', 'We bring the growth.'], text: 'Ahead of the problem. We fix it before you need to ask.' },
  ],
  pillars: [
    { icon: 'check', title: 'Full ownership', text: 'One team, answerable for the number. Not for the deliverable.' },
    { icon: 'chart', title: 'Senior expertise', text: 'Advice and delivery in one. People who have scaled SaaS funnels before.' },
    { icon: 'bolt', title: 'Proactive by default', text: 'AI agents watch spend, data and tests 24/7. You hear of fixes, not fires.' },
  ],
  /* Four columns of the chart, left to right. */
  columns: [
    { stage: 'Ads', leak: 'Attribution gaps', module: 'Strategy', metric: { value: 2.6, prefix: '+', suffix: '%', decimals: 1, label: 'CTR' } },
    { stage: 'Paid', leak: 'Dev queue: 3 weeks', module: 'Build', metric: { value: 29, prefix: '−', suffix: '%', decimals: 0, label: 'CAC' } },
    { stage: 'Analytics', leak: 'Untracked events', module: 'Data', metric: { value: 41, prefix: '+', suffix: '%', decimals: 0, label: 'CVR' } },
    { stage: 'Conversion', leak: 'No test roadmap', module: 'Optimize', metric: { value: 2.3, prefix: '', suffix: 'x', decimals: 1, label: 'Pipeline' } },
  ],
  system: 'Praxis growth system',
} as const;

/* ---------- Testimonials ---------- */
export const voices = {
  eyebrow: 'What clients say',
  heading: 'Growth, as clients tell it.',
  /* Three made-up clients. A slide without "stat" shows only the curve at the right. */
  slides: [
    { id: 'stackline', quote: 'Thanks to Praxis, our site finally grows with us. The component-based system and clear documentation mean our marketing team can put up new pages in hours. I’d recommend them to any tech company that wants to move fast without giving up on quality.',
      name: 'Marek Lindqvist', role: 'Founder & CTO at Stackline', photo: '/images/team/p7.webp', button: 'See case study', stat: '+152%', statText: 'More conversions. A website rebuilt in six weeks.' },
    { id: 'kestrel', quote: 'Praxis is our all-round web team, delivering websites, growth, CRO and landing pages. They ship fast and keep the quality high.',
      name: 'Tom Whitaker', role: 'Head of Growth at kestrel.app', photo: '/images/team/p9.webp', button: 'See case study', stat: '+74%', statText: 'More traffic driven toward signup' },
    { id: 'onward', quote: 'Working with Praxis has been a pleasure, they always go one step further. We have plenty of ideas, and they turn them into pages that perform.',
      name: 'Jonas Riemer', role: 'Founder Associate', photo: '/images/team/p10.webp', button: 'Visit website' },
  ],
} as const;

/* ---------- Why section: six cells of numbers and small pictures ---------- */
export const why = {
  eyebrow: 'Why Praxis',
  heading: 'Made for teams with more to come.',
  team: { title: ['One', 'growth team.'], words: 'GROWTH. DESIGN. DEVELOPMENT. CAMPAIGNS. ',
    /* The four labels around the disc: where each sits in the 664 x 300 cell, and how far along its slow drift it starts. */
    pills: [
      { label: 'Growth', icon: 'growth', left: 423.64, top: 27.98, float: 1.62 },
      { label: 'Campaigns', icon: 'campaigns', left: 284.1, top: 131, float: 1.1 },
      { label: 'Design', icon: 'design', left: 544.45, top: 131, float: 0.45 },
      { label: 'Development', icon: 'development', left: 406.78, top: 234.01, float: 1.79 },
    ] },
  conversions: { count: 152, prefix: '+', suffix: '%', label: 'Conversions once the site is your engine' },
  projects: { count: 150, suffix: '+', label: 'SaaS projects launched' },
  raised: { count: 1940, prefix: '$', suffix: 'M+', label: 'Raised by our clients', link: 'Explore client fundraising' },
  partners: { count: '3', label: 'Official platform partners', names: ['PostHog', 'Sanity', 'Claude'] },
  company: { title: 'In good company', logos: ['orbita', 'juniper', 'kestrel', 'onward'], link: 'Explore client milestones' },
} as const;

/* ---------- Our approach: six tabs ---------- */
export const approach = {
  eyebrow: 'Our approach',
  tabs: [
    { icon: 'strategy', title: 'Begin with the growth goal', text: 'We begin with your go-to-market, not a moodboard: who buys, what they must believe, and which page has to do the convincing.' },
    { icon: 'users-three', title: 'One team, one toolkit', text: 'Design, development, CRO and ad creative in one team. Your website, landing pages and ads share the same parts and the same story.' },
    { icon: 'robot', title: 'AI-native by default', text: 'A tidy CMS, brand rules written for AI, and workflows your team runs from Slack. AI does the work; you approve it.' },
    { icon: 'trend-up', title: 'Experiments before opinions', text: 'Trustworthy analytics first, then focused tests on the traffic you already have. What wins gets built in.' },
    { icon: 'cards-three', title: 'Made for your marketing team', text: 'Reusable parts and a CMS your team runs without developers. New pages in hours, not sprints.' },
    { icon: 'rocket', title: 'Growth goes on after launch', text: 'A shared monthly roadmap: new product and campaign pages, technical care, and the next round of improvements.' },
  ],
} as const;

/* ---------- Announcement card, bottom right ---------- */
export const notice = {
  title: ['PRAXIS', 'Playbooks'],
  text: '48 growth plays for B2B SaaS websites',
  link: 'Explore the plays',
} as const;
