import Sidebar from "@/components/Sidebar";
import { createServer } from "@/lib/supabase-server";
import { redirect } from "next/navigation";

async function saveAssignment(formData: FormData) {
  "use server";

  const supabase = await createServer();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", session.user.id)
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

  // Find existing enrollment for this student
  const { data: existingEnrollments } = await supabase
    .from("enrollments")
    .select("id")
    .eq("student_id", studentId)
    .order("id", { ascending: false })
    .limit(1);

  let enrollmentId: number | string;

  if (existingEnrollments && existingEnrollments.length > 0) {
    enrollmentId = existingEnrollments[0].id;
  } else {
    const { data: insertedEnrollment, error: insertEnrError } = await supabase
      .from("enrollments")
      .insert({
        student_id: studentId,
        payment_status: "admin_assigned",
        access_tier: "one_on_one",
        unlocked_modules: 1,
      })
      .select("id")
      .single();

    if (insertEnrError || !insertedEnrollment) {
      console.error("Error creating enrollment for assignment:", insertEnrError);
      return;
    }

    enrollmentId = insertedEnrollment.id;
  }

  if (assignmentIdRaw) {
    // Switch / update an existing assignment row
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
    }
  } else {
    // Create a new assignment row
    const { error: insertError } = await supabase
      .from("one_on_one_assignments")
      .insert({
        enrollment_id: enrollmentId,
        tutor_id: tutorId,
        notes: notes || null,
        assigned_at: new Date().toISOString(),
      });

    if (insertError) {
      console.error("Error creating 1-on-1 assignment:", insertError);
    }
  }

  redirect("/dashboard/admin/assignments");
}

export default async function AdminAssignmentsPage() {
  const supabase = await createServer();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", session.user.id)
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
    new Set((assignments || []).map((a: any) => a.enrollment_id).filter(Boolean))
  );

  const { data: enrollmentsList } =
    enrollmentIds.length > 0
      ? await supabase
          .from("enrollments")
          .select("id, student_id, course_id")
          .in("id", enrollmentIds)
      : { data: [] as any[] };

  const courseIds = Array.from(
    new Set((enrollmentsList || []).map((e: any) => e.course_id).filter(Boolean))
  );

  const { data: coursesList } =
    courseIds.length > 0
      ? await supabase.from("courses").select("id, title").in("id", courseIds)
      : { data: [] as any[] };

  const tutorMap = new Map(
    (tutors || []).map((t: any) => [t.id, t.full_name || t.email || t.id])
  );
  const studentMap = new Map(
    (students || []).map((s: any) => [s.id, s.full_name || s.email || s.id])
  );
  const enrollmentMap = new Map(
    (enrollmentsList || []).map((e: any) => [e.id, e])
  );
  const courseMap = new Map(
    (coursesList || []).map((c: any) => [c.id, c.title])
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="admin" />

      <div className="flex-1 lg:ml-64 p-4 sm:p-6 lg:p-10 pt-16 lg:pt-10 max-w-full overflow-x-hidden">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#512d7c] mb-2">
          Assign Tutors &amp; 1‑to‑1
        </h1>
        <p className="text-sm text-gray-700 mb-6 max-w-2xl">
          Select a student and a tutor from the dropdowns to assign or switch a
          tutor in <code className="text-xs">one_on_one_assignments</code>.
        </p>

        {/* Create or Switch Tutor Form */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-8 border border-gray-100">
          <h2 className="text-lg font-bold text-[#512d7c] mb-4">
            Assign / Switch Tutor
          </h2>
          <form
            action={saveAssignment}
            className="grid gap-4 md:grid-cols-4 items-end"
          >
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Student
              </label>
              <select
                name="student_id"
                required
                defaultValue=""
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-black bg-white focus:outline-none focus:ring-2 focus:ring-[#f2b42c]"
              >
                <option value="" disabled>
                  Select a student...
                </option>
                {(students || []).map((st: any) => (
                  <option key={st.id} value={st.id}>
                    {st.full_name || st.email || st.id}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Tutor Dropdown
              </label>
              <select
                name="tutor_id"
                required
                defaultValue=""
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-black bg-white focus:outline-none focus:ring-2 focus:ring-[#f2b42c]"
              >
                <option value="" disabled>
                  Select a tutor...
                </option>
                {(tutors || []).map((tu: any) => (
                  <option key={tu.id} value={tu.id}>
                    {tu.full_name || tu.email || tu.id}
                    {tu.status && tu.status !== "active" ? ` (${tu.status})` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Assignment Notes (optional)
              </label>
              <input
                name="notes"
                type="text"
                placeholder="e.g. 1-on-1 mentorship & peer prep"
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

        {/* Existing Assignments with Quick Switch Tutor per Row */}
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
                {assignments.map((item: any) => {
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
                            name="tutor_id"
                            defaultValue={item.tutor_id}
                            className="px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs text-black bg-white"
                          >
                            {(tutors || []).map((tu: any) => (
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
                          ? new Date(item.assigned_at).toLocaleDateString()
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