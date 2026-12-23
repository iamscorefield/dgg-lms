// Public course info page: catalogue details only (no lessons, quizzes or
// videos). Server-rendered and cached, so the full text is in the raw HTML.
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  courseMetaDescription,
  courseMetaTitle,
  formatNaira,
  getPublicCourse,
  getPublicCourses,
  type PublicCourse,
} from "@/lib/public-courses";
import { BUNDLE_PRICES_NGN } from "@/lib/payments";
import { publicPageMeta, SITE_NAME, SITE_URL, PARENT_ORG } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import TrackOnView from "@/components/analytics/TrackOnView";
import TrackedLink from "@/components/analytics/TrackedLink";
import { trackLabel } from "@/lib/analytics";
import FeaturedEducators from "@/components/courses/FeaturedEducators";

export const revalidate = 3600;

export async function generateStaticParams() {
  const courses = await getPublicCourses();
  return courses.map((c) => ({ slug: c.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const course = await getPublicCourse(slug);
  if (!course) return { title: `Course not found | ${SITE_NAME}` };
  return publicPageMeta({
    title: courseMetaTitle(course),
    description: courseMetaDescription(course),
    path: `/courses/${course.slug}`,
  });
}

function priceFor(course: PublicCourse): number {
  if (course.type === "free") return 0;
  if (course.type === "prep") return BUNDLE_PRICES_NGN.prep;
  if (course.type === "business") return BUNDLE_PRICES_NGN.business;
  return course.tierPrices?.basic ?? 0;
}

function courseJsonLd(course: PublicCourse) {
  const url = `${SITE_URL}/courses/${course.slug}`;
  const price = priceFor(course);
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.shortDescription,
    url,
    inLanguage: "en",
    educationalLevel: course.level ?? undefined,
    teaches: course.outcomes.length ? course.outcomes : undefined,
    provider: {
      "@type": "EducationalOrganization",
      name: SITE_NAME,
      url: SITE_URL,
      parentOrganization: { "@type": "Organization", name: PARENT_ORG },
    },
    offers: {
      "@type": "Offer",
      category: price === 0 ? "Free" : "Paid",
      price,
      priceCurrency: "NGN",
      availability: "https://schema.org/InStock",
      url,
    },
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "online",
      ...(course.duration
        ? { courseWorkload: course.duration }
        : {}),
    },
  };
}

export default async function CoursePage({ params }: Props) {
  const { slug } = await params;
  const course = await getPublicCourse(slug);
  if (!course) notFound();

  const { track } = course;
  const isMain = course.type === "main";
  const related = (await getPublicCourses())
    .filter((c) => c.type === course.type && c.id !== course.id)
    .slice(0, 4);

  const tiers = course.tierPrices
    ? [
        { key: "basic", name: "Basic", price: course.tierPrices.basic, modules: "Modules 1–2" },
        { key: "standard", name: "Standard", price: course.tierPrices.standard, modules: "Modules 1–4" },
        { key: "advance", name: "Advance", price: course.tierPrices.advance, modules: "All 7 modules" },
      ].filter((t) => t.price > 0)
    : [];

  const priceLine =
    course.type === "free"
      ? "Free"
      : isMain
      ? tiers.length
        ? `From ${formatNaira(tiers[0].price)} per tier`
        : "Tiered pricing"
      : track.pricing;

  const gaParams = { course_name: course.title, track: trackLabel(course.type) };

  const enrolHref = isMain
    ? `${track.signupHref}&course=${encodeURIComponent(course.title)}`
    : track.signupHref;

  return (
    <div className="bg-white">
      <JsonLd data={courseJsonLd(course)} />
      <TrackOnView event="course_view" params={gaParams} />

      {/* HERO */}
      <section className="bg-gradient-to-b from-[#512d7c]/[0.06] to-white px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="max-w-5xl mx-auto">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
            <Link href="/" className="hover:text-[#512d7c]">Home</Link>
            <span className="mx-2">/</span>
            <Link href={`/tracks/${track.slug}`} className="hover:text-[#512d7c]">
              {track.shortName}
            </Link>
            <span className="mx-2">/</span>
            <span className="text-slate-700">{course.shortTitle}</span>
          </nav>

          <span className="mt-5 inline-block rounded-md bg-[#512d7c] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            {track.shortName}
          </span>
          <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-extrabold leading-tight text-[#2f1652]">
            {course.title}
          </h1>
          <p className="mt-4 max-w-3xl text-base sm:text-lg leading-relaxed text-slate-700">
            {course.shortDescription}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <TrackedLink
              event="enrol_click"
              params={gaParams}
              href={enrolHref}
              className="inline-flex items-center justify-center rounded-xl bg-[#512d7c] hover:bg-[#3f2162] text-white font-bold text-sm tracking-wider uppercase px-6 py-3.5 shadow-sm transition"
            >
              {course.type === "free" ? "Start Free →" : "Start / Enrol →"}
            </TrackedLink>
            <Link
              href={`/tracks/${track.slug}`}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white hover:border-[#512d7c] text-[#2f1652] font-bold text-sm tracking-wider uppercase px-6 py-3.5 transition"
            >
              View {track.shortName} courses
            </Link>
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-6 lg:px-8 pb-16">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* MAIN COLUMN */}
          <div className="lg:col-span-2 space-y-10">
            {course.fullDescription && course.fullDescription !== course.shortDescription && (
              <div>
                <h2 className="text-xl font-extrabold text-[#2f1652]">About this course</h2>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-700">
                  {course.fullDescription}
                </p>
              </div>
            )}

            {course.outcomes.length > 0 && (
              <div>
                <h2 className="text-xl font-extrabold text-[#2f1652]">What you will learn</h2>
                <ul className="mt-4 space-y-2.5">
                  {course.outcomes.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm sm:text-base text-slate-700">
                      <span className="mt-0.5 font-bold text-[#f2b42c]" aria-hidden="true">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {course.modules.length > 0 && (
              <div>
                <h2 className="text-xl font-extrabold text-[#2f1652]">
                  Course outline ({course.modules.length} modules)
                </h2>
                <ol className="mt-4 space-y-2.5">
                  {course.modules.map((mod, idx) => (
                    <li key={idx} className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#512d7c]">
                        Module {idx + 1}
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-slate-900">{mod.title}</p>
                      {mod.summary && (
                        <p className="mt-1 text-xs sm:text-sm text-slate-600">{mod.summary}</p>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {tiers.length > 0 && (
              <div>
                <h2 className="text-xl font-extrabold text-[#2f1652]">Choose your tier</h2>
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {tiers.map((tier) => (
                    <div key={tier.key} className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col justify-between">
                      <div>
                        <p className="text-xs font-extrabold uppercase tracking-wider text-[#512d7c]">{tier.name}</p>
                        <p className="mt-2 text-lg font-extrabold text-slate-900">{formatNaira(tier.price)}</p>
                        <p className="mt-2 inline-block rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                          {tier.modules}
                        </p>
                      </div>
                      <TrackedLink
                        event="enrol_click"
                        params={{ ...gaParams, tier: tier.key }}
                        href={`${track.signupHref}&tier=${tier.key}&course=${encodeURIComponent(course.title)}`}
                        className="mt-4 inline-flex items-center justify-center rounded-lg bg-[#f2b42c] hover:bg-[#e0a51a] text-black px-3 py-2.5 text-[11px] font-bold uppercase tracking-wider transition"
                      >
                        Enrol ({tier.name}) →
                      </TrackedLink>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* FACTS SIDEBAR */}
          <aside className="lg:col-span-1">
            <div className="rounded-2xl border border-[#512d7c]/20 bg-[#512d7c]/[0.04] p-6 space-y-4 lg:sticky lg:top-28">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#512d7c]">Course facts</h2>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="font-bold text-slate-500 text-xs uppercase tracking-wider">Track</dt>
                  <dd className="text-slate-900 font-semibold">
                    <Link href={`/tracks/${track.slug}`} className="hover:text-[#512d7c] underline-offset-2 hover:underline">
                      {track.name}
                    </Link>
                  </dd>
                </div>
                {course.modules.length > 0 && (
                  <div>
                    <dt className="font-bold text-slate-500 text-xs uppercase tracking-wider">Modules</dt>
                    <dd className="text-slate-900 font-semibold">{course.modules.length}</dd>
                  </div>
                )}
                {course.duration && (
                  <div>
                    <dt className="font-bold text-slate-500 text-xs uppercase tracking-wider">Duration</dt>
                    <dd className="text-slate-900 font-semibold">{course.duration}</dd>
                  </div>
                )}
                {course.level && (
                  <div>
                    <dt className="font-bold text-slate-500 text-xs uppercase tracking-wider">Level</dt>
                    <dd className="text-slate-900 font-semibold capitalize">{course.level.replace(/-/g, " ")}</dd>
                  </div>
                )}
                <div>
                  <dt className="font-bold text-slate-500 text-xs uppercase tracking-wider">Learning mode</dt>
                  <dd className="text-slate-900 font-semibold">{track.modes.join(" · ")}</dd>
                </div>
                <div>
                  <dt className="font-bold text-slate-500 text-xs uppercase tracking-wider">Price</dt>
                  <dd className="text-slate-900 font-semibold">{priceLine}</dd>
                </div>
              </dl>
              <TrackedLink
                event="enrol_click"
                params={gaParams}
                href={enrolHref}
                className="block w-full text-center rounded-xl bg-[#512d7c] hover:bg-[#3f2162] text-white font-bold text-xs tracking-wider uppercase px-5 py-3 transition"
              >
                {course.type === "free" ? "Start Free →" : "Start / Enrol →"}
              </TrackedLink>
            </div>
          </aside>
        </div>
      </section>

      <FeaturedEducators />

      {related.length > 0 && (
        <section className="px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-xl font-extrabold text-[#2f1652]">More {track.shortName} courses</h2>
            <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {related.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/courses/${c.slug}`}
                    className="block h-full rounded-2xl border border-slate-200 bg-white p-5 hover:border-[#512d7c]/40 hover:shadow-md transition"
                  >
                    <p className="text-sm font-extrabold text-[#2f1652]">{c.title}</p>
                    <p className="mt-1.5 text-xs text-slate-600 line-clamp-2">{c.shortDescription}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
