import { createServer } from "@/lib/supabase-server";
import TutorsSectionClient, {
  PublicTutorProfile,
} from "./TutorsSectionClient";

export default async function TutorsSection() {
  const supabase = await createServer();

  const { data, error } = await supabase
    .from("profiles")
    .select(
      `
      id,
      full_name,
      avatar_url,
      bio,
      expertise,
      role_title,
      track_slug,
      location,
      years_experience,
      faculty_badge_id,
      highlights,
      modules_taught
    `
    )
    .eq("role", "tutor")
    .eq("is_approved_faculty", true)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Error loading approved tutors:", error);
    return null;
  }

  const tutors: PublicTutorProfile[] = (data ?? []).map((row: any) => ({
    id: row.id,
    full_name: row.full_name ?? "DGG Faculty Member",
    avatar_url: row.avatar_url ?? null,
    bio: row.bio ?? "",
    expertise: row.expertise ?? "",
    role_title: row.role_title ?? "Lead Track Facilitator",
    track_slug: row.track_slug ?? "fullstack",
    location: row.location ?? "Nigeria",
    years_experience: row.years_experience ?? "Industry Practitioner",
    faculty_badge_id: row.faculty_badge_id ?? "DGG-FACULTY",
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
    modules_taught: Array.isArray(row.modules_taught) ? row.modules_taught : [],
  }));

  if (tutors.length === 0) {
    return null;
  }

  return <TutorsSectionClient tutors={tutors} />;
}