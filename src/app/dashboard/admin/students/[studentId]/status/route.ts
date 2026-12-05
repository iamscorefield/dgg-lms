import { NextRequest } from "next/server";
import { handleProfileStatusPost } from "@/lib/admin-status-route";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ studentId: string }> }
) {
  const { studentId } = await context.params;
  return handleProfileStatusPost(request, studentId, ["student"], "/dashboard/admin/students");
}
