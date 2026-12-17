// Everyday words people type into the course search, per course page slug.
// The search also reads each course's title and description; these cover the
// words that aren't in them (e.g. "website" -> Full Stack, "logo" -> Graphics).
// Lower case; plurals and small typos are handled by the search itself.

export const COURSE_KEYWORDS: Record<string, string[]> = {
  "full-stack-software-engineering": [
    "website", "web", "web development", "web developer", "web design", "site", "webpage", "landing page",
    "coding", "code", "programming", "programmer", "developer", "software", "software engineer",
    "frontend", "backend", "fullstack", "javascript", "typescript", "react", "nextjs", "node", "html", "css",
    "api", "app", "mobile app", "android", "ios", "react native", "tech", "build website", "computer science",
  ],
  "ui-ux-design-mastery": [
    "ui", "ux", "user interface", "user experience", "figma", "app design", "website design", "web design",
    "wireframe", "prototype", "product design", "interface", "usability", "design",
  ],
  "commercial-graphics-design": [
    "graphics", "graphic design", "logo", "flyer", "poster", "banner", "brand identity", "branding",
    "photoshop", "illustrator", "canva", "coreldraw", "print", "typography", "social media design", "design",
  ],
  "3d-design-and-commercial-animation": [
    "3d", "animation", "animate", "blender", "render", "modelling", "modeling", "motion graphics",
    "cartoon", "architecture visual", "product render", "vfx", "design",
  ],
  "data-analytics-and-business-intelligence": [
    "data", "data analysis", "data analyst", "analytics", "excel", "spreadsheet", "sql", "power bi",
    "tableau", "dashboard", "report", "reporting", "business intelligence", "bi", "statistics",
  ],
  "cyber-security-and-ethical-defense": [
    "cyber", "cybersecurity", "security", "hacking", "hacker", "ethical hacking", "penetration testing",
    "pentest", "network security", "firewall", "malware", "infosec", "protect", "scam",
  ],
  "digital-product-design": [
    "product", "product design", "product manager", "product management", "mvp", "startup product",
    "prototype", "launch", "design",
  ],
  "b2b-b2c-lead-generation-and-consultative-sales-pitch": [
    "sales", "sell", "selling", "leads", "lead generation", "cold email", "outreach", "prospecting",
    "pitch", "closing", "customers", "clients", "b2b", "b2c", "crm", "marketing",
  ],
  "executive-virtual-assistant-and-remote-operations": [
    "virtual assistant", "va", "assistant", "admin", "administrative", "secretary", "remote work",
    "remote job", "work from home", "calendar", "email management", "customer support", "operations",
  ],
  "database-engineering-and-administration": [
    "database", "databases", "sql", "postgresql", "postgres", "mysql", "dba", "data storage", "queries",
    "backend", "data",
  ],
  "social-media-management-and-brand-growth": [
    "social media", "instagram", "tiktok", "facebook", "twitter", "x", "youtube", "linkedin",
    "content creation", "content creator", "influencer", "reels", "followers", "community manager",
    "brand growth", "marketing",
  ],
  "applied-ai-mastery": [
    "ai", "artificial intelligence", "chatgpt", "gpt", "claude", "gemini", "prompt", "prompting",
    "automation", "no code", "ai video", "ai images", "machine learning", "bots",
  ],
  "brand-host-media-presenter-and-commercial-ambassador": [
    "presenter", "host", "mc", "anchor", "broadcasting", "radio", "tv", "podcast", "public speaking",
    "speaking", "on camera", "voice", "brand ambassador", "ambassador", "influencer", "media",
  ],
  "modern-project-management": [
    "project management", "project manager", "pm", "pmp", "agile", "scrum", "jira", "planning",
    "team lead", "management", "manager",
  ],
  "full-funnel-digital-marketing": [
    "marketing", "digital marketing", "ads", "advert", "advertising", "facebook ads", "google ads",
    "meta ads", "email marketing", "copywriting", "funnel", "affiliate", "promotion", "online marketing",
  ],
  "search-engine-optimization-seo": [
    "seo", "google ranking", "rank on google", "search engine", "keywords", "website traffic", "traffic",
    "blog", "blogging", "website", "marketing",
  ],
  "e-commerce-store-development-and-operations": [
    "ecommerce", "e commerce", "online store", "online shop", "shop", "store", "shopify", "woocommerce",
    "sell online", "online business", "dropshipping", "website",
  ],
  "digital-business-analysis-and-visual-intelligence": [
    "business analysis", "business analyst", "ba", "requirements", "process", "kpi", "dashboard",
    "strategy", "data",
  ],
  "applied-data-science-and-knowledge-discovery": [
    "data science", "data scientist", "python", "machine learning", "ml", "ai", "pandas", "prediction",
    "statistics", "data",
  ],
  "cloud-computing-and-devops-engineering": [
    "cloud", "aws", "azure", "google cloud", "devops", "docker", "kubernetes", "linux", "server",
    "servers", "hosting", "deployment", "infrastructure",
  ],
  "portfolio-building-starting-from-zero-interviews-and-online-opportunities": [
    "portfolio", "cv", "resume", "interview", "job", "jobs", "career", "freelance", "freelancing",
    "upwork", "fiverr", "experience", "beginner",
  ],
  "digital-mindset-discipline-communication-and-goal-setting": [
    "mindset", "discipline", "communication", "goals", "goal setting", "motivation", "soft skills",
    "productivity", "beginner",
  ],
  "smart-online-learning-and-navigating-digital-career-paths": [
    "career", "career path", "tech career", "which course", "online learning", "study", "beginner",
    "get into tech",
  ],
  "complete-digital-and-computer-foundations": [
    "computer", "computer basics", "typing", "keyboard", "microsoft office", "word", "excel", "beginner",
    "digital literacy", "internet",
  ],
  "get-to-know-legal-registration-of-business-in-nigeria-guide-to-cac-nrs-and-others": [
    "cac", "business registration", "register business", "business name", "company registration",
    "limited company", "ltd", "nigeria business", "legal", "nrs", "tax", "startup",
  ],
  "business-operations-planning-pitch-deck-and-scale-frameworks": [
    "business plan", "pitch deck", "investors", "funding", "fundraising", "startup", "operations",
    "scale", "grow business", "sop", "entrepreneur", "small business",
  ],
  "advanced-business-registration-and-corporate-entity-setup-sprints": [
    "memart", "incorporation", "company", "trademark", "intellectual property", "feasibility study",
    "business model canvas", "cac", "legal", "startup",
  ],
  "annual-returns-compliance-and-regulatory-filings": [
    "annual returns", "compliance", "tax", "tcc", "tax clearance", "filing", "cac", "regulatory",
    "nrs", "legal",
  ],
  "introduction-to-ai-smart-online-research-and-digital-opportunities": [
    "ai", "chatgpt", "research", "google search", "online opportunities", "make money online",
    "beginner", "free",
  ],
  "mastering-the-internet-and-web-browsers": [
    "internet", "browser", "chrome", "google", "web", "online safety", "email", "beginner", "free",
  ],
  "everyday-workspace-productivity-tools": [
    "microsoft office", "ms word", "word", "excel", "powerpoint", "google docs", "google sheets",
    "spreadsheet", "office tools", "productivity", "free",
  ],
  "computer-basics-for-beginners": [
    "computer", "computer basics", "laptop", "windows", "files", "typing", "beginner", "free",
  ],
};
