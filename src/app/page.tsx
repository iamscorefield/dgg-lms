import Hero from '@/components/landing/Hero';
import TrustBar from '@/components/landing/TrustBar';
import TrainingModels from '@/components/landing/TrainingModels';
import TrainingTiers from '@/components/landing/TrainingTiers';
import EverythingYouNeed from '@/components/landing/EverythingYouNeed';
import SyllabusMatrix from '@/components/landing/SyllabusMatrix';
import TrainingStrategy from '@/components/landing/TrainingStrategy';
import TrainingSchedule from '@/components/landing/TrainingSchedule';
import FreeResourcesCTA from '@/components/landing/FreeResourcesCTA';
import CourseGrid from '@/components/landing/CourseGrid';
import HowItWorks from '@/components/landing/HowItWorks';
import TutorsSection from '@/components/landing/TutorsSection';
import TutorCTA from '@/components/landing/TutorCTA';
import FaqSection from '@/components/landing/FaqSection';
import ReviewsSocialProofToast from '@/components/ReviewsSocialProofToast';
import ConsultationPopup from '@/components/ConsultationPopup';

export default function Home() {
  return (
    <main className="bg-white">
      <Hero />
      <TrustBar />
      <TrainingModels />
      <TrainingTiers />
      <EverythingYouNeed />
      <SyllabusMatrix />
      <TrainingStrategy />
      <TrainingSchedule />
      <FreeResourcesCTA />
      <CourseGrid />
      <HowItWorks />
      <TutorsSection />
      <TutorCTA />
      <FaqSection />

      {/* Live LMS & Tech Training Social Proof Toast */}
      <ReviewsSocialProofToast />

      {/* Free consultation call: pop-up after 10s + floating button */}
      <ConsultationPopup />
    </main>
  );
}