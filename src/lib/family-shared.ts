// Teen Programme constants that are safe to use in the browser.

export const AVATARS = ["owl", "fox", "lion", "panda", "rocket", "star", "robot", "turtle"] as const;

export const AVATAR_EMOJI: Record<string, string> = {
  owl: "🦉",
  fox: "🦊",
  lion: "🦁",
  panda: "🐼",
  rocket: "🚀",
  star: "⭐",
  robot: "🤖",
  turtle: "🐢",
};

export const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River",
  "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT Abuja", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano",
  "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo",
  "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara", "Outside Nigeria",
];

export const GENDER_OPTIONS = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "other", label: "Other" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
];

export const CONSENT_LABELS: Record<string, { title: string; text: string; required: boolean }> = {
  learning: {
    title: "Learning",
    text: "My child may use DGG Academy courses, lessons and assessments.",
    required: true,
  },
  live_classes: {
    title: "Live classes",
    text: "My child may join live online classes with a DGG tutor and classmates.",
    required: true,
  },
  recording: {
    title: "Class recordings (optional)",
    text: "Live classes my child joins may be recorded for learning and safety review.",
    required: false,
  },
  publicity: {
    title: "Publicity (optional)",
    text: "DGG may share my child's first name, work or photo in our promotion.",
    required: false,
  },
};

/** Whole years from a YYYY-MM-DD date (browser local date; display only). */
export function ageFrom(dob: string): number {
  const [y, m, d] = dob.split("-").map(Number);
  const now = new Date();
  let age = now.getFullYear() - y;
  if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) age--;
  return age;
}
