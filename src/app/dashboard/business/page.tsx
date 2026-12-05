import { createServer } from "@/lib/supabase-server";
import { courseSearchFilter } from "@/lib/search";
import { redirect } from "next/navigation";
import BusinessJourneyClient from "./BusinessJourneyClient";

export default async function BusinessStartupJourneyPage(
  props: {
    searchParams: Promise<{
      q?: string;
      level?: string;
      type?: string;
    }>;
  }
) {
  const searchParams = await props.searchParams;
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const q = (searchParams.q || "").trim();
  const levelFilter = (searchParams.level || "").trim();
  const typeFilter = (searchParams.type || "").trim();

  let query = supabase
    .from("courses")
    .select(
      "id, title, short_description, full_description, category, level, course_type, duration_weeks, price, is_free, status"
    )
    .eq("status", "published")
    .eq("course_type", "business")
    .order("created_at", { ascending: false });

  const searchFilter = courseSearchFilter(q);
  if (searchFilter) {
    query = query.or(searchFilter);
  }
  if (levelFilter) {
    query = query.eq("level", levelFilter);
  }
  if (typeFilter) {
    query = query.eq("course_type", typeFilter);
  }

  const { data: courses, error } = await query;
  if (error) {
    console.error("Error loading business startup journey courses:", error);
  }

  return <BusinessJourneyClient initialCourses={courses || []} searchParams={{ q, level: levelFilter, type: typeFilter }} />;
}