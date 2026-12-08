export interface HeroSlide {
  id: string;
  indexLabel: string;
  category: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  targetSection: string;
  ctaLabel: string;
}

export interface ProjectWork {
  id: string;
  title: string;
  category: 'Full-Stack' | 'Systems' | 'Interactive';
  year: string;
  role: string;
  summary: string;
  challenge: string;
  architecture: string;
  outcome: string;
  stack: string[];
  image?: string;
  imageAlt?: string;
  accentDiagram?: 'pipeline' | 'telemetry';
  liveDemoNote: string;
}

export interface ClientReview {
  id: string;
  name: string;
  role: string;
  organization: string;
  project: string;
  quote: string;
  outcomeMetric: string;
}

export type HobbyId =
  | 'chess'
  | 'guitar'
  | 'coding'
  | 'cycling'
  | 'morse'
  | 'mathematics'
  | 'calculus'
  | 'physics'
  | 'chemistry';

export interface HobbyItem {
  id: HobbyId;
  title: string;
  discipline: string;
  description: string;
  actionLabel: string;
  highlight: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'fullstack-architecture',
    indexLabel: '01 / 03',
    category: 'Full-Stack Engineering',
    title: 'Resilient web systems built from database index to micro-interaction.',
    subtitle:
      'Architecting end-to-end TypeScript applications, low-latency APIs, and responsive interfaces designed for clarity under load.',
    image: '/src/assets/images/hero_banner_studio_1796745677882.jpg',
    imageAlt: 'Minimalist fullstack developer workstation with ultrawide display and mechanical keyboard',
    targetSection: '#works',
    ctaLabel: 'Enter Portfolio',
  },
  {
    id: 'distributed-craft',
    indexLabel: '02 / 03',
    category: 'Modular Systems',
    title: 'Clean state machines, deterministic backends, and tactile frontend motion.',
    subtitle:
      'Every product combines strict backend data integrity with interfaces that respond cleanly to click, touch, and keyboard input.',
    image: '/src/assets/images/hero_banner_systems_1796745680792.jpg',
    imageAlt: 'Precision anodized aluminum and smoked glass architectural blocks symbolizing modular systems',
    targetSection: '#about',
    ctaLabel: 'Explore Background',
  },
  {
    id: 'interactive-labs',
    indexLabel: '03 / 03',
    category: 'Playable Curiosities',
    title: 'Where software craft meets chess strategy, acoustics, and applied math.',
    subtitle:
      'Challenge an alpha-beta chess engine, strum a synthesized fretboard, or explore live calculus and physics sandboxes below.',
    image: '/src/assets/images/hero_banner_craft_1796745678613.jpg',
    imageAlt: 'Walnut tournament chessboard alongside brass guitar capo and drafting compass',
    targetSection: '#hobbies',
    ctaLabel: 'Open Mini-Games',
  },
];

export const HERO_METRICS = [
  { label: 'Production Experience', value: '7+ Years' },
  { label: 'Shipped Web Platforms', value: '42 Projects' },
  { label: 'API Reliability Target', value: '99.98% SLA' },
  { label: 'Interactive Labs Built', value: '9 Playable' },
];

