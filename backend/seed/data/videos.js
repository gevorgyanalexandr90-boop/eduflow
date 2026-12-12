// Real, topic-matched YouTube lessons for the sample catalog.
// Every video was checked against YouTube's oEmbed endpoint. Lengths are approximate (seconds)
// and were used by an earlier plan that spread lessons across one long video.

const V = {
  react: { id: 'bMknfKXIFA8', length: 42900 }, // freeCodeCamp — React Course (Bob Ziroll)
  javascript: { id: 'PkZNo7MFNFg', length: 12400 }, // freeCodeCamp — Learn JavaScript, Full Course
  node: { id: 'Oe421EPjeBE', length: 28800 }, // freeCodeCamp — Node.js and Express.js Full Course
  python: { id: 'rfscVS0vtbw', length: 16000 }, // freeCodeCamp — Learn Python, Full Course
  pandas: { id: 'vmEHCJofslg', length: 3600 }, // Keith Galli — Complete Python Pandas Tutorial
  sql: { id: 'HXV3zeQKqGY', length: 15600 }, // freeCodeCamp — SQL Tutorial, Full Database Course
  ml: { id: 'i_LwzRVP7bg', length: 14000 }, // freeCodeCamp — Machine Learning for Everybody
  llm: { id: 'zjkBMFhNj_g', length: 3600 }, // Andrej Karpathy — Intro to Large Language Models
  figma: { id: 'FTFaQWZBqQ8', length: 1440 }, // AJ&Smart — Figma UI Design Tutorial
  uxResearch: { id: 'dDVQthdknyc', length: 3600 }, // Google UX Design — Conduct UX Research
  flutter: { id: 'VPvVD8t02U8', length: 133000 }, // freeCodeCamp — Flutter Course for Beginners
  aws: { id: 'SOTamWNgDKc', length: 48000 }, // freeCodeCamp — AWS Cloud Practitioner (Andrew Brown)
  docker: { id: '3c-iBn73dDE', length: 10800 }, // TechWorld with Nana — Docker Tutorial
  kubernetes: { id: 'X48VuDVv0do', length: 14400 }, // TechWorld with Nana — Kubernetes Tutorial
  growth: { id: 'T9ikpoF2GH0', length: 3800 }, // Y Combinator — How to Get Users and Grow
  apiSecurity: { id: 'YYe0FdfdgDU', length: 5200 }, // freeCodeCamp — OWASP API Security Top 10
  devSecOps: { id: 'F5KJVuii0Yw', length: 5300 }, // freeCodeCamp — Web App Vulnerabilities
};

// A short intro video per course (2–25 min). It plays as the course's first lesson,
// which is also the free preview on the course page.
const INTROS = {
  'Modern React': 'Tn6-PIqc4UM', // Fireship — React in 100 Seconds
  'JavaScript Fundamentals': 'DHjqpvDnNGE', // Fireship — JavaScript in 100 Seconds
  'Node.js & Express': 'ENrzD9HAZK4', // Fireship — Node.js Ultimate Beginner's Guide in 7 Easy Steps
  'Python for Data Analysis': 'x7X9w_GIm1s', // Fireship — Python in 100 Seconds
  'SQL for Analysts': 'zsjvFFKOm3c', // Fireship — SQL Explained in 100 Seconds
  'Machine Learning Foundations': 'PeMlggyqz0Y', // Fireship — Machine Learning Explained in 100 Seconds
  'Building LLM-Powered': 'LPZh9BOjkQs', // 3Blue1Brown — Large Language Models explained briefly
  'UI Design Systems': 'FTFaQWZBqQ8', // AJ&Smart — Figma UI Design Tutorial in 24 Minutes
  'UX Research Essentials': 'yBYd5USasXg', // NN/g — Five User Interview Mistakes to Avoid
  'Flutter': 'lHhRhPV--G0', // Fireship — Flutter in 100 seconds
  'SwiftUI': 'nAchMctX4YA', // Fireship — Swift in 100 Seconds
  'AWS Cloud Practitioner': 'JIbIYCM48to', // Fireship — Top 50+ AWS Services Explained in 10 Minutes
  'Docker & Kubernetes': 'Gjnup-PuquQ', // Fireship — Docker in 100 Seconds
  'Growth Marketing': 'hyYCn_kAngI', // Y Combinator — How to Get Your First Customers
  'Web Application Security': '4YOpILi9Oxs', // Fireship — 7 Security risks you should never take as a developer
};

