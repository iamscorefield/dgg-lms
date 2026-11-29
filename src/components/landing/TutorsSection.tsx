import { createServer } from "@/lib/supabase-server";
import TutorsSectionClient, {
  PublicTutorProfile,
} from "./TutorsSectionClient";

function formatExperienceLabel(raw?: string | null): string {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return "Industry Practitioner";

  const lower = trimmed.toLowerCase();
  if (lower.includes("year") || lower.includes("yr")) {
    return trimmed;
  }

  const match = trimmed.match(/^(\d+(?:\s*[-–]\s*\d+)?)\s*(\+?)$/);
  if (match) {
    const numPart = match[1].replace(/\s+/g, "");
    const plusPart = match[2] || "";
    const unit =
      numPart === "1" && !plusPart ? "year experience" : "years experience";
    return `${numPart}${plusPart} ${unit}`;
  }

  return `${trimmed} experience`;
}

export default async function TutorsSection() {
  const supabase = await createServer();

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "tutor")
    .eq("is_approved_faculty", true)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Error loading approved tutors:", error);
    return null;
  }

  const tutors: PublicTutorProfile[] = (data ?? []).map((row: any) => {
    const rawSchool =
      row.school_institution ?? row.institution_name ?? row.school ?? null;
    const rawQualifications = Array.isArray(row.qualifications)
      ? row.qualifications.filter(Boolean)
      : typeof row.qualifications === "string"
      ? row.qualifications
          .split(",")
          .map((q: string) => q.trim())
          .filter(Boolean)
      : [];

    return {
      id: row.id,
      full_name: row.full_name ?? "DGG Faculty Member",
      avatar_url: row.avatar_url ?? null,
      bio: row.bio ?? "",
      expertise: row.expertise ?? "",
      role_title: row.role_title ?? "Lead Track Facilitator",
      track_slug: row.track_slug ?? "fullstack",
      location: row.location ?? "Nigeria",
      school_institution: rawSchool ? String(rawSchool).trim() : null,
      qualifications: rawQualifications,
      years_experience: formatExperienceLabel(row.years_experience),
      faculty_badge_id: row.faculty_badge_id ?? "DGG-FACULTY",
      highlights: Array.isArray(row.highlights) ? row.highlights : [],
      modules_taught: Array.isArray(row.modules_taught)
        ? row.modules_taught
        : [],
    };
  });

  if (tutors.length === 0) {
    return null;
  }

  return <TutorsSectionClient tutors={tutors} />;
}