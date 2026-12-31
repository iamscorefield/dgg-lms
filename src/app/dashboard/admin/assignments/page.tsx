import Sidebar from "@/components/Sidebar";
import { createServer } from "@/lib/supabase-server";
import { redirect } from "next/navigation";

async function saveAssignment(formData: FormData) {
  "use server";

  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || profile.role !== "admin") {
    redirect("/dashboard");
  }

  const assignmentIdRaw = String(formData.get("assignment_id") || "").trim();
  const studentId = String(formData.get("student_id") || "").trim();
  const tutorId = String(formData.get("tutor_id") || "").trim();
  const notes = String(formData.get("notes") || "").trim();

  if (!studentId || !tutorId) {
    return;
  }

  const { data: existingEnrollments } = await supabase
    .from("enrollments")
    .select("id")
    .eq("student_id", studentId)
    .order("id", { ascending: false })
    .limit(1);

  // A 1-to-1 assignment hangs off a course enrollment. The old code tried to
  // invent an enrollment with no course and an invalid status, which the
  // database always rejected, so the assignment silently failed.
  if (!existingEnrollments || existingEnrollments.length === 0) {
    redirect("/dashboard/admin/assignments?error=no_enrollment");
  }
  const enrollmentId = existingEnrollments[0].id;

  if (assignmentIdRaw) {
    const { error: updateError } = await supabase
      .from("one_on_one_assignments")
      .update({
        enrollment_id: enrollmentId,
        tutor_id: tutorId,
        notes: notes || null,
        assigned_at: new Date().toISOString(),
      })
      .eq("id", Number(assignmentIdRaw));

    if (updateError) {
      console.error("Error switching tutor assignment:", updateError);
      redirect("/dashboard/admin/assignments?error=save_failed");
    }
  } else {
    const { error: insertError } = await supabase
      .from("one_on_one_assignments")
      .insert({
        enrollment_id: enrollmentId,
        tutor_id: tutorId,
        notes: notes || null,
        assigned_at: new Date().toISOString(),
      });

    if (insertError) {
      console.error("Error creating 1-to-1 assignment:", insertError);
      redirect("/dashboard/admin/assignments?error=save_failed");
    }
  }

  redirect("/dashboard/admin/assignments?saved=1");
}

const ASSIGNMENT_MESSAGES: Record<string, string> = {
  no_enrollment:
    "This student has no course enrollment yet. Enroll them in a course first, then assign a tutor.",
  save_failed: "The assignment could not be saved. Please try again.",
};