const findKey = (obj, title) => Object.keys(obj).find((prefix) => title.startsWith(prefix));

/** The short intro video for a course, or null. */
export function introVideoUrl(courseTitle) {
  const key = findKey(INTROS, courseTitle);
  return key ? watchUrl(INTROS[key]) : null;
}

// Stanford CS193p (Spring 2025) — one lecture per SwiftUI lesson.
const STANFORD_SWIFTUI = [
  'kCjDulwChRQ', '63UHypFKRRM', 'B42CuI0RO7Y', 'IvOF3Bmk-94', 'u6cgk1W6EXE', 'tvVj6MSBhBA', 'RYemrq0e7KM', 'OZK7_p1G8Pw',
  'o3D3rqh-IVA', 'NnJ91M9PRYo', 'PXcl5cjVNT0', 'gNok5P7HLCw', 'k9wjAdgUY0A', '1PDZl0LPryw', 'F0nefFT2Uik', 'skECWIKpBVY',
];

/**
 * For each course (by title prefix): which video each section uses.
 * A single entry applies to every section.
 */
const LEGACY_COURSE_VIDEOS = {
  'Modern React': [V.react],
  'JavaScript Fundamentals': [V.javascript],
  'Node.js & Express': [V.node],
  'Python for Data Analysis': [V.python, V.pandas, V.pandas, V.pandas],
  'SQL for Analysts': [V.sql],
  'Machine Learning Foundations': [V.ml],
  'Building LLM-Powered': [V.llm],
  'UI Design Systems': [V.figma],
  'UX Research Essentials': [V.uxResearch],
  'Flutter': [V.flutter],
  'AWS Cloud Practitioner': [V.aws],
  'Docker & Kubernetes': [V.docker, V.kubernetes, V.kubernetes],
  'Growth Marketing': [V.growth],
  'Web Application Security': [V.devSecOps, V.apiSecurity, V.apiSecurity, V.devSecOps],
};

