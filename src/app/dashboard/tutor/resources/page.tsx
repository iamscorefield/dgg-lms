import Sidebar from "@/components/Sidebar";
import ChatPopup from "@/components/ChatPopup";
import { createServer } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import TutorResourcesClient, {
  TutorResourceItem,
} from "./TutorResourcesClient";

export const dynamic = "force-dynamic";

async function createTutorResource(formData: FormData) {
  "use server";

  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const title = String(formData.get("title") || "").trim();
  const content = String(formData.get("content") || "").trim();
  const videoUrl = String(formData.get("video_url") || "").trim();
  const pdfUrl = String(formData.get("pdf_url") || "").trim();

  if (!title) {
    return;
  }

  const { error } = await supabase.from("tutor_resources").insert({
    tutor_id: user.id,
    title,
    content,
    video_url: videoUrl || null,
    pdf_url: pdfUrl || null,
  });

  if (error) {
    console.error("Error creating tutor resource:", error);
  }

  redirect("/dashboard/tutor/resources");
}

export default async function TutorResourcesPage() {
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const tutorId = user.id;

  const { data: resources, error } = await supabase
    .from("tutor_resources")
    .select("id, title, content, video_url, pdf_url, created_at")
    .eq("tutor_id", tutorId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error loading tutor resources:", error);
  }

  const items: TutorResourceItem[] = (resources || []).map((r) => ({
    id: r.id,
    title: r.title || "Untitled Resource",
    content: r.content || null,
    video_url: r.video_url || null,
    pdf_url: r.pdf_url || null,
    created_at: r.created_at || new Date().toISOString(),
  }));

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="tutor" />

      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 pt-16 lg:pt-10 max-w-full overflow-x-hidden space-y-8 text-left">
        {/* Page Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-xs">
          <p className="text-[11px] font-black uppercase tracking-widest text-[#f2b42c] mb-1">
            Tutor Content Studio
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#512d7c]">
            Teaching Resources
          </h1>
          <p className="text-sm text-gray-600 mt-1 max-w-2xl">
            Create and manage lesson notes, reference links, videos, and PDFs
            you use with your students, or open any resource to manage its
            modules.
          </p>
        </div>

        {/* Create New Resource Form */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sm:p-8">
          <h2 className="text-lg font-bold text-[#512d7c] mb-1">
            Create New Resource
          </h2>
          <p className="text-xs text-gray-500 mb-5">
            Add a clear lesson title, structured notes, and optional video or
            PDF links.
          </p>

          <form action={createTutorResource} className="space-y-4">
            <div>
              <label htmlFor="resources-page-f1" className="block text-xs font-semibold text-gray-700 mb-1">
                Resource Title
              </label>
              <input id="resources-page-f1"
                name="title"
                type="text"
                required
                placeholder="Resource title (e.g. HTML Basics Lesson 1)"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm text-black placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#512d7c]"
              />
            </div>

            <div>
              <label htmlFor="resources-page-f2" className="block text-xs font-semibold text-gray-700 mb-1">
                Lesson Notes &amp; Overview
              </label>
              <textarea id="resources-page-f2"
                name="content"
                placeholder="Description, key takeaways, or lesson notes..."
                rows={4}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm text-black placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#512d7c]"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="resources-page-f3" className="block text-xs font-semibold text-gray-700 mb-1">
                  Video Link (Optional)
                </label>
                <input id="resources-page-f3"
                  name="video_url"
                  type="text"
                  placeholder="Main video link (YouTube, Loom, etc.)"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm text-black placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#512d7c]"
                />
              </div>

              <div>
                <label htmlFor="resources-page-f4" className="block text-xs font-semibold text-gray-700 mb-1">
                  PDF / Document Link (Optional)
                </label>
                <input id="resources-page-f4"
                  name="pdf_url"
                  type="text"
                  placeholder="Main PDF / document link"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm text-black placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#512d7c]"
                />
              </div>
            </div>

            <div className="pt-1">
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#512d7c] text-white text-xs sm:text-sm font-semibold rounded-full hover:bg-[#3f2361] transition cursor-pointer"
              >
                Save Resource
              </button>
            </div>
          </form>
        </div>

        {/* Summary, Search, Filter & Resource Cards */}
        <TutorResourcesClient resources={items} />
      </div>

      <ChatPopup currentUserId={tutorId} role="tutor" courseId="GENERAL" />
    </div>
  );
}