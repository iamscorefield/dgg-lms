import type { Metadata } from 'next';
import Hero from '@/components/landing/Hero';
import TrustBar from '@/components/landing/TrustBar';
import TrainingModels from '@/components/landing/TrainingModels';
import TrainingTiers from '@/components/landing/TrainingTiers';
import EverythingYouNeed from '@/components/landing/EverythingYouNeed';
import SyllabusMatrix from '@/components/landing/SyllabusMatrix';
import TrainingStrategy from '@/components/landing/TrainingStrategy';
import TrainingSchedule from '@/components/landing/TrainingSchedule';
import FreeResourcesCTA from '@/components/landing/FreeResourcesCTA';
import CourseGrid, { type CourseItem } from '@/components/landing/CourseGrid';
import HowItWorks from '@/components/landing/HowItWorks';
import ParentsSection from '@/components/landing/ParentsSection';
import TutorsSection from '@/components/landing/TutorsSection';
import FeaturedEducators from '@/components/courses/FeaturedEducators';
import TutorCTA from '@/components/landing/TutorCTA';
import FaqSection, { faqPageJsonLd } from '@/components/landing/FaqSection';
import ReviewsSocialProofToast from '@/components/ReviewsSocialProofToast';
import ConsultationPopup from '@/components/ConsultationPopup';
import SwipeAutoplay from '@/components/landing/SwipeAutoplay';
import JsonLd from '@/components/seo/JsonLd';
import { getPublicCourses, type PublicCourse } from '@/lib/public-courses';
import {
  LINKEDIN_URL,
  NEXUSHUB_URL,
  PARENT_ORG,
  PARENT_SITE_URL,
  SITE_NAME,
  SITE_URL,
  publicPageMeta,
} from '@/lib/seo';

export const metadata: Metadata = publicPageMeta({
  title: 'DGG Academy | Online Tech & Business Courses in Nigeria',
  description:
    'Learn job-ready tech and business skills online in Nigeria. Free foundation courses, Prep and Business packages, and 7-module career tracks with certificates.',
  path: '/',
});

const ORGANIZATION_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'EducationalOrganization',
  name: SITE_NAME,
  url: SITE_URL,
    logo: `${SITE_URL}/images/logo-crest.png`,
  parentOrganization: {
    '@type': 'Organization',
    name: PARENT_ORG,
    url: PARENT_SITE_URL,
  },
  areaServed: 'NG',
  sameAs: [LINKEDIN_URL, PARENT_SITE_URL, NEXUSHUB_URL],
};

const GRID_TRACK: Record<PublicCourse['type'], CourseItem['track']> = {
  free: 'FREE',
  prep: 'PREP',
  business: 'BUSINESS',
  main: 'ADVANCE_SKILLS',
};

function toGridItem(c: PublicCourse, idx: number): CourseItem {
  return {
    id: String(c.id),
    slug: c.slug,
    title: c.title,
    track: GRID_TRACK[c.type],
    level: c.level ?? undefined,
    short_description: c.shortDescription,
    full_description: c.fullDescription,
    learning_outcomes: c.outcomes,
    modules: c.modules.map((m, i) => ({
      module_number: i + 1,
      title: m.title,
      summary: m.summary ?? undefined,
    })),
    featured_order: idx + 1,
    basic_price: c.tierPrices?.basic ?? null,
    standard_price: c.tierPrices?.standard ?? null,
    advance_price: c.tierPrices?.advance ?? null,
  };
}

export default async function Home() {
  const courses = (await getPublicCourses()).map(toGridItem);

  return (
    <main className="bg-white">
      <JsonLd data={ORGANIZATION_JSON_LD} />
      <JsonLd data={faqPageJsonLd()} />

      <Hero />
      <TrustBar />
      <TrainingModels />
      <EverythingYouNeed />
      <TrainingTiers />
      <ParentsSection />
      <SyllabusMatrix />
      <FeaturedEducators />
      <TrustBar />
      <TrainingStrategy />
      <TrainingSchedule />
      <FreeResourcesCTA />
      <CourseGrid initialCourses={courses} />
      <HowItWorks />
      <TutorsSection />
      <TutorCTA />
      <FaqSection />

      {/* Live LMS & Tech Training Social Proof Toast */}
      <ReviewsSocialProofToast />

      {/* Free consultation call: pop-up after 10s + floating button */}
            <ConsultationPopup />
      <SwipeAutoplay />
    </main>
  );
}