/** Short videos used for single sections (lengths approximate, seconds). */
const S = {
  reactMosh: { id: 'SqcY0GlETPk', length: 4800 }, // Programming with Mosh — React Tutorial for Beginners
  reactHooks: { id: 'TNhaISOUy6Q', length: 800 }, // Fireship — 10 React Hooks Explained
  tdd: { id: 'Jv2uxzhPFl4', length: 600 }, // Fireship — Test-Driven Development
  js100: { id: 'lkIFF4maKMU', length: 720 }, // Fireship — 100+ JavaScript Concepts you Need to Know
  closures: { id: 'vKJpN5FAeF4', length: 300 }, // Fireship — Closures Explained in 100 Seconds
  asyncAwait: { id: 'vn3tm0quoqE', length: 660 }, // Fireship — The Async Await Episode I Promised
  postgres: { id: 'n2Fluyr3lbc', length: 160 }, // Fireship — PostgreSQL in 100 Seconds
  sessionToken: { id: 'UBUNrFtufWo', length: 160 }, // Fireship — Session vs Token Authentication
  restApis: { id: '-MTSQjw5DrM', length: 700 }, // Fireship — RESTful APIs in 100 Seconds
  dataAnalysis: { id: 'r-uOLxNrNk8', length: 15000 }, // freeCodeCamp — Data Analysis with Python
  matplotlib: { id: 'UO98lJQ3QGI', length: 2100 }, // Corey Schafer — Matplotlib Tutorial
  dbDesign: { id: 'ztHopE5Wnpc', length: 30000 }, // freeCodeCamp — Database Design Course
  neuralNet: { id: 'aircAruvnKk', length: 1100 }, // 3Blue1Brown — But what is a neural network?
  gradient: { id: 'IHZwWFHWa-w', length: 1250 }, // 3Blue1Brown — Gradient descent
  tensorflow: { id: 'i8NETqtGHms', length: 160 }, // Fireship — TensorFlow in 100 Seconds
  transformers: { id: 'wjZofJX0v4M', length: 1600 }, // 3Blue1Brown — Transformers, the tech behind LLMs
  attention: { id: 'eMlx5fFNoYc', length: 1560 }, // 3Blue1Brown — Attention in transformers
  buildGpt: { id: 'kCc8FmEb1nY', length: 7000 }, // Andrej Karpathy — Let's build GPT
  figmaCourse: { id: 'AOk4JoPw1xw', length: 7200 }, // MJ — The Figma Tutorial for Beginners
  figmaAutoLayout: { id: '1odqpkfkDL8', length: 1500 }, // Figma — A Guide to Auto Layout
  figmaLesson: { id: '_DUUpeQVybY', length: 900 }, // Figma — Lesson 7: Auto layout
  probing: { id: '1bionYPAPhg', length: 300 }, // NN/g — Probing in User Interviews
  affinity: { id: 'L49s5ZYbVa8', length: 300 }, // NN/g — Affinity Diagramming in Workshops
  dart: { id: 'NrO0CJCbYLA', length: 160 }, // Fireship — Dart in 100 Seconds
  firebase: { id: 'vAoB4VbhRzM', length: 160 }, // Fireship — Firebase in 100 Seconds
  terraform: { id: 'tomUWcQ0P3k', length: 160 }, // Fireship — Terraform in 100 Seconds
  aws2020: { id: '3hLmDS179YE', length: 14000 }, // freeCodeCamp — AWS Cloud Practitioner 2020
  cicd: { id: 'scEDHsr3APg', length: 160 }, // Fireship — DevOps CI/CD Explained in 100 Seconds
  talkToUsers: { id: 'z1iF1c8w5Lg', length: 1300 }, // Y Combinator — How To Talk To Users
  firstCustomers: { id: 'hyYCn_kAngI', length: 1370 }, // Y Combinator — How to Get Your First Customers
  sqlInjection: { id: 'ciNHn38EyRc', length: 1000 }, // Computerphile — Running an SQL Injection Attack
  passwords: { id: '8ZtInClXe1Q', length: 900 }, // Computerphile — How NOT to Store Passwords
};

/** A different video for every section of every course (by course title prefix). */
const SECTION_VIDEOS = {
  'Modern React': [S.reactMosh, S.reactHooks, V.react, S.tdd],
  'JavaScript Fundamentals': [V.javascript, S.js100, S.closures, S.asyncAwait],
  'Node.js & Express': [V.node, S.postgres, S.sessionToken, S.restApis],
  'Python for Data Analysis': [V.python, V.pandas, S.dataAnalysis, S.matplotlib],
  'SQL for Analysts': [V.sql, S.postgres, S.dbDesign],
  'Machine Learning Foundations': [V.ml, S.neuralNet, S.gradient, S.tensorflow],
  'Building LLM-Powered': [V.llm, S.transformers, S.attention, S.buildGpt],
  'UI Design Systems': [S.figmaCourse, S.figmaAutoLayout, S.figmaLesson, V.figma],
  'UX Research Essentials': [V.uxResearch, S.probing, S.affinity],
  'Flutter': [S.dart, V.flutter, S.firebase],
  'AWS Cloud Practitioner': [V.aws, S.terraform, S.sessionToken, S.aws2020],
  'Docker & Kubernetes': [V.docker, V.kubernetes, S.cicd],
  'Growth Marketing': [V.growth, S.firstCustomers, S.talkToUsers],
  'Web Application Security': [V.devSecOps, S.sqlInjection, S.passwords, V.apiSecurity],
};


/**
 * One distinct video per lesson (by course title prefix), in curriculum order.
 * The first lesson is the course intro (INTROS), so each list starts at lesson 2.
 */
