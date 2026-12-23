// Public track/package page: lists the track's courses with links to their
// info pages. Server-rendered and cached, so the full text is in the raw HTML.
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { TRACKS, trackBySlug, getPublicCourses } from "@/lib/public-courses";
import { publicPageMeta, SITE_NAME, SITE_URL } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import TrackOnView from "@/components/analytics/TrackOnView";
import TrackedLink from "@/components/analytics/TrackedLink";
import { trackLabel } from "@/lib/analytics";
import FeaturedEducators from "@/components/courses/FeaturedEducators";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return TRACKS.map((t) => ({ track: t.slug }));
}

type Props = { params: Promise<{ track: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { track: slug } = await params;
  const track = trackBySlug(slug);
  if (!track) return { title: `Track not found | ${SITE_NAME}` };
  return publicPageMeta({
    title: track.title,
    description: track.description,
    path: `/tracks/${track.slug}`,
  });
}

export default async function TrackPage({ params }: Props) {
  const { track: slug } = await params;
  const track = trackBySlug(slug);
  if (!track) notFound();

  const courses = (await getPublicCourses()).filter((c) => c.type === track.type);
  const otherTracks = TRACKS.filter((t) => t.slug !== track.slug);

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: track.name,
    itemListElement: courses.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE_URL}/courses/${c.slug}`,
      name: c.title,
    })),
  };

  return (
    <div className="bg-white">
      <JsonLd data={itemList} />
      <TrackOnView event="track_view" params={{ track: trackLabel(track.type) }} />

      <section className="bg-gradient-to-b from-[#512d7c]/[0.06] to-white px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="max-w-5xl mx-auto">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
            <Link href="/" className="hover:text-[#512d7c]">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-slate-700">{track.shortName}</span>
          </nav>

          <h1 className="mt-5 text-3xl sm:text-4xl md:text-5xl font-extrabold leading-tight text-[#2f1652]">
            {track.name}
          </h1>
          <p className="mt-4 max-w-3xl text-base sm:text-lg leading-relaxed text-slate-700">
            {track.intro}
          </p>

          <dl className="mt-6 flex flex-wrap gap-3 text-sm">
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Courses</dt>
              <dd className="font-semibold text-slate-900">{courses.length}</dd>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Learning mode</dt>
              <dd className="font-semibold text-slate-900">{track.modes.join(" · ")}</dd>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 max-w-md">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Price</dt>
              <dd className="font-semibold text-slate-900">{track.pricing}</dd>
            </div>
          </dl>

          <TrackedLink
            event="enrol_click"
            params={{ course_name: `${track.shortName} (all courses)`, track: trackLabel(track.type) }}
            href={track.signupHref}
            className="mt-7 inline-flex items-center justify-center rounded-xl bg-[#512d7c] hover:bg-[#3f2162] text-white font-bold text-sm tracking-wider uppercase px-6 py-3.5 shadow-sm transition"
          >
            {track.type === "free" ? "Start Free →" : "Start / Enrol →"}
          </TrackedLink>
        </div>
      </section>

      <section className="px-4 sm:px-6 lg:px-8 pb-16">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-extrabold text-[#2f1652]">
            {track.shortName} courses
          </h2>
          <ul className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {courses.map((c) => (
              <li key={c.id}>
                <article className="flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm hover:border-[#512d7c]/40 hover:shadow-md transition">
                  <div>
                    <h3 className="text-lg font-extrabold leading-snug text-[#2f1652]">
                      <Link href={`/courses/${c.slug}`} className="hover:text-[#512d7c]">
                        {c.title}
                      </Link>
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {c.shortDescription}
                    </p>
                    {c.modules.length > 0 && (
                      <p className="mt-3 text-xs font-semibold text-slate-500">
                        {c.modules.length} modules{c.duration ? ` · ${c.duration}` : ""}
                      </p>
                    )}
                  </div>
                  <Link
                    href={`/courses/${c.slug}`}
                    className="mt-5 block w-full text-center rounded-xl border border-slate-200 bg-slate-50 hover:bg-[#512d7c] hover:text-white hover:border-[#512d7c] text-[#2f1652] font-bold text-xs tracking-wider uppercase py-3 px-4 transition"
                  >
                    View course details →
                  </Link>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FeaturedEducators />

      <section className="px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-xl font-extrabold text-[#2f1652]">Other tracks</h2>
          <ul className="mt-4 flex flex-wrap gap-3">
            {otherTracks.map((t) => (
              <li key={t.slug}>
                <Link
                  href={`/tracks/${t.slug}`}
                  className="inline-block rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-[#2f1652] hover:border-[#512d7c]"
                >
                  {t.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