export const WORKS_DATA: ProjectWork[] = [
  {
    id: 'strata-telemetry',
    title: 'Strata Observability Cloud',
    category: 'Full-Stack',
    year: '2026',
    role: 'Lead Full-Stack Architect',
    summary:
      'Real-time distributed trace ingestion and sub-second analytical dashboard serving multi-tenant SaaS engineering teams.',
    challenge:
      'Engineering teams struggled with 18-second query delays when filtering 40M+ daily span events across region shards.',
    architecture:
      'Built a streaming ingestion worker in Node.js with batch partitioning into PostgreSQL/ClickHouse, backed by a virtualized React canvas UI.',
    outcome: 'Cut p95 query latency from 18.4s to 340ms and onboarded 140+ production teams.',
    stack: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'WebSockets'],
    image: '/src/assets/images/work_cloud_platform_1796745678054.jpg',
    imageAlt: 'Laptop displaying Strata Observability Cloud dark analytical charts on stone surface',
    liveDemoNote: 'Streaming 12,000 events/sec at 60fps UI refresh',
  },
  {
    id: 'atelier-sync',
    title: 'Cadence Collaborative Studio',
    category: 'Interactive',
    year: '2025',
    role: 'Principal Frontend & Sync Engineer',
    summary:
      'Multiplayer spatial whiteboard and hardware-controller canvas supporting conflict-free editing for distributed design teams.',
    challenge:
      'Simultaneous edits from 30+ participants caused cursor jitter and lost state reconciliations on flaky connections.',
    architecture:
      'Implemented CRDT delta synchronization over WebSockets with optimistic local commits and WebGL-accelerated viewport panning.',
    outcome: 'Reduced merge conflicts to zero and increased weekly active workspace sessions by 3.2x.',
    stack: ['TypeScript', 'React', 'CRDT', 'Express', 'Web Audio'],
    image: '/src/assets/images/work_collab_engine_1796745680476.jpg',
    imageAlt: 'Tablet and precision rotary controller demonstrating Cadence Collaborative Studio',
    liveDemoNote: 'Sub-25ms peer cursor propagation across regions',
  },
  {
    id: 'ledgerflow-core',
    title: 'LedgerFlow Clearing Engine',
    category: 'Systems',
    year: '2025',
    role: 'Backend & API Engineer',
    summary:
      'Double-entry financial ledger API with idempotent webhook pipelines, automated reconciliation, and cryptographic audit trails.',
    challenge:
      'Legacy batch settlements took 48 hours to reconcile cross-currency payouts and lacked deterministic retry safety.',
    architecture:
      'Designed serializable PostgreSQL transaction queues with idempotency keys, dead-letter recovery, and strict schema validation.',
    outcome: 'Processed $48M+ in annual volume with zero duplicate settlement incidents.',
    stack: ['Node.js', 'TypeScript', 'PostgreSQL', 'Redis', 'REST'],
    accentDiagram: 'pipeline',
    liveDemoNote: 'Idempotent clearing with deterministic audit logs',
  },
  {
    id: 'resonator-daw',
    title: 'Harmonic Browser Synth',
    category: 'Interactive',
    year: '2024',
    role: 'Creator & Full-Stack Developer',
    summary:
      'Zero-dependency Web Audio polyphonic synthesizer and step sequencer with MIDI hardware bridge and shareable patch URLs.',
    challenge:
      'Browser audio engines often suffer clock drift when rendering complex filter envelopes alongside React state updates.',
    architecture:
      'Decoupled lookahead audio scheduling onto high-precision AudioContext clocks while driving lightweight canvas oscilloscopes.',
    outcome: 'Featured in developer audio showcases with 18,000+ community-created sound patches.',
    stack: ['Web Audio API', 'TypeScript', 'Canvas 2D', 'React'],
    accentDiagram: 'telemetry',
    liveDemoNote: 'Sample-accurate lookahead scheduling under 8ms',
  },
];

