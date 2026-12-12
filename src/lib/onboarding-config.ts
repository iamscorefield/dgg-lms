// Shared (client + server) settings for onboarding alerts, consultation calls
// and the admin Onboarding Tracker. Nothing secret lives here.

/** Who gets every sign-up and consultation alert. Override on Vercel with
 *  ONBOARDING_ALERT_EMAILS="a@x.com,b@y.com,c@z.com" (server side). */
export const DEFAULT_TEAM_EMAILS = [
  "dglobalgrowthfield@gmail.com",
  "lmssubmission@dglobalgrowthfield.com",
  "admin@dglobalgrowthfield.com",
];

export const DGG_WHATSAPP = "+2349124923196";
export const DGG_WHATSAPP_DIGITS = "2349124923196";

export const CALL_METHODS = [
  { value: "whatsapp_call", label: "WhatsApp call" },
  { value: "google_meet", label: "Google Meet (video)" },
] as const;

export const CALL_TIMES = [
  "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM",
];

export const EDUCATION_LEVELS = [
  "Secondary school student",
  "High school graduate (SSCE)",
  "Undergraduate (still in school)",
  "OND / HND",
  "University graduate (B.Sc / B.A)",
  "Postgraduate (M.Sc / PhD)",
  "Working professional",
  "Self-taught / other",
];

export const HEARD_FROM = [
  "Instagram", "Facebook", "X (Twitter)", "LinkedIn", "TikTok", "YouTube",
  "WhatsApp", "Friend / referral", "Google search", "Radio / live show",
  "School / campus event", "Other",
];

export const SKILL_OPTIONS: { group: string; items: string[] }[] = [
  { group: "Not sure", items: ["Not sure yet, help me choose"] },
  {
    group: "Foundations",
    items: [
      "Free Foundation (computer & internet basics)",
      "Prep Track (digital readiness & career paths)",
      "Business Training (CAC registration, compliance & scaling)",
    ],
  },
  {
    group: "Main / Advanced skills",
    items: [
      "UI/UX Design", "Full Stack Software Engineering", "Data Analytics & BI",
      "Commercial Graphics Design", "Cyber Security", "Digital Product Design",
      "Lead Generation & Sales", "3D Design & Animation", "Executive Virtual Assistant",
      "Database Engineering", "Social Media Management", "Applied AI Mastery",
      "Brand Host & Media Presenter", "Modern Project Management",
      "Full-Funnel Digital Marketing", "SEO", "E-commerce Store Development",
      "Digital Business Analysis", "Applied Data Science", "Cloud Computing & DevOps",
    ],
  },
];

export const CONSULTATION_STATUSES = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "scheduled", label: "Call scheduled" },
  { value: "completed", label: "Call done" },
  { value: "converted", label: "Signed up / enrolled" },
  { value: "no_show", label: "No show" },
  { value: "closed", label: "Closed" },
] as const;

export const SIGNUP_STATUSES = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "consultation_done", label: "Consultation done" },
  { value: "approved", label: "Approved" },
  { value: "not_interested", label: "Not interested" },
] as const;
