"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Video,
  FileText,
  FolderOpen,
  ArrowRight,
  Calendar,
} from "lucide-react";

export type TutorResourceItem = {
  id: string | number;
  title: string;
  content: string | null;
  video_url: string | null;
  pdf_url: string | null;
  created_at: string;
};

type MediaFilter = "all" | "video" | "pdf";

export default function TutorResourcesClient({
  resources,
}: {
  resources: TutorResourceItem[];
}) {
  const [search, setSearch] = useState("");
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>("all");

  const stats = useMemo(() => {
    const withVideo = resources.filter((r) => Boolean(r.video_url)).length;
    const withPdf = resources.filter((r) => Boolean(r.pdf_url)).length;
    return {
      total: resources.length,
      withVideo,
      withPdf,
    };
  }, [resources]);

  const filtered = useMemo(() => {
    return resources.filter((item) => {
      if (mediaFilter === "video" && !item.video_url) return false;
      if (mediaFilter === "pdf" && !item.pdf_url) return false;

      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.content || "").toLowerCase().includes(q)
      );
    });
  }, [resources, search, mediaFilter]);

  return (
    <section className="space-y-6">
      {/* Stats Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-purple-50 text-[#512d7c] flex items-center justify-center">
            <FolderOpen className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Total Resources</p>
            <p className="text-xl font-black text-[#512d7c]">{stats.total}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
            <Video className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-gray-500">With Video Links</p>
            <p className="text-xl font-black text-indigo-700">
              {stats.withVideo}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-gray-500">With PDF / Docs</p>
            <p className="text-xl font-black text-amber-800">
              {stats.withPdf}
            </p>
          </div>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      {resources.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "all", label: `All (${stats.total})` },
                { id: "video", label: `Video (${stats.withVideo})` },
                { id: "pdf", label: `PDF (${stats.withPdf})` },
              ] as { id: MediaFilter; label: string }[]
            ).map((tab) => {
              const active = mediaFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMediaFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    active
                      ? "bg-[#512d7c] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              aria-label="Search resources"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or lesson notes..."
              className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl text-black focus:outline-none focus:ring-2 focus:ring-[#512d7c]"
            />
          </div>
        </div>
      )}

      {/* Resource Cards */}
      {resources.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <p className="text-sm text-gray-700">
            You haven&apos;t created any teaching resources yet. Start by adding
            your first lesson outline or reference material above.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <p className="text-sm text-gray-700">
            No resources match your current search or filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((r) => (
            <a
              key={r.id}
              href={`/dashboard/tutor/resources/${r.id}`}
              className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col justify-between gap-4 hover:shadow-md hover:border-[#f2b42c] transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-bold text-[#512d7c]">
                    {r.title}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-[11px] text-gray-400 shrink-0">
                    <Calendar className="w-3 h-3" />
                    {new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" })}
                  </span>
                </div>

                {r.content && (
                  <p className="text-xs sm:text-sm text-gray-700 line-clamp-3 leading-relaxed">
                    {r.content}
                  </p>
                )}
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
                  {r.video_url && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 border border-purple-100 px-2.5 py-0.5 text-[#512d7c]">
                      <Video className="w-3 h-3" />
                      Video link
                    </span>
                  )}
                  {r.pdf_url && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[#9a6500]">
                      <FileText className="w-3 h-3" />
                      PDF link
                    </span>
                  )}
                  {!r.video_url && !r.pdf_url && (
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-600">
                      Lesson notes
                    </span>
                  )}
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#512d7c] hover:text-[#f2b42c]">
                  <span>Open &amp; manage modules</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </a>
          ))}
        </div>
      )}
    </section>
  );
}