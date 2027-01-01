// The details every new account gives. The sign-up form asks for them; people who
// join with Google skip that form, so the waiting pages ask for whatever is missing.

export const EDUCATION_OPTIONS = [
  { value: "undergraduate", label: "Undergraduate (still in school)" },
  { value: "postgraduate", label: "Postgraduate student" },
  { value: "high_school", label: "High school graduate" },
  { value: "university_graduate", label: "University graduate (B.Sc / HND / OND)" },
  { value: "professional", label: "Working professional / self-taught" },
] as const;

export type DetailKey =
  | "phone" | "institution_name" | "discipline" | "education_level"
  | "experience" | "qualifications" | "motivation" | "heard_from";

/** In the order they are asked. "heard_from" is the only optional one. */
export const DETAILS_FOR: Record<string, DetailKey[]> = {
  student: ["phone", "institution_name", "discipline", "education_level", "heard_from"],
  pending_tutor: ["phone", "experience", "qualifications", "motivation", "heard_from"],
  tutor: ["phone"],
};
export const OPTIONAL: DetailKey[] = ["heard_from"];
export const DETAIL_MAX: Record<DetailKey, number> = {
  phone: 20, institution_name: 200, discipline: 200, education_level: 40,
  experience: 3000, qualifications: 3000, motivation: 3000, heard_from: 60,
};
