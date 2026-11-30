"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { createBrowser } from "@/lib/supabase-client";
import toast from "react-hot-toast";
import {
  Search,
  Wallet,
  Briefcase,
  GraduationCap,
  Gift,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

type PaymentCategory = "all" | "prep" | "business" | "course" | "free";

type ProfileLookup = {
  id?: string | null;
  full_name?: string | null;
  email?: string | null;
  role?: string | null;
  status?: string | null;
  created_at?: string | null;
};

type UnifiedRecord = {
  key: string;
  sourceTable: "enrollments" | "user_enrollments" | "profiles";
  rawId: string | number;
  createdAt: string | null;
  studentName: string;
  studentEmail: string;
  title: string;
  category: Exclude<PaymentCategory, "all">;
  categoryLabel: string;
  amountLabel: string;
  numericAmount: number;
  paymentStatus: string;
  reference: string | null;
};

function classifyRecord(params: {
  trainingType?: string | null;
  accessTier?: string | null;
  courseIdRaw?: string | number | null;
  courseTitle?: string | null;
  price?: number | null;
  paymentStatus?: string | null;
}): {
  category: Exclude<PaymentCategory, "all">;
  categoryLabel: string;
  amountLabel: string;
  numericAmount: number;
} {
  const typeLower = (params.trainingType || "").toLowerCase();
  const tierLower = (params.accessTier || "").toLowerCase();
  const titleLower = (params.courseTitle || "").toLowerCase();
  const cidStr = String(params.courseIdRaw || "").toLowerCase();
  const priceNum = Number(params.price || 0);
  const statusLower = (params.paymentStatus || "").toLowerCase();

  if (
    typeLower.includes("business") ||
    cidStr.includes("business") ||
    titleLower.includes("business startup")
  ) {
    return {
      category: "business",
      categoryLabel: "Business (One-Time)",
      amountLabel:
        priceNum > 0 ? `₦${priceNum.toLocaleString()}` : "One-Time Package",
      numericAmount: priceNum,
    };
  }

  if (
    typeLower.includes("prep") ||
    cidStr.includes("prep") ||
    titleLower.includes("prep")
  ) {
    return {
      category: "prep",
      categoryLabel: "Prep (One-Time)",
      amountLabel:
        priceNum > 0 ? `₦${priceNum.toLocaleString()}` : "One-Time Package",
      numericAmount: priceNum,
    };
  }

  if (
    priceNum <= 0 &&
    (statusLower === "free" ||
      statusLower === "granted" ||
      tierLower === "free" ||
      typeLower.includes("free") ||
      !statusLower)
  ) {
    return {
      category: "free",
      categoryLabel: "Free / Granted Access",
      amountLabel: "Free (Granted)",
      numericAmount: 0,
    };
  }

  return {
    category: "course",
    categoryLabel: "Main Course (Tiered)",
    amountLabel: priceNum > 0 ? `₦${priceNum.toLocaleString()}` : "Tiered Course",
    numericAmount: priceNum,
  };
}

export default function AdminPaymentsPage() {
  const router = useRouter();
  const supabase = createBrowser();

  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<UnifiedRecord[]>([]);
  const [categoryTab, setCategoryTab] = useState<PaymentCategory>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [updatingKey, setUpdatingKey] = useState<string | null>(null);

  async function loadPaymentsAndEnrollments() {
    setLoading(true);

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.replace("/login");
      return;
    }

    const { data: me } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", session.user.id)
      .maybeSingle();

    if (me?.role !== "admin") {
      router.replace("/dashboard");
      return;
    }

    const [
      { data: enrollmentsData, error: enrErr },
      { data: userEnrollmentsData, error: uEnrErr },
      { data: profilesData },
      { data: coursesData },
    ] = await Promise.all([
      supabase
        .from("enrollments")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200),
      supabase
        .from("user_enrollments")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200),
      supabase
        .from("profiles")
        .select("id, full_name, email, role, status, created_at"),
      supabase.from("courses").select("*"),
    ]);

    if (enrErr) {
      console.warn(
        "enrollments query notice:",
        enrErr.message || enrErr.code || "restricted or empty"
      );
    }
    if (uEnrErr) {
      console.warn(
        "user_enrollments query notice:",
        uEnrErr.message || uEnrErr.code || "restricted or empty"
      );
    }

    const profileMap: Record<string, ProfileLookup> = {};
    const activeStudentIds = new Set<string>();

    (profilesData || []).forEach((p: any) => {
      if (!p?.id) return;
      const pid = String(p.id);
      profileMap[pid] = p;
      const isStudent =
        p?.role === "student" || (!p?.role && pid !== session.user.id);
      if (isStudent && p?.status === "active") {
        activeStudentIds.add(pid);
      }
    });

    const courseMap: Record<
      string,
      { title?: string | null; price?: number | null }
    > = {};
    (coursesData || []).forEach((c: any) => {
      if (c?.id !== undefined && c?.id !== null) {
        courseMap[String(c.id)] = c;
      }
    });

    const combined: UnifiedRecord[] = [];
    const activeStudentsWithEnrollment = new Set<string>();

    (enrollmentsData || []).forEach((row: any) => {
      const studentId = row.student_id || row.user_id;
      if (!studentId) return;
      const sid = String(studentId);
      if (!activeStudentIds.has(sid)) return;

      activeStudentsWithEnrollment.add(sid);

      const prof = profileMap[sid];
      const crs =
        row.course_id !== undefined && row.course_id !== null
          ? courseMap[String(row.course_id)]
          : null;

      const metaType =
        row.metadata && typeof row.metadata === "object"
          ? row.metadata.training_type || row.metadata.category || null
          : null;

      const title =
        crs?.title ||
        (row.metadata &&
          typeof row.metadata === "object" &&
          row.metadata.title) ||
        (row.course_id ? `Course #${row.course_id}` : "Learning Enrollment");

      const classified = classifyRecord({
        trainingType: metaType,
        accessTier: row.access_tier,
        courseIdRaw: row.course_id,
        courseTitle: title,
        price: row.amount_paid ?? crs?.price ?? 0,
        paymentStatus: row.payment_status,
      });

      combined.push({
        key: `enr-${row.id}`,
        sourceTable: "enrollments",
        rawId: row.id,
        createdAt: row.enrolled_at || row.created_at || null,
        studentName: prof?.full_name || "Unnamed Student",
        studentEmail: prof?.email || "No email on profile",
        title,
        category: classified.category,
        categoryLabel: classified.categoryLabel,
        amountLabel: classified.amountLabel,
        numericAmount: classified.numericAmount,
        paymentStatus: row.payment_status || "recorded",
        reference: row.payment_reference || null,
      });
    });

    (userEnrollmentsData || []).forEach((urow: any) => {
      const uid = urow.user_id || urow.student_id;
      if (!uid) return;
      const sid = String(uid);
      if (!activeStudentIds.has(sid)) return;

      activeStudentsWithEnrollment.add(sid);

      const prof = profileMap[sid];
      const crs =
        urow.course_id !== undefined && urow.course_id !== null
          ? courseMap[String(urow.course_id)]
          : null;

      const title = crs?.title || String(urow.course_id || "Course Enrollment");
      const classified = classifyRecord({
        trainingType: urow.course_id,
        accessTier: urow.status,
        courseIdRaw: urow.course_id,
        courseTitle: title,
        price: crs?.price ?? 0,
        paymentStatus: urow.status,
      });

      combined.push({
        key: `uenr-${urow.id}`,
        sourceTable: "user_enrollments",
        rawId: urow.id,
        createdAt: urow.created_at || null,
        studentName: prof?.full_name || "Unnamed Student",
        studentEmail: prof?.email || "No email on profile",
        title,
        category: classified.category,
        categoryLabel: classified.categoryLabel,
        amountLabel: classified.amountLabel,
        numericAmount: classified.numericAmount,
        paymentStatus: urow.status || "active",
        reference: null,
      });
    });

    activeStudentIds.forEach((studentId) => {
      if (activeStudentsWithEnrollment.has(studentId)) return;
      const p = profileMap[studentId];
      if (!p) return;

      const resolvedId = p.id ? String(p.id) : studentId;

      combined.push({
        key: `free-prof-${resolvedId}`,
        sourceTable: "profiles",
        rawId: resolvedId,
        createdAt: p.created_at || null,
        studentName: p.full_name || "Unnamed Student",
        studentEmail: p.email || "No email on profile",
        title: "Platform Assessment / Granted Access",
        category: "free",
        categoryLabel: "Free / Granted Access",
        amountLabel: "Free (Granted)",
        numericAmount: 0,
        paymentStatus: "active",
        reference: null,
      });
    });

    combined.sort((a, b) => {
      const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return tb - ta;
    });

    setRecords(combined);
    setLoading(false);
  }

  useEffect(() => {
    loadPaymentsAndEnrollments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleMarkPaid(item: UnifiedRecord) {
    if (item.sourceTable !== "enrollments") return;
    setUpdatingKey(item.key);
    try {
      const { error } = await supabase
        .from("enrollments")
        .update({ payment_status: "paid" })
        .eq("id", item.rawId);

      if (error) throw error;
      toast.success(`Marked ${item.studentName}'s record as paid.`);
      await loadPaymentsAndEnrollments();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Could not update payment status.");
    } finally {
      setUpdatingKey(null);
    }
  }

  const counts = useMemo(() => {
    return {
      all: records.length,
      prep: records.filter((r) => r.category === "prep").length,
      business: records.filter((r) => r.category === "business").length,
      course: records.filter((r) => r.category === "course").length,
      free: records.filter((r) => r.category === "free").length,
    };
  }, [records]);

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      if (categoryTab !== "all" && r.category !== categoryTab) return false;
      if (
        statusFilter !== "all" &&
        r.paymentStatus.toLowerCase() !== statusFilter.toLowerCase()
      ) {
        return false;
      }

      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        r.studentName.toLowerCase().includes(q) ||
        r.studentEmail.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        (r.reference || "").toLowerCase().includes(q)
      );
    });
  }, [records, categoryTab, statusFilter, search]);

  const tabs: {
    id: PaymentCategory;
    label: string;
    count: number;
    icon: any;
  }[] = [
    { id: "all", label: "All Records", count: counts.all, icon: Wallet },
    {
      id: "prep",
      label: "Prep (One-Time)",
      count: counts.prep,
      icon: GraduationCap,
    },
    {
      id: "business",
      label: "Business (One-Time)",
      count: counts.business,
      icon: Briefcase,
    },
    {
      id: "course",
      label: "Main Courses (Tiered)",
      count: counts.course,
      icon: CheckCircle2,
    },
    { id: "free", label: "Free / Granted", count: counts.free, icon: Gift },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="admin" />

      <div className="flex-1 lg:ml-64 p-4 sm:p-6 lg:p-10 pt-16 lg:pt-10 max-w-full overflow-x-hidden space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#512d7c] tracking-tight">
              Payments &amp; Enrollments
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              Showing active granted &amp; enrolled students only — track
              one-time Prep and Business payments, tiered main courses, and
              free/granted access.
            </p>
          </div>

          <button
            type="button"
            onClick={loadPaymentsAndEnrollments}
            className="inline-flex items-center gap-2 self-start md:self-auto px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#512d7c] hover:bg-purple-50 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Records</span>
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4">
            <p className="text-[11px] font-bold uppercase text-gray-500">
              Prep (One-Time)
            </p>
            <p className="text-2xl font-black text-[#512d7c] mt-1">
              {counts.prep}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4">
            <p className="text-[11px] font-bold uppercase text-gray-500">
              Business (One-Time)
            </p>
            <p className="text-2xl font-black text-[#512d7c] mt-1">
              {counts.business}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4">
            <p className="text-[11px] font-bold uppercase text-gray-500">
              Main Courses (Tiered)
            </p>
            <p className="text-2xl font-black text-emerald-700 mt-1">
              {counts.course}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4">
            <p className="text-[11px] font-bold uppercase text-gray-500">
              Free / Granted Access
            </p>
            <p className="text-2xl font-black text-amber-700 mt-1">
              {counts.free}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = categoryTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    active
                      ? "bg-[#512d7c] text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  <span
                    className={`ml-1 px-1.5 py-0.5 rounded-full text-[10px] ${
                      active
                        ? "bg-[#f2b42c] text-black font-black"
                        : "bg-white text-slate-700"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by student name, email, course/package, or reference..."
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl text-black focus:outline-none focus:ring-2 focus:ring-[#512d7c]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-semibold"
            >
              <option value="all">All Payment Statuses</option>
              <option value="paid">Paid</option>
              <option value="granted">Granted</option>
              <option value="pending">Pending</option>
              <option value="free">Free</option>
              <option value="active">Active</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-gray-600">
            Loading payments and enrollments...
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
            <p className="text-sm font-semibold text-gray-800">
              No active records match this filter yet.
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Approve or set students to Active in Manage Students to see them
              here.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-x-auto">
            <table className="min-w-[920px] w-full text-xs sm:text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-[#512d7c] text-[10px] font-black uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5">Student &amp; Email</th>
                  <th className="px-4 py-3.5">Program / Course</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((item) => {
                  const isPaid =
                    item.paymentStatus.toLowerCase() === "paid" ||
                    item.paymentStatus.toLowerCase() === "completed";

                  return (
                    <tr key={item.key} className="hover:bg-purple-50/20">
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-600 whitespace-nowrap">
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleDateString()
                          : "—"}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="font-bold text-slate-900">
                          {item.studentName}
                        </div>
                        <div className="text-[11px] font-mono text-slate-500">
                          {item.studentEmail}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-[#512d7c]">
                        <div>{item.title}</div>
                        {item.reference && (
                          <div className="text-[10px] font-mono text-slate-400">
                            Ref: {item.reference}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold bg-purple-50 text-[#512d7c] border border-purple-100">
                          {item.categoryLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-bold text-slate-900 whitespace-nowrap">
                        {item.amountLabel}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                            isPaid
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : item.category === "free"
                              ? "bg-amber-50 text-amber-800 border border-amber-200"
                              : "bg-slate-100 text-slate-700 border border-slate-200"
                          }`}
                        >
                          {item.paymentStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        {item.sourceTable === "enrollments" &&
                        !isPaid &&
                        item.category !== "free" ? (
                          <button
                            type="button"
                            disabled={updatingKey === item.key}
                            onClick={() => handleMarkPaid(item)}
                            className="px-3 py-1.5 rounded-lg bg-[#f2b42c] hover:bg-[#e0a51a] text-black text-xs font-bold cursor-pointer disabled:opacity-50"
                          >
                            {updatingKey === item.key
                              ? "Saving..."
                              : "Mark Paid"}
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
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