export const CLIENT_REVIEWS: ClientReview[] = [
  {
    id: 'rev-1',
    name: 'Elena Rostova',
    role: 'VP of Engineering',
    organization: 'Northstar Logistics',
    project: 'Strata Observability Cloud',
    quote:
      'Before working with Julian, our dispatch dashboard froze whenever operators filtered more than two weeks of fleet telemetry. He redesigned both the SQL indexing pipeline and the React rendering layer, bringing p95 response times under 350ms without adding server spend.',
    outcomeMetric: '-94% query latency in 8 weeks',
  },
  {
    id: 'rev-2',
    name: 'Marcus Sterling',
    role: 'Co-Founder & CPO',
    organization: 'Cadence Labs',
    project: 'Cadence Collaborative Studio',
    quote:
      'Most engineers treat backend sync and frontend feel as separate worlds. Julian bridged both effortlessly—fixing our WebSocket race conditions while crafting keyboard and pointer interactions that our design partners praised immediately.',
    outcomeMetric: '3.2x weekly team retention',
  },
  {
    id: 'rev-3',
    name: 'Dr. Priya Nair',
    role: 'Director of Digital Learning',
    organization: 'Meridian STEM Institute',
    project: 'Interactive Simulation Suite',
    quote:
      'Our students used to tune out during static textbook problem sets. Julian translated calculus, physics, and chemistry concepts into responsive visual simulations that run smoothly on school laptops and tablets alike.',
    outcomeMetric: '+62% lab completion rate across 4 cohorts',
  },
];

export const HOBBIES_LIST: HobbyItem[] = [
  {
    id: 'chess',
    title: 'Chess Arena',
    discipline: 'Strategy & Game Tree Search',
    description:
      'Play a full FIDE-legal match right here against an Alpha-Beta pruning bot or pass-and-play with a friend.',
    actionLabel: 'Play Chess',
    highlight: 'Bot & Local 2P',
  },
  {
    id: 'guitar',
    title: 'Acoustic Guitar',
    discipline: 'Harmony & Web Audio',
    description:
      'Pluck individual strings on an interactive 12-fret neck or strum chord voicings synthesized live in the browser.',
    actionLabel: 'Play Fretboard',
    highlight: 'Live Chord Synth',
  },
  {
    id: 'coding',
    title: 'Algorithmic Coding',
    discipline: 'Graph Traversal & Mazes',
    description:
      'Build obstacle grids and race Breadth-First Search and A* pathfinding solvers step-by-step.',
    actionLabel: 'Run Pathfinder',
    highlight: 'A* & BFS Lab',
  },
  {
    id: 'cycling',
    title: 'Road Cycling',
    discipline: 'Aerodynamics & Cadence',
    description:
      'Dial in gear ratios, cadence, slope gradient, and headwind to compute real-time wattage and climbing velocity.',
    actionLabel: 'Launch Cadence Lab',
    highlight: 'Live Wattage Model',
  },
  {
    id: 'morse',
    title: 'Morse Code',
    discipline: 'CW Telegraphy & Timing',
    description:
      'Encode text into crisp 660Hz audio tones or tap the live telegraph key yourself to decode dots and dashes.',
    actionLabel: 'Open Telegraph',
    highlight: 'Interactive Keyer',
  },
  {
    id: 'mathematics',
    title: 'Mathematics',
    discipline: 'Number Theory & Primes',
    description:
      'Explore an interactive Ulam prime spiral, inspect integer factorizations, and test speed in a prime sprint.',
    actionLabel: 'Explore Primes',
    highlight: 'Ulam Spiral + Quiz',
  },
  {
    id: 'calculus',
    title: 'Calculus',
    discipline: 'Derivatives & Integrals',
    description:
      'Slide tangent probes along curves to inspect instantaneous slopes and converge Riemann sum area partitions.',
    actionLabel: 'Plot Functions',
    highlight: 'Tangent & Integral',
  },
  {
    id: 'physics',
    title: 'Physics',
    discipline: 'Ballistics & Gravity',
    description:
      'Adjust launch angle, velocity, and planetary gravity on a real-time projectile range to strike moving targets.',
    actionLabel: 'Fire Simulation',
    highlight: 'Earth · Moon · Mars',
  },
  {
    id: 'chemistry',
    title: 'Chemistry',
    discipline: 'Stoichiometry & Balance',
    description:
      'Balance chemical equations interactively with live left-and-right atomic mass verification across real reactions.',
    actionLabel: 'Balance Equations',
    highlight: 'Atom Scale Puzzle',
  },
];
