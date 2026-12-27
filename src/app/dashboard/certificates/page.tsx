/* eslint-disable @next/next/no-img-element -- plain <img> on purpose: tiny .ico badge; next/image cannot optimize .ico. */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import { createBrowser } from "@/lib/supabase-client";
import type { Database } from "@/lib/database.types";
import toast from "react-hot-toast";
import { Award, ShieldCheck, FileDown, BookOpen, Layers, CheckCircle2, Lock, Hourglass } from "lucide-react";

type StatusRow = Database["public"]["Functions"]["get_my_certificate_status"]["Returns"][number];
type CertState = "locked" | "awaiting" | "issued";

interface CertCard {
  key: string;
  type: "prep" | "business" | "main";
  badge: string;
  title: string;
  state: CertState;
  progressLabel: string;
  progressPct: number;
  milestone: string;
  actionHref?: string;
  actionLabel?: string;
  displayName: string | null;
  credentialId: string | null;
  completionDate: string | null;
}

const TIER_LABEL: Record<string, string> = { basic: "Basic", standard: "Standard", advance: "Advance" };

function pct(done: number, total: number) {
  return total > 0 ? Math.round((done / total) * 100) : 0;
}

function stateOf(row: StatusRow): CertState {
  if (row.ledger_id) return "issued";
  if (row.is_complete) return "awaiting";
  return "locked";
}

function bundleCard(row: StatusRow | undefined, type: "prep" | "business", studentName: string): CertCard {
  const isPrep = type === "prep";
  const base = {
    key: type,
    type,
    badge: isPrep ? "Prep Programme" : "Business Track",
    title: isPrep ? "DGG Prep Programme Graduate" : "DGG Business Startup Track Graduate",
  };
  if (!row) {
    return { ...base, state: "locked", progressLabel: "0 / 0 courses", progressPct: 0, milestone: "Not available yet.", displayName: null, credentialId: null, completionDate: null };
  }
  const state = stateOf(row);
  const unit = `${row.items_done} / ${row.items_total} courses completed`;
  let milestone: string;
  let actionHref: string | undefined;
  let actionLabel: string | undefined;
  if (state === "issued") milestone = "Your official certificate has been issued. You can download it below.";
  else if (state === "awaiting") milestone = "All courses complete! Your official certificate is being prepared by the admin team.";
  else if (!row.has_access) {
    milestone = `Unlock the ${isPrep ? "Prep" : "Business"} bundle to start working towards this certificate.`;
    actionHref = isPrep ? "/dashboard/prep/intro" : "/dashboard/business/intro";
    actionLabel = "View bundle";
  } else milestone = `Complete every ${isPrep ? "prep" : "business"} course to unlock this certificate.`;

  return {
    ...base,
    state,
    progressLabel: unit,
    progressPct: pct(row.items_done, row.items_total),
    milestone,
    actionHref,
    actionLabel,
    displayName: state === "issued" ? row.ledger_full_name ?? studentName : state === "awaiting" ? studentName : null,
    credentialId: row.ledger_id,
    completionDate: row.ledger_completion_date,
    ...(row.ledger_track_name ? { title: row.ledger_track_name } : {}),
  };
}

function mainCard(row: StatusRow, studentName: string): CertCard {
  const tier = (row.tier ?? "basic").toLowerCase();
  const state = stateOf(row);
  let milestone: string;
  let actionLabel: string | undefined;
  const actionHref = `/dashboard/courses/${row.course_id}`;

  if (state === "issued") milestone = "Your official certificate has been issued. You can download it below.";
  else if (state === "awaiting") milestone = "Advance track complete! Your official certificate is being prepared by the admin team.";
  else if (tier === "basic") {
    if (row.basic_done) {
      milestone = "✅ Basic complete! Upgrade to Standard to continue towards your certificate.";
      actionLabel = "Upgrade to Standard";
    } else milestone = "Basic tier: finish the first 2 modules, then upgrade to Standard.";
  } else if (tier === "standard") {
    if (row.standard_done) {
      milestone = "✅ Standard complete! Upgrade to Advance to finish and earn your certificate.";
      actionLabel = "Upgrade to Advance";
    } else milestone = "Standard tier: finish modules 1–4, then upgrade to Advance.";
  } else milestone = "Advance tier: finish every module to earn your certificate.";

  return {
    key: `main-${row.course_id}`,
    type: "main",
    badge: `Main Track · ${TIER_LABEL[tier] ?? tier}`,
    title: row.ledger_track_name ?? row.course_title ?? "Main Track",
    state,
    progressLabel: `${row.items_done} / ${row.items_total} modules completed`,
    progressPct: pct(row.items_done, row.items_total),
    milestone,
    actionHref: actionLabel ? actionHref : undefined,
    actionLabel,
    displayName: state === "issued" ? row.ledger_full_name ?? studentName : state === "awaiting" ? studentName : null,
    credentialId: row.ledger_id,
    completionDate: row.ledger_completion_date,
  };
}

