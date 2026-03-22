// ═════════════════════════════════════════════════════════════
// Mock Data — used when real Supabase data is unavailable
// Enables dashboard to run immediately without API keys
// ═════════════════════════════════════════════════════════════

export const MOCK_STATS = {
  publishedWeek: 23,
  pendingReview: 3,
  engagements24h: 47,
  pendingReplies: 8,
  upcomingEvents: 2,
  failures24h: 0,
};

export const MOCK_PENDING = [
  {
    id: 'mock-001',
    topic: 'Building a RAG system from scratch — what I learned',
    platforms: ['linkedin', 'twitter', 'reddit'],
    status: 'hitl_pending',
    qualityScore: 8.5,
    brief: { angle: 'Practical lessons on chunking strategies and embedding model choices', callToAction: 'What chunking strategy works best for your use case? Drop a comment 👇' },
    platformCopies: {
      linkedin: `Last month I built a RAG pipeline from scratch. Here's what nobody tells you about chunking strategies.\n\nThe naïve approach (split every 500 tokens) destroys your retrieval quality. Here's what actually works:\n\n→ Semantic chunking beats fixed-size every time\n→ Overlap matters more than size\n→ Your embedding model choice changes everything\n\nFull breakdown in the comments. What's been your biggest RAG challenge?`,
      twitter: `Built a RAG pipeline last month. The chunking strategy decision matters 10x more than which LLM you pick. Here's why 🧵`,
      reddit: `I built a RAG pipeline from scratch and documented every mistake. Sharing my chunking strategy comparison (with accuracy numbers) in case it helps someone. TL;DR: semantic > fixed-size, always.`,
    },
    assets: [{ platform: 'linkedin', publicUrl: 'https://placehold.co/1200x627/1A1A2E/6366F1?text=RAG+System', assetType: 'image' }],
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'mock-002',
    topic: 'Why most developers misunderstand async/await',
    platforms: ['linkedin', 'twitter', 'tiktok'],
    status: 'hitl_pending',
    qualityScore: 7.8,
    brief: { angle: 'Mental model correction — it\'s not magic, it\'s cooperative scheduling', callToAction: 'Agree or disagree? Let me know.' },
    platformCopies: {
      linkedin: `Most developers use async/await every day without understanding what it actually does.\n\nHere's the mental model that changed how I write async code:\n\nAsync/await is NOT parallel execution. It's cooperative scheduling on a single thread.\n\nWhen you await, you're saying: "I'm done for now, let someone else run." The event loop picks the next task.\n\nThis is why CPU-heavy work still blocks async code — and why you can't just throw await at a performance problem.`,
      twitter: `Hot take: most devs using async/await don't understand what "await" actually means. It's not parallelism. It's cooperative scheduling. Here's the mental model that matters 🧵`,
    },
    assets: [],
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  {
    id: 'mock-003',
    topic: 'Weekly build-in-public update: shipped the agent orchestration layer',
    platforms: ['linkedin', 'twitter', 'threads'],
    status: 'hitl_pending',
    qualityScore: 7.2,
    brief: { angle: 'Shipped Temporal workflow integration this week', callToAction: 'DM me if you want to dive deeper.' },
    platformCopies: {
      linkedin: `Week 8 of building in public.\n\nShipped this week:\n✅ Temporal.io workflow integration for our content pipeline\n✅ Redis Streams consumer groups for agent communication\n✅ HITL review dashboard MVP\n\nBroke this week:\n❌ Ayrshare rate limit handling (fixed in 3 hours)\n\nLearned: Temporal's sleep() function is genuinely magical for event scheduling.`,
      twitter: `Week 8 build-in-public:\n\n✅ Temporal.io workflows live\n✅ Redis Streams consumer groups\n✅ HITL dashboard MVP\n\nBiggest lesson: observable pipelines > fast pipelines`,
    },
    assets: [],
    createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
  },
];

export const MOCK_AGENT_HEALTH = [
  { agentName: 'strategy-agent',   status: 'healthy',  lastHeartbeat: new Date(Date.now() - 45_000).toISOString(), processedCount: 142, errorCount: 0 },
  { agentName: 'design-agent',     status: 'healthy',  lastHeartbeat: new Date(Date.now() - 30_000).toISOString(), processedCount: 98,  errorCount: 2 },
  { agentName: 'publisher-agent',  status: 'healthy',  lastHeartbeat: new Date(Date.now() - 60_000).toISOString(), processedCount: 87,  errorCount: 0 },
  { agentName: 'engagement-agent', status: 'healthy',  lastHeartbeat: new Date(Date.now() - 20_000).toISOString(), processedCount: 213, errorCount: 1 },
  { agentName: 'event-agent',      status: 'healthy',  lastHeartbeat: new Date(Date.now() - 50_000).toISOString(), processedCount: 14,  errorCount: 0 },
  { agentName: 'monitor-agent',    status: 'healthy',  lastHeartbeat: new Date(Date.now() - 5_000).toISOString(),  processedCount: 2891, errorCount: 0 },
];

export const MOCK_ENGAGEMENT = [
  {
    id: 'eng-001',
    platform: 'linkedin',
    authorHandle: 'sarah_devs',
    authorDisplayName: 'Sarah Chen 🚀',
    messageText: 'This is exactly the mental model I needed. Have you written about how this applies to Node.js worker threads too?',
    sentiment: 'question',
    aiDraftReply: "Great question Sarah! Worker threads add true parallelism on top of the cooperative model — they're a separate V8 instance with their own event loop. Worth a follow-up post. DM me if you want to chat more!",
    hitlStatus: 'pending_review',
    receivedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
  },
  {
    id: 'eng-002',
    platform: 'twitter',
    authorHandle: 'code_ninja_42',
    authorDisplayName: 'CodeNinja',
    messageText: 'Finally someone says it! I\'ve been explaining this to my team for months. Sharing this thread.',
    sentiment: 'positive',
    aiDraftReply: "Appreciate it! The mental model shift from 'parallel' to 'cooperative' changes everything. Good luck convincing the team 💪",
    hitlStatus: 'pending_review',
    receivedAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
  },
  {
    id: 'eng-003',
    platform: 'reddit',
    authorHandle: 'devforever99',
    authorDisplayName: 'devforever99',
    messageText: 'Buy my course on async programming! Link in bio.',
    sentiment: 'spam',
    aiDraftReply: '',
    hitlStatus: 'pending_review',
    receivedAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
  },
];

export const MOCK_EVENTS = [
  {
    id: 'evt-001',
    title: 'Building AI-Powered Dev Tools — Live Workshop',
    description: 'A hands-on workshop covering agentic workflows, prompt engineering patterns, and integrating AI into your development pipeline.',
    eventDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(),
    location: 'Online (Zoom)',
    status: 'announced',
    platforms: ['linkedin', 'facebook'],
    lumaUrl: 'https://lu.ma/ai-dev-tools-workshop',
    registrationCount: 47,
    promotionStages: [
      { stage: 'announcement', label: '📢 Event Announcement', scheduledAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), done: true },
      { stage: 'early_bird',   label: '🐦 Early Bird Reminder', scheduledAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), done: false },
      { stage: 'reminder_7d',  label: '⏰ 1 Week Reminder',     scheduledAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), done: false },
      { stage: 'reminder_24h', label: '🔔 Last Call',           scheduledAt: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(), done: false },
    ],
  },
];

export const MOCK_RATE_LIMITS = {
  linkedin:  { used: 2, limit: 5,  remaining: 3 },
  twitter:   { used: 7, limit: 15, remaining: 8 },
  instagram: { used: 1, limit: 3,  remaining: 2 },
  tiktok:    { used: 0, limit: 3,  remaining: 3 },
  youtube:   { used: 0, limit: 2,  remaining: 2 },
  facebook:  { used: 1, limit: 3,  remaining: 2 },
  reddit:    { used: 1, limit: 2,  remaining: 1 },
  threads:   { used: 3, limit: 10, remaining: 7 },
};