export default async function AdminAssignmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const { error: errorKey, saved } = await searchParams;
  const errorMessage = errorKey ? ASSIGNMENT_MESSAGES[errorKey] : null;

  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") {
    redirect("/dashboard");
  }

  const [
    { data: tutors },
    { data: students },
    { data: assignments, error: assignmentsError },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, email, role, status")
      .in("role", ["tutor", "pending_tutor"])
      .order("full_name", { ascending: true }),
    supabase
      .from("profiles")
      .select("id, full_name, email, role")
      .eq("role", "student")
      .order("full_name", { ascending: true }),
    supabase
      .from("one_on_one_assignments")
      .select("id, enrollment_id, tutor_id, assigned_at, notes")
      .order("assigned_at", { ascending: false })
      .limit(100),
  ]);

  if (assignmentsError) {
    console.error("Error loading assignments list:", assignmentsError);
  }

  const enrollmentIds = Array.from(
    new Set((assignments || []).map((a) => a.enrollment_id).filter(Boolean))
  );

  const { data: enrollmentsList } =
    enrollmentIds.length > 0
      ? await supabase
          .from("enrollments")
          .select("id, student_id, course_id")
          .in("id", enrollmentIds)
      : { data: [] as never[] };

  const courseIds = Array.from(
    new Set((enrollmentsList || []).map((e) => e.course_id).filter(Boolean))
  );

  const { data: coursesList } =
    courseIds.length > 0
      ? await supabase.from("courses").select("id, title").in("id", courseIds)
      : { data: [] as never[] };

  const studentMap = new Map(
    (students || []).map((s) => [s.id, s.full_name || s.email || s.id])
  );
  const enrollmentMap = new Map(
    (enrollmentsList || []).map((e) => [e.id, e])
  );
  const courseMap = new Map(
    (coursesList || []).map((c) => [c.id, c.title])
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="admin" />

      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 pt-16 lg:pt-10 max-w-full overflow-x-hidden">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#512d7c] mb-2">
          Assign Tutors &amp; 1‑to‑1
        </h1>
        <p className="text-sm text-gray-700 mb-6 max-w-2xl">
          Pick a student and a tutor to assign a 1-to-1 tutor, or to switch the
          tutor a student already has.
        </p>

        {errorMessage && (
          <div role="alert" className="mb-6 max-w-2xl rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}
        {saved && !errorMessage && (
          <div role="status" className="mb-6 max-w-2xl rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            Tutor assignment saved.
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm p-6 mb-8 border border-gray-100">
          <h2 className="text-lg font-bold text-[#512d7c] mb-4">
            Assign / Switch Tutor
          </h2>
          <form
            action={saveAssignment}
            className="grid gap-4 md:grid-cols-4 items-end"
          >
            <div>
              <label htmlFor="assignments-page-f1" className="block text-xs font-semibold text-gray-700 mb-1">
                Student
              </label>
              <select id="assignments-page-f1"
                name="student_id"
                required
                defaultValue=""
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-black bg-white focus:outline-none focus:ring-2 focus:ring-[#f2b42c]"
              >
                <option value="" disabled>
                  Select a student...
                </option>
                {(students || []).map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.full_name || st.email || st.id}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="assignments-page-f2" className="block text-xs font-semibold text-gray-700 mb-1">
                Tutor Dropdown
              </label>
              <select id="assignments-page-f2"
                name="tutor_id"
                required
                defaultValue=""
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-black bg-white focus:outline-none focus:ring-2 focus:ring-[#f2b42c]"
              >
                <option value="" disabled>
                  Select a tutor...
                </option>
                {(tutors || []).map((tu) => (
                  <option key={tu.id} value={tu.id}>
                    {tu.full_name || tu.email || tu.id}
                    {tu.status && tu.status !== "active" ? ` (${tu.status})` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="assignments-page-f3" className="block text-xs font-semibold text-gray-700 mb-1">
                Assignment Notes (optional)
              </label>
              <input id="assignments-page-f3"
                name="notes"
                type="text"
                placeholder="e.g. 1-to-1 mentorship & peer prep"
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#f2b42c]"
              />
            </div>

            <div>
              <button
                type="submit"
                className="w-full px-5 py-2.5 rounded-full bg-[#512d7c] text-xs sm:text-sm font-semibold text-white hover:bg-[#3f2361] transition cursor-pointer"
              >
                Save Assignment
              </button>
            </div>
          </form>
        </div>

        {!assignments || assignments.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
            <p className="text-sm text-gray-700">
              No one‑to‑one assignments yet.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm overflow-x-auto border border-gray-100">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-[#512d7c]">
                    Student
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-[#512d7c]">
                    Course
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-[#512d7c]">
                    Current / Switch Tutor
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-[#512d7c]">
                    Notes
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-[#512d7c]">
                    Assigned
                  </th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((item) => {
                  const enr = enrollmentMap.get(item.enrollment_id);
                  const stName = enr?.student_id
                    ? studentMap.get(enr.student_id) || enr.student_id
                    : `Enrollment #${item.enrollment_id}`;
                  const crsName = enr?.course_id
                    ? courseMap.get(enr.course_id) || `Course #${enr.course_id}`
                    : "General";

                  return (
                    <tr
                      key={item.id}
                      className="border-t last:border-b-0 hover:bg-gray-50"
                    >
                      <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">
                        {stName}
                      </td>
                      <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                        {crsName}
                      </td>
                      <td className="px-4 py-3">
                        <form
                          action={saveAssignment}
                          className="flex items-center gap-2"
                        >
                          <input
                            type="hidden"
                            name="assignment_id"
                            value={String(item.id)}
                          />
                          <input
                            type="hidden"
                            name="student_id"
                            value={String(enr?.student_id || "")}
                          />
                          <input
                            type="hidden"
                            name="notes"
                            value={String(item.notes || "")}
                          />
                          <select
                            aria-label="Reassign to tutor"
                            name="tutor_id"
                            defaultValue={item.tutor_id}
                            className="px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs text-black bg-white"
                          >
                            {(tutors || []).map((tu) => (
                              <option key={tu.id} value={tu.id}>
                                {tu.full_name || tu.email || tu.id}
                              </option>
                            ))}
                          </select>
                          <button
                            type="submit"
                            className="px-3 py-1.5 rounded-lg bg-[#f2b42c] text-black text-xs font-semibold hover:bg-[#e0a51a] cursor-pointer"
                          >
                            Switch
                          </button>
                        </form>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-700">
                        {item.notes || "—"}
                      </td>
                      <td className="px-4 py-3 text-right text-[11px] text-gray-500 whitespace-nowrap">
                        {item.assigned_at
                          ? new Date(item.assigned_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" })
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}