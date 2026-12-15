// Shared layout for the legal pages (/privacy, /terms, /refund-policy,
// /safeguarding): same look as the original privacy page, with version,
// last-updated date, table of contents and the contact line at the bottom.
import Link from "next/link";
import { COMPANY, POLICIES, type PolicySlug } from "@/lib/policies";

export type PolicySection = { id: string; title: string; body: React.ReactNode };

export default function PolicyLayout({
  slug,
  badge,
  intro,
  sections,
  embedded = false,
}: {
  slug: PolicySlug;
  badge: string;
  intro: React.ReactNode;
  sections: PolicySection[];
  /** ?embed=1 (e.g. inside the pending page modal): no banner or side menu. */
  embedded?: boolean;
}) {
  const policy = POLICIES[slug];
  const others = (Object.keys(POLICIES) as PolicySlug[]).filter((s) => s !== slug);

  return (
    <main className={`${embedded ? "bg-white" : "min-h-screen bg-[#FAFAF9]"} text-slate-900 font-sans antialiased`}>
      {!embedded && (
      <header className="bg-gradient-to-r from-[#1A0B2E] via-[#3B0764] to-[#512D7C] text-white border-b-4 border-[#F2B42C]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F2B42C]/20 border border-[#F2B42C]/40 text-[#F2B42C] text-xs font-semibold uppercase tracking-wider mb-4">
            {badge}
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">{policy.title}</h1>
          <div className="mt-4 text-slate-300 text-sm sm:text-lg max-w-3xl leading-relaxed">{intro}</div>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300">
            <span>Version {policy.version}</span>
            <span aria-hidden="true">•</span>
            <span>Last updated: {policy.lastUpdated}</span>
            <span aria-hidden="true">•</span>
            <span>{COMPANY.name} ({COMPANY.rc})</span>
          </div>
        </div>
      </header>
      )}

      <div className={`max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 ${embedded ? "py-4" : "py-12 lg:py-16"}`}>
        {embedded && (
          <p className="mb-4 text-xs text-slate-500">
            {policy.title} · Version {policy.version} · Last updated {policy.lastUpdated}
          </p>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {!embedded && (
          <aside className="hidden lg:block lg:col-span-4 sticky top-28 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Contents</h2>
            <nav className="space-y-1 text-xs">
              {sections.map((sec, i) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  className="block py-2 px-3 rounded-lg text-slate-600 hover:text-[#512D7C] hover:bg-slate-50 transition-colors font-medium"
                >
                  {i + 1}. {sec.title}
                </a>
              ))}
            </nav>
            <div className="mt-8 pt-6 border-t border-slate-100 text-xs text-slate-500 space-y-1">
              <p className="font-semibold text-slate-800">Other policies</p>
              {others.map((s) => (
                <p key={s}>
                  <Link href={POLICIES[s].path} className="hover:text-[#512D7C] underline-offset-2 hover:underline">
                    {POLICIES[s].title}
                  </Link>
                </p>
              ))}
            </div>
          </aside>
          )}

          <div className={`${embedded ? "lg:col-span-12" : "lg:col-span-8"} bg-white p-6 sm:p-10 rounded-2xl border border-slate-200/80 shadow-sm space-y-10 text-sm sm:text-base leading-relaxed text-slate-700`}>
            {sections.map((sec, i) => (
              <section
                key={sec.id}
                id={sec.id}
                className={`scroll-mt-28 ${i > 0 ? "border-t border-slate-100 pt-8" : ""}`}
              >
                <h2 className="text-xl sm:text-2xl font-bold text-[#3B0764] mb-4">
                  {i + 1}. {sec.title}
                </h2>
                <div className="space-y-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1.5 [&_table]:w-full [&_th]:text-left [&_th]:p-2 [&_th]:bg-slate-50 [&_td]:p-2 [&_td]:align-top [&_tr]:border-b [&_tr]:border-slate-100 [&_table]:text-xs sm:[&_table]:text-sm">
                  {sec.body}
                </div>
              </section>
            ))}

            <p className="border-t border-slate-100 pt-8 text-sm text-slate-600">
              If you have questions, contact{" "}
              <a href={`mailto:${COMPANY.email}`} className="font-semibold text-[#512D7C] underline">
                {COMPANY.email}
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

/** Highlighted placeholder for a fact DGG still has to fill in. */
export function Placeholder({ children }: { children: React.ReactNode }) {
  return (
    <mark className="rounded bg-amber-100 px-1 py-0.5 font-semibold text-amber-900">[{children}]</mark>
  );
}