const LESSON_VIDEOS = {
  'Modern React': [
    'KCrXgy8qtjM', // Vite in 100 Seconds
    'SqcY0GlETPk', // Mosh — React Tutorial for Beginners (JSX, components, props)
    'O6P86uwfdR0', // useState explained
    'bMknfKXIFA8', // freeCodeCamp — React Course (data flow)
    '0ZJgIjIuY7U', // useEffect explained
    'TNhaISOUy6Q', // Fireship — 10 React Hooks Explained
    'Sklc_fQBmcs', // Next.js in 100 Seconds (routing)
    '_shA5Xwe8_4', // Redux in 100 Seconds (data)
    'zQnBQ4tB3ZA', // TypeScript in 100 Seconds
    'Jv2uxzhPFl4', // Test-Driven Development
    'mr15Xzb1Ook', // Tailwind in 100 Seconds
    'scEDHsr3APg', // CI/CD Explained (deploying)
  ],
  'JavaScript Fundamentals': [
    'PkZNo7MFNFg', // freeCodeCamp — Learn JavaScript
    'lkIFF4maKMU', // 100+ JavaScript Concepts
    'Ug4ChzopcE4', // Net Ninja — Classes
    'g2o22C3CRfU', // Big-O notation (loops)
    'rf60MejMz3E', // Recursion (functions)
    'R8rmfD9Y5-c', // 8 Must Know Array Methods
    'NIq3qLaHCIs', // Array/Object Destructuring
    'vKJpN5FAeF4', // Closures Explained
    '0ik6X4DJKCc', // DOM crash course
    'XF1_MlZ5l6M', // Event Listeners
    'vn3tm0quoqE', // Async/Await
  ],
  'Node.js & Express': [
    '-MTSQjw5DrM', // RESTful APIs in 100 Seconds
    'Oe421EPjeBE', // freeCodeCamp — Node.js and Express.js
    'ztHopE5Wnpc', // Database Design Course
    'n2Fluyr3lbc', // PostgreSQL in 100 Seconds
    '-bt_y4Loofg', // MongoDB in 100 Seconds
    '8ZtInClXe1Q', // How NOT to Store Passwords
    '7Q17ubqLfaM', // JWT explained
    'UBUNrFtufWo', // Session vs Token Authentication
    '1BfCnjr_Vjg', // WebSockets in 100 Seconds
    'G1rOthIU-uo', // Redis in 100 Seconds
    'JKxlsvZXG7c', // NGINX Explained
  ],
  'Python for Data Analysis': [
    '_uQrJ0TkZlc', // Mosh — Python for Beginners
    'rfscVS0vtbw', // freeCodeCamp — Learn Python
    'ZyhVh-qRZPA', // Corey Schafer — Pandas Part 1
    'vmEHCJofslg', // Keith Galli — Complete Pandas Tutorial
    'r-uOLxNrNk8', // freeCodeCamp — Data Analysis with Python
    'txMdrV1Ut64', // Corey Schafer — Grouping and Aggregating
    'QUT1VHiLmmI', // NumPy tutorial
    'UFuo7EHI8zc', // Corey Schafer — Dates and Time Series
    'UO98lJQ3QGI', // Corey Schafer — Matplotlib
    'HW29067qVWk', // Jupyter Notebook tutorial
  ],
  'SQL for Analysts': [
    'k7wWlMpKoLQ', // OWOX — Basic SQL
    'va5mpai_gos', // OWOX — Basic SQL Queries (Lesson 2)
    'HXV3zeQKqGY', // freeCodeCamp — SQL Full Course
    'PA0vh74_xyk', // SQL Complete Course
    'n2Fluyr3lbc', // PostgreSQL in 100 Seconds
    'ztHopE5Wnpc', // Database Design Course
    'W2Z7fbCLSTw', // 7 Database Paradigms
  ],
  'Machine Learning Foundations': [
    'i8NETqtGHms', // TensorFlow in 100 Seconds
    'i_LwzRVP7bg', // freeCodeCamp — Machine Learning for Everybody
    'nk2CQITm_eo', // StatQuest — Linear Regression
    '_L39rN6gz7Y', // StatQuest — Decision Trees
    '3CC4N4z3GJc', // StatQuest — Gradient Boost
    '4jRBRDbJemM', // StatQuest — ROC and AUC
    'fSytzGwwBVw', // StatQuest — Cross Validation
    '4b5d3muPQmA', // StatQuest — K-means clustering
    'aircAruvnKk', // 3Blue1Brown — Neural networks
  ],
  'Building LLM-Powered': [
    'zjkBMFhNj_g', // Karpathy — Intro to LLMs
    'bZQun8Y4L2A', // Karpathy — State of GPT
    'klTvEwg3oJ4', // Vector databases
    'zduSFxRajkE', // Karpathy — Tokenizer
    'T-D1OfcDW1M', // What is RAG?
    '7xTGNNLPyMI', // Karpathy — Deep Dive into LLMs
    '9-Jl0dxWQs8', // 3Blue1Brown — How LLMs store facts
    'eMlx5fFNoYc', // 3Blue1Brown — Attention
    'wjZofJX0v4M', // 3Blue1Brown — Transformers
    'kCc8FmEb1nY', // Karpathy — Let's build GPT
  ],
  'UI Design Systems': [
    'e7J7Ng2eeoQ', // Figma — Styles and variables
    'nITbdDFpPvY', // Figma — Intro
    '1odqpkfkDL8', // Figma — A Guide to Auto Layout
    'bYwsteDMo7o', // Figma — Components
    '_DUUpeQVybY', // Figma — Auto layout lesson
    'AOk4JoPw1xw', // The Figma Tutorial for Beginners
    'LSgbL8zt0Ns', // Figma — Check-in
    'mr15Xzb1Ook', // Tailwind in 100 Seconds (responsive grids in code)
    'G-qplUWjVd0', // Figma — Libraries
    'OEV8gMkCHXQ', // 100+ CSS concepts (developer hand-off)
  ],
  'UX Research Essentials': [
    'dDVQthdknyc', // Google UX — Conduct UX Research
    '5NPJpQd14bY', // NN/g — Checklist for Moderating a User Test
    '1bionYPAPhg', // NN/g — Probing in User Interviews
    'n8MnoJyl3W4', // NN/g — Usability Testing 101
    'ltobJ-R_vyw', // NN/g — 3 Ways to Test Your Survey
    'L49s5ZYbVa8', // NN/g — Affinity Diagramming
    'V-An4Jfplew', // NN/g — Facilitation techniques
  ],
  'Flutter': [
    'NrO0CJCbYLA', // Dart in 100 Seconds
    'b_sQ9bMltGU', // Flutter Widget of the Week
    'wE7khGHVkYY', // Stateless widgets
    'AqCMFXEmf3w', // Stateful widgets
    'VPvVD8t02U8', // freeCodeCamp — Flutter Course
    'vAoB4VbhRzM', // Firebase in 100 Seconds
    'yI-8QHpGIP4', // AnimatedContainer
    'Be9UH1kXFDw', // Hero animations
  ],
  'AWS Cloud Practitioner': [
    'SOTamWNgDKc', // freeCodeCamp — AWS Cloud Practitioner
    '3hLmDS179YE', // freeCodeCamp — AWS Cloud Practitioner 2020
    'W2Z7fbCLSTw', // 7 Database Paradigms
    'UVR9lhUGAyU', // DNS Explained
    'UBUNrFtufWo', // Session vs Token Authentication
    'tomUWcQ0P3k', // Terraform in 100 Seconds
    'rrB13utjYV4', // Linux in 100 Seconds
  ],
  'Docker & Kubernetes': [
    'rIrNIzy6U_g', // 100+ Docker Concepts
    '3c-iBn73dDE', // TechWorld with Nana — Docker Tutorial
    'PziYflu8cB8', // Kubernetes Explained in 100 Seconds
    'X48VuDVv0do', // TechWorld with Nana — Kubernetes Tutorial
    'JKxlsvZXG7c', // NGINX Explained
    'scEDHsr3APg', // CI/CD Explained
    'tomUWcQ0P3k', // Terraform in 100 Seconds
    'I4EWvMFj37g', // Bash in 100 Seconds
  ],
  'Growth Marketing': [
    'T9ikpoF2GH0', // YC — How to Get Users and Grow
    'lL6GdUHIBsM', // YC — How to Set KPIs and Goals
    'rP7bpYsfa6Q', // YC — Tips for technical founders
    'z1iF1c8w5Lg', // YC — How To Talk To Users
    '1hHMwLxN6EM', // YC — How to Plan an MVP
    'fdD4y4Civp4', // YC — Consumer Startup Metrics
    '_mKeVGSqQac', // YC — B2B Startup Metrics
  ],
  'Web Application Security': [
    'F5KJVuii0Yw', // freeCodeCamp — Web App Vulnerabilities
    'YYe0FdfdgDU', // freeCodeCamp — OWASP API Security Top 10
    'ciNHn38EyRc', // Computerphile — SQL Injection
    'L5l9lSnNMxg', // Computerphile — Cross Site Scripting
    'UBUNrFtufWo', // Session vs Token Authentication
    '7U-RbOKanYs', // Computerphile — Password Cracking
    '7Q17ubqLfaM', // JWT explained
    '8ZtInClXe1Q', // Computerphile — How NOT to Store Passwords
    'scEDHsr3APg', // CI/CD Explained
  ],
};

