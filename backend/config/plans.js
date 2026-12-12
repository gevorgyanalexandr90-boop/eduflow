// Subscription plans. Prices are in USD.
export const PLANS = [
  {
    id: 'free',
    name: 'Free',
    tagline: 'Start learning the essentials at your own pace.',
    monthly: 0,
    yearly: 0,
    highlight: false,
    features: [
      'Access to all free courses',
      'Preview lessons in every course',
      'Progress tracking & learning stats',
      'Community discussion access',
    ],
    limits: ['Paid courses purchased individually'],
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'Unlimited access to the full course catalog.',
    monthly: 19,
    yearly: 180,
    highlight: true,
    features: [
      'Everything in Free',
      'Unlimited access to every course',
      'Downloadable resources & source code',
      'Certificates of completion',
      'Priority Q&A with instructors',
    ],
    limits: [],
  },
  {
    id: 'premium',
    name: 'Premium',
    tagline: 'For professionals who want guidance and accountability.',
    monthly: 39,
    yearly: 372,
    highlight: false,
    features: [
      'Everything in Pro',
      'Monthly 1:1 mentor session',
      'Career path & portfolio reviews',
      'Early access to new courses',
      'Team seats & progress reports',
    ],
    limits: [],
  },
];

export const PLAN_IDS = PLANS.map((p) => p.id);

/** Plans whose subscription includes every paid course. */
export const UNLIMITED_PLANS = ['pro', 'premium'];
