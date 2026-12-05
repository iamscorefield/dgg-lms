import { NextRequest } from "next/server";
import { handleProfileStatusPost } from "@/lib/admin-status-route";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ tutorId: string }> }
) {
  const { tutorId } = await context.params;
  return handleProfileStatusPost(
    request,
    tutorId,
    ["tutor", "pending_tutor"],
    "/dashboard/admin/tutors"
  );
}