const watchUrl = (id, start = 0) => `https://www.youtube.com/watch?v=${id}${start > 0 ? `&t=${start}s` : ''}`;

/**
 * Returns one video URL per lesson, in curriculum order. The first lesson gets the course's short intro.
 * `sections` is the catalog shape: [[sectionTitle, [[lessonTitle, minutes], ...]], ...]
 */
export function lessonVideoUrls(courseTitle, sections, { withIntro = true, plan = LESSON_VIDEOS } = {}) {
  const urls = plan === LESSON_VIDEOS ? perLessonUrls(courseTitle, sections) : sectionUrls(courseTitle, sections, plan);
  const intro = withIntro && introVideoUrl(courseTitle);
  if (intro && urls.length) urls[0] = intro;
  return urls;
}

/** URL lists produced by earlier versions of this file, used to upgrade existing databases safely. */
export function legacyLessonVideoUrls(courseTitle, sections) {
  return [
    lessonVideoUrls(courseTitle, sections, { withIntro: false, plan: LEGACY_COURSE_VIDEOS }),
    lessonVideoUrls(courseTitle, sections, { withIntro: true, plan: LEGACY_COURSE_VIDEOS }),
    lessonVideoUrls(courseTitle, sections, { withIntro: true, plan: SECTION_VIDEOS }),
  ];
}

