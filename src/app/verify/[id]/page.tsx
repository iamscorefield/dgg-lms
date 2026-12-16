import type { Metadata } from "next";
import { createAdminClient } from "@/lib/supabase-admin";
import { NOINDEX } from "@/lib/seo";

export const dynamic = "force-dynamic";

// One person's certificate result: keep it out of search results.
export const metadata: Metadata = {
  title: "Certificate Verification Result | DGG Academy",
  robots: NOINDEX,
};

interface VerifyPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function PublicVerificationPage({ params }: VerifyPageProps) {
  const { id } = await params;
  const rawId = decodeURIComponent(id).trim().slice(0, 80);
  const credentialId = rawId.toUpperCase();
  const ids = Array.from(new Set([rawId, credentialId])).filter(Boolean);

  // Public page: look the code up in the real certificate records
  // (same sources as /api/verify-certificate), non-sensitive columns only.
  type Record = { holder: string; track: string; completed: string | null };
  let record: Record | null = null;
  if (ids.length > 0) {
    const db = createAdminClient();
    const { data: cert } = await db
      .from("certifications")
      .select("user_id, track_name, completion_date, verification_status")
      .in("id", ids)
      .limit(1)
      .maybeSingle();
    if (cert && cert.verification_status !== "invalid" && cert.verification_status !== "pending") {
      const { data: holder } = await db
        .from("profiles")
        .select("full_name")
        .eq("id", cert.user_id ?? "")
        .maybeSingle();
      record = {
        holder: holder?.full_name || "DGG Academy learner",
        track: cert.track_name,
        completed: cert.completion_date,
      };
    } else if (!cert) {
      const { data: ledger } = await db
        .from("admin_ledgers")
        .select("full_name, track_name, completion_date, verification_status")
        .in("id", ids)
        .limit(1)
        .maybeSingle();
      if (ledger && ledger.verification_status !== "invalid" && ledger.verification_status !== "pending") {
        record = { holder: ledger.full_name, track: ledger.track_name, completed: ledger.completion_date };
      }
    }
  }

  const isValid = record !== null;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 selection:bg-[#512d7c]/10 text-slate-800 font-sans">
      
      {/* Central Interactive Status Card Card Container */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-10 max-w-lg w-full text-center shadow-xl shadow-slate-100 relative overflow-hidden">
        
        {/* Decorative Top Accent Branding Trim Banner */}
        <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-[#512d7c] via-[#f2b42c] to-[#361d53]" />

        {/* Brand Header */}
        <div className="flex items-center justify-center gap-2 mb-8 mt-2">
          <div className="h-7 w-7 rounded-md bg-[#512d7c] flex items-center justify-center text-white font-black italic text-xs">
            D
          </div>
          <div className="flex flex-col text-left -space-y-1">
            <span className="font-black text-[12px] tracking-tight text-[#512d7c]">D-GLOBAL</span>
            <span className="font-bold text-[8px] text-[#f2b42c] tracking-widest uppercase">GROWTHFIELD</span>
          </div>
        </div>

        {isValid ? (
          /* ✅ VERIFIED DATA VIEW CARD MODULE */
          <div className="space-y-6">
            <div className="inline-flex h-16 w-16 bg-emerald-50 text-emerald-600 rounded-full items-center justify-center text-2xl border border-emerald-100 shadow-sm animate-bounce [animation-duration:3s]">
              ✓
            </div>
            
            <div>
              <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                Verified Credential Authentic
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight mt-3">
                {record!.holder}
              </h2>
              <p className="text-xs font-semibold text-slate-400 font-mono tracking-tight mt-1">
                Certificate code: {credentialId}
              </p>
            </div>

            {/* Complete Informational Meta Details Ledger Section */}
            <div className="bg-slate-50/80 border border-slate-200/60 rounded-2xl p-4 text-xs space-y-3 text-left">
              <div className="flex justify-between items-center pb-2 border-b border-slate-200/60">
                <span className="font-bold text-slate-400 uppercase tracking-wider text-[9px]">Issuing Body:</span>
                <span className="font-black text-slate-800">D-Global Growthfield Limited</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-slate-200/60">
                <span className="font-bold text-slate-400 uppercase tracking-wider text-[9px]">Programme:</span>
                <span className="font-black text-[#512d7c] uppercase bg-purple-50 px-2 py-0.5 rounded border border-purple-100 text-[10px]">
                  {record!.track}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-400 uppercase tracking-wider text-[9px]">Completed:</span>
                <span className="font-mono font-bold text-slate-700">
                  {record!.completed || "—"}
                </span>
              </div>
            </div>

            <p className="text-xs font-medium text-slate-400 leading-relaxed max-w-sm mx-auto italic">
              This certificate is on record with DGG Academy and was issued after the holder completed the programme named above.
            </p>
          </div>
        ) : (
          /* ❌ INVALID CREDENTIAL EXCEPTION NOTIFIER VIEW CARD */
          <div className="space-y-6 py-4">
            <div className="inline-flex h-16 w-16 bg-red-50 text-red-500 rounded-full items-center justify-center text-2xl border border-red-100 shadow-xs">
              ⚠️
            </div>
            <div>
              <span className="text-[10px] font-black text-red-600 uppercase tracking-widest border border-red-200 bg-red-50 px-2.5 py-0.5 rounded-full">
                Verification Failure
              </span>
              <h2 className="text-lg font-black text-slate-800 tracking-tight mt-3">
                Certificate Not Found
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
                We could not find a valid certificate with the code <span className="font-mono font-bold text-slate-700 break-all">{credentialId}</span>. Check the code, or contact DGG Academy if you think this is a mistake.
              </p>
            </div>
          </div>
        )}

        {/* Footer Link Navigation Back to Headquarters website */}
        <div className="mt-8 border-t border-slate-100 pt-5 text-center">
          <a 
            href="https://www.dglobalgrowthfield.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-xs font-black uppercase tracking-widest text-[#512d7c] hover:text-[#f2b42c] hover:underline transition-colors focus:outline-none"
          >
            ← Return to DGG Academy
          </a>
        </div>

      </div>
    </div>
  );
}