export default function CertificatesPage() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [cards, setCards] = useState<CertCard[]>([]);
  const [hasMain, setHasMain] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const supabase = createBrowser();
        const { data: auth } = await supabase.auth.getUser();
        if (!auth.user) return;

        const [{ data: profile }, { data: rows, error }] = await Promise.all([
          supabase.from("profiles").select("full_name").eq("id", auth.user.id).maybeSingle(),
          supabase.rpc("get_my_certificate_status"),
        ]);
        if (error) throw error;

        const name = profile?.full_name || "DGG Student";
        const list = rows ?? [];
        const mains = list.filter((r) => r.certificate_type === "main").map((r) => mainCard(r, name));
        setHasMain(mains.length > 0);
        setCards([
          bundleCard(list.find((r) => r.certificate_type === "prep"), "prep", name),
          bundleCard(list.find((r) => r.certificate_type === "business"), "business", name),
          ...mains,
        ]);
      } catch (err) {
        console.error("Certificate status failed:", err);
        setLoadError("We couldn't load your certificates. Please refresh the page.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const issuedCount = cards.filter((c) => c.state === "issued").length;

  const handlePrintPDF = (card: CertCard) => {
    if (card.state !== "issued") {
      toast.error("Your official certificate has not been issued yet.");
      return;
    }
    const printContent = document.getElementById(`canvas-${card.key}`);
    if (!printContent) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast.error("Please allow pop-ups to download your certificate.");
      return;
    }
    printWindow.document.write(`
      <html>
        <head>
          <title>DGG_Academy_Certificate_${card.credentialId ?? ""}</title>
          <script src="https://cdn.tailwindcss.com"></script>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;700;900&family=Playfair+Display:ital,wght@1,700;1,900&display=swap');
            @page { size: A4 landscape; margin: 0 !important; }
            html, body { margin: 0 !important; padding: 0 !important; width: 297mm; height: 210mm; overflow: hidden; background-color: #fff; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; font-family: 'Montserrat', sans-serif; }
            .print-wrapper { width: 297mm !important; height: 210mm !important; position: relative; box-sizing: border-box; overflow: hidden; background-color: #ffffff !important; }
            .cert-canvas-frame { width: 100% !important; height: 100% !important; padding: 3.5rem !important; display: flex !important; flex-direction: column !important; justify-content: space-between !important; box-sizing: border-box !important; }
            * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          </style>
        </head>
        <body class="flex items-center justify-center">
          <div class="print-wrapper"><div class="cert-canvas-frame">${printContent.innerHTML}</div></div>
          <script>window.onload = function() { setTimeout(function() { window.print(); window.close(); }, 500); };</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-white">
        <Sidebar role="student" />
        <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-10 text-left font-black text-xs uppercase tracking-widest text-[#512d7c] font-mono animate-pulse">
          Loading your certificates...
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#fcfbfe] text-slate-800 font-sans selection:bg-[#512d7c]/10">
      <Sidebar role="student" />

      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-4 sm:p-8 lg:p-12 w-full overflow-hidden">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-200/60">
            <div className="text-left">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#512d7c] mb-1">
                <Layers size={14} /> Student Dashboard
              </div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight sm:text-4xl">My Certificates</h1>
              <p className="text-xs sm:text-sm font-medium text-slate-400 mt-1">
                Track your progress. Once you finish a track, our team issues your official certificate and it becomes downloadable here.
              </p>
            </div>
            <div className="px-5 py-3 bg-white border border-slate-200/80 shadow-xs rounded-2xl flex items-center gap-3 self-start md:self-auto">
              <div className="p-2.5 bg-purple-50 text-[#512d7c] rounded-xl"><Award size={20} /></div>
              <div className="text-left">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">Issued</span>
                <span className="text-xl font-black text-[#512d7c] block">
                  {issuedCount} Certificate{issuedCount === 1 ? "" : "s"}
                </span>
              </div>
            </div>
          </div>

          {loadError && (
            <div className="p-4 rounded-2xl border border-red-200 bg-red-50 text-sm font-bold text-red-700 text-left">{loadError}</div>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            <div className="space-y-6 xl:col-span-1">
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-2xs space-y-4 text-left">
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 flex items-center gap-2">
                  <BookOpen size={16} className="text-[#512d7c]" /> How certificates work
                </h3>
                <ol className="space-y-3 text-xs font-medium text-slate-600 leading-relaxed list-decimal pl-4">
                  <li><b>Prep</b> and <b>Business</b>: complete every course in the bundle.</li>
                  <li><b>Main</b>: Basic → Standard → Advance. Finish each tier, upgrade, and complete all modules on Advance.</li>
                  <li>When you finish, your certificate shows your name and the admin team is notified.</li>
                  <li>The admin issues your official certificate with a unique credential ID. Then you can download it here and anyone can verify it.</li>
                </ol>
                {!hasMain && (
                  <Link href="/dashboard/courses" className="inline-block text-xs font-black uppercase tracking-widest text-[#512d7c] underline">
                    Browse main courses →
                  </Link>
                )}
              </div>
            </div>

            <div className="xl:col-span-2 space-y-8">
              {cards.map((cert) => {
                const issued = cert.state === "issued";
                const showName = cert.state !== "locked";
                return (
                  <div key={cert.key} className="bg-white border border-slate-200/80 rounded-[2.5rem] p-6 lg:p-8 shadow-sm space-y-6 relative">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 text-left">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`inline-block text-[9px] font-black uppercase tracking-widest font-mono px-2.5 py-0.5 rounded-md border ${
                            cert.type === "prep" ? "bg-amber-50 text-[#b7860f] border-amber-200"
                              : cert.type === "business" ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-purple-50 text-[#512d7c] border-purple-200"
                          }`}>{cert.badge}</span>
                          {cert.state === "locked" && (
                            <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase font-mono px-2 py-0.5 bg-slate-100 text-slate-400 border border-slate-200 rounded-md">
                              <Lock size={10} /> In progress
                            </span>
                          )}
                          {cert.state === "awaiting" && (
                            <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase font-mono px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-md">
                              <Hourglass size={10} /> Awaiting official issue
                            </span>
                          )}
                          {issued && (
                            <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase font-mono px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md">
                              <CheckCircle2 size={10} /> Issued
                            </span>
                          )}
                        </div>
                        <h2 className="text-lg font-black text-slate-900 tracking-tight">{cert.title}</h2>
                        <div className="w-full max-w-sm">
                          <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1">
                            <span>{cert.progressLabel}</span><span>{cert.progressPct}%</span>
                          </div>
                          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-[#512d7c] rounded-full" style={{ width: `${cert.progressPct}%` }} />
                          </div>
                        </div>
                        <p className="text-xs font-semibold text-slate-600">{cert.milestone}</p>
                        {cert.actionHref && cert.actionLabel && (
                          <Link href={cert.actionHref} className="inline-block text-[10px] font-black uppercase tracking-widest text-[#512d7c] underline">
                            {cert.actionLabel} →
                          </Link>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={!issued}
                        onClick={() => handlePrintPDF(cert)}
                        className={`inline-flex items-center justify-center gap-2 px-5 py-3 font-black uppercase text-[10px] tracking-widest rounded-xl transition-all border-0 sm:w-auto w-full shrink-0 ${
                          issued ? "bg-[#512d7c] hover:bg-[#402263] text-white shadow-xs cursor-pointer" : "bg-slate-100 text-slate-400 cursor-not-allowed"
                        }`}
                      >
                        <FileDown size={14} />
                        {issued ? "Download Certificate" : cert.state === "awaiting" ? "Awaiting Admin" : "Locked"}
                      </button>
                    </div>

                    <div className="w-full overflow-x-auto border border-slate-200 rounded-2xl bg-slate-50/50 p-4 shadow-inner">
                      <div
                        id={`canvas-${cert.key}`}
                        className="keep-light relative w-[1000px] aspect-[1414/1000] bg-white overflow-hidden border-[14px] border-double border-[#512d7c] p-12 text-center flex-shrink-0 mx-auto flex flex-col justify-between"
                        style={{ boxSizing: "border-box" }}
                      >
                        <div className="absolute top-0 left-0 w-36 h-36 pointer-events-none overflow-hidden z-0">
                          <div className="absolute top-[-40px] left-[-40px] w-52 h-20 bg-[#512d7c] rotate-45 transform" />
                          <div className="absolute top-[-20px] left-[-20px] w-52 h-4 bg-[#f2b42c] rotate-45 transform" />
                        </div>

                        <div className="flex justify-between items-center w-full relative z-10 pl-16">
                          <div className="flex items-center gap-3 text-left">
                            <img
                                                            src="/images/logo-crest.png"
                              alt="DGG Academy"
                              className="h-12 w-12 object-contain"
                            />
                            <div className="flex flex-col justify-center">
                              <h4 className="text-[13px] font-black uppercase tracking-[0.18em] text-[#512d7c] m-0 p-0 leading-none">D-GLOBAL</h4>
                              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block mt-1 leading-none">GROWTHFIELD ACADEMY</span>
                            </div>
                          </div>
                          <span className="text-[9px] font-black uppercase font-mono px-3 py-1 rounded-md border border-slate-200 tracking-wider text-slate-400 bg-slate-50">
                            {issued ? "OFFICIAL CREDENTIAL" : "PREVIEW"}
                          </span>
                        </div>

                        <div className="flex-1 flex flex-col justify-center items-center w-full max-w-3xl mx-auto z-10 my-6 space-y-6">
                          <h1 className="text-5xl font-black tracking-tight text-[#512d7c] font-serif italic m-0">Certificate of Completion</h1>
                          <div className="h-0.5 bg-gradient-to-r from-transparent via-[#f2b42c] to-transparent w-48 mx-auto" />
                          <p className="text-[10px] font-black tracking-[0.22em] text-slate-400 uppercase m-0">
                            This institutional record certifies that
                          </p>
                          <div className={`py-3 border-b border-dashed w-fit mx-auto px-20 rounded-2xl ${showName ? "border-[#f2b42c] bg-purple-50/40" : "border-slate-300 bg-slate-50/80"}`}>
                            <h2 className={`text-3xl font-black tracking-widest uppercase m-0 leading-none ${showName ? "text-[#512d7c]" : "text-slate-300"}`}>
                              {showName ? cert.displayName : "[PARTICIPANT NAME]"}
                            </h2>
                          </div>
                          <p className="text-[11px] font-medium text-slate-400 leading-relaxed max-w-xl mx-auto m-0">
                            has successfully completed all required modules and assessments for the learning track:
                          </p>
                          <h3 className="text-base font-black text-[#512d7c] uppercase tracking-wide bg-purple-50/50 py-3 px-8 rounded-xl border border-purple-100/30 m-0">
                            {cert.title}
                          </h3>
                        </div>

                        <div className="absolute right-8 top-0 bottom-0 w-24 flex flex-col items-center justify-start pt-14 pointer-events-none z-10">
                          <div className="w-12 h-40 bg-[#512d7c] relative shadow-sm flex flex-col items-center pt-4 rounded-b-xs">
                            <div className="w-6 h-6 rounded-full bg-[#f2b42c] flex items-center justify-center text-[10px] font-bold text-[#512d7c]">★</div>
                            <div className="absolute bottom-0 left-0 right-0 h-3 bg-white" style={{ clipPath: "polygon(0% 100%, 50% 0%, 100% 100%)" }} />
                          </div>
                          <div className="w-2.5 h-24 bg-[#f2b42c] mt-2 rounded-full opacity-30" />
                        </div>

                        <div className="grid grid-cols-3 gap-6 items-end pt-6 border-t border-slate-200 relative z-10 w-full pr-16">
                          <div className="text-left space-y-1.5 flex flex-col justify-end h-full">
                            <div className="border-b border-slate-200 pb-1 w-full">
                              <span className="font-serif italic text-sm font-black text-[#512d7c] tracking-wider block">Scorefield Bello</span>
                            </div>
                            <p className="text-[9px] font-black uppercase tracking-wider text-slate-400 m-0 leading-none">Founder &amp; Executive CEO</p>
                          </div>
                          <div className="flex flex-col items-center justify-center space-y-2 h-full">
                            <div className={`flex items-center gap-1 border px-3 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest whitespace-nowrap ${
                              issued ? "bg-[#e6f6f0] text-[#00875a] border-[#b3f0db]" : "bg-slate-50 text-slate-400 border-slate-200"
                            }`}>
                              <ShieldCheck size={10} /> {issued ? "VERIFIED" : "PREVIEW"}
                            </div>
                            <div className="w-20 h-20 rounded-full border-4 border-double border-[#512d7c] flex flex-col items-center justify-center p-1 bg-white flex-shrink-0">
                              <div className="w-full h-full rounded-full border border-dashed border-[#f2b42c] flex flex-col items-center justify-center text-[7px] font-black text-[#512d7c] tracking-tight leading-none">
                                <span className="scale-75 text-slate-400 block">DGG HUB</span>
                                <span className={`text-[6px] px-1 font-bold my-0.5 border ${issued ? "bg-[#e6f6f0] text-[#00875a] border-[#b3f0db]" : "bg-slate-50 text-slate-300 border-slate-200"}`}>APPROVED</span>
                              </div>
                            </div>
                            <p className="text-[9px] font-black uppercase tracking-widest text-[#512d7c] m-0 whitespace-nowrap leading-none">Administrative Office</p>
                          </div>
                          <div className="text-right space-y-1.5 flex flex-col justify-end h-full">
                            <div className="border-b border-slate-200 pb-1 w-full text-right">
                              <span className={`font-mono text-[10px] font-black tracking-wider block ${issued ? "text-slate-700" : "text-slate-300"}`}>
                                {issued ? cert.credentialId : "[CREDENTIAL ID]"}
                              </span>
                            </div>
                            <p className="text-[9px] font-black uppercase tracking-wider text-slate-400 m-0 leading-none">
                              {issued ? `Issued ${cert.completionDate ?? ""}` : "Pending Completion"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