function perLessonUrls(courseTitle, sections) {
  const key = findKey(LESSON_VIDEOS, courseTitle);
  if (!key) return sectionUrls(courseTitle, sections, SECTION_VIDEOS);
  const ids = LESSON_VIDEOS[key];
  const count = sections.reduce((n, [, lessons]) => n + lessons.length, 0);
  // Index 0 is replaced by the intro; the rest map one-to-one.
  return Array.from({ length: count }, (_, i) => watchUrl(i === 0 ? ids[0] : ids[(i - 1) % ids.length]));
}

function sectionUrls(courseTitle, sections, planMap) {
  if (courseTitle.startsWith('SwiftUI')) {
    let i = 0;
    return sections.flatMap(([, lessons]) => lessons.map(() => watchUrl(STANFORD_SWIFTUI[i++ % STANFORD_SWIFTUI.length])));
  }

  const key = findKey(planMap, courseTitle);
  const plan = key ? planMap[key] : [V.javascript];
  const offsets = new Map(); // video id → next start offset (seconds)

  return sections.flatMap(([, lessons], si) => {
    const video = plan[Math.min(si, plan.length - 1)];
    return lessons.map(([, minutes]) => {
      const start = offsets.get(video.id) || 0;
      offsets.set(video.id, (start + minutes * 60) % Math.max(video.length - 300, 60));
      return watchUrl(video.id, start);
    });
  });
}
