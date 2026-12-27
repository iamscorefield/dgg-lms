"use client";

import { useEffect, useEffectEvent, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { createBrowser } from "@/lib/supabase-client";
import Sidebar from "@/components/Sidebar";
import toast from "react-hot-toast";
import { Timer, BookOpen, HelpCircle, ShieldCheck, X, Layers, Lock } from "lucide-react";
import LessonBook, { type BookSlide } from "@/components/lesson-book/LessonBook";
import { VideoWatchContext } from "@/components/lesson-book/blocks";
import QuizResults, { type QuizResult } from "@/components/lesson-book/QuizResults";
import { errorMessage } from "@/lib/errors";
import { track as gaTrack, trackLabel as gaTrackLabel } from "@/lib/analytics";
import { optionOrder } from "@/lib/option-order";

type Lesson = {
  id: number;
  title: string | null;
  full_description: string | null;
  video_url: string | null;
  pdf_url: string | null;
  sort_order: number | null;
};

type Assessment = {
  id: number;
  title: string | null;
  full_description: string | null;
  assessment_type: string | null;
  total_points: number | null;
  pdf_url: string | null;
  sort_order: number | null;
};

type CourseInfo = {
  id: number;
  title: string | null;
  course_type?: string | null;
  is_free?: boolean | null;
};

type ModuleInfo = {
  id: string;
  title: string | null;
  course_id: number;
};

type Progress = {
  id: string;
  current_lesson_index: number;
  current_assessment_index: number;
  lessons_completed: boolean;
  assessments_completed: boolean;
};

type BankQuestion = {
  id: number;
  question_index: number;
  question_type: "objective" | "theory";
  question_text: string;
  options_array: string[] | null;
  // Answers and explanations are never downloaded with the questions; the
  // server returns them from submit_quiz only after a passed attempt.
  correct_option_index: number | null;
  explanation: string | null;
  is_correct?: boolean | null;
};

const PASS_MARK = 80;

/** What public.submit_quiz returns. review has answers/explanations only when passed. */
type SubmitQuizResult = {
  score: number;
  correct: number;
  total: number;
  passed: boolean;
  pass_mark: number;
  advanced: boolean;
  finished_module: boolean;
  progress: Progress | null;
  review: { question_id: number; correct: boolean | null; correct_option_index?: number | null; explanation?: string | null }[];
};
const SECONDS_PER_OBJECTIVE = 60;
const SECONDS_PER_THEORY = 300;

function trackLabel(course: CourseInfo | null): string | undefined {
  const t = String(course?.course_type || "").toLowerCase();
  if (course?.is_free || t === "free") return "Free Course";
  if (t.includes("prep") || t === "precourse") return "Prep Programme";
  if (t.includes("business")) return "Business Track";
  if (t === "main") return "Main Track";
  return undefined;
}

type MainTier = "basic" | "standard" | "advance";

function resolveMainUnlockedCount(
  rawTier: unknown,
  rawUnlockedCount: unknown
): { tier: MainTier; unlockedCount: number } {
  const tierVal = String(rawTier || "").toLowerCase().trim();
  const tier: MainTier =
    tierVal === "advance" || tierVal === "standard" || tierVal === "basic"
      ? tierVal
      : "basic";

  const num = Number(rawUnlockedCount);
  if (!Number.isNaN(num) && num > 0) {
    return { tier, unlockedCount: num };
  }

  if (tier === "advance") return { tier, unlockedCount: 7 };
  if (tier === "standard") return { tier, unlockedCount: 4 };
  return { tier: "basic", unlockedCount: 2 };
}

export default function LearningModulePage() {
  const supabase = createBrowser();
  const router = useRouter();
  
  const params = useParams();
  const courseId = params?.courseId as string;
  const moduleId = params?.moduleId as string; 

  const [courseInfo, setCourseInfo] = useState<CourseInfo | null>(null);
  const [moduleInfo, setModuleInfo] = useState<ModuleInfo | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [, setLoading] = useState(true);
  const [, setSaving] = useState(false);
  const [, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [, setUserEmail] = useState<string>("");

  const [isModuleLockedByTier, setIsModuleLockedByTier] = useState(false);
  const [studentMainTier, setStudentMainTier] = useState<MainTier>("basic");
  const [studentUnlockedCount, setStudentUnlockedCount] = useState<number>(2);
  const [modulePositionNumber, setModulePositionNumber] = useState<number>(1);

  const [activeTab, setActiveTab] = useState<"lesson" | "assessment">("lesson");
  // null = the student's next step; a number = reviewing an earlier lesson/quiz.
  const [viewLessonIndex, setViewLessonIndex] = useState<number | null>(null);
  const [viewQuizIndex, setViewQuizIndex] = useState<number | null>(null);
  const [openLessonIndex, setOpenLessonIndex] = useState(0);
  const [activeQuizIndex, setActiveQuizIndex] = useState(0);
  // Previous module not finished yet (modules unlock in order).
  const [lockedByOrder, setLockedByOrder] = useState(false);
  const [isTutorViewer, setIsTutorViewer] = useState(false);
  // Only learners save "video watched" (tutors and admins only read lessons).
  const [isStaffReader, setIsStaffReader] = useState(false);

  // --- INTERACTIVE LESSON TEXTBOOK ENGINE STATES ---
  const [lessonActive, setLessonActive] = useState(false);
  const [lessonSlides, setLessonSlides] = useState<BookSlide[]>([]);


  // --- QUIZ SLIDER MATRIX CONTROL MOTORS ---
  const [quizActive, setQuizActive] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<BankQuestion[]>([]);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  // question id -> chosen option index (objective) or typed answer (theory)
  const [studentAnswers, setStudentAnswers] = useState<Record<number, number | string>>({});
  const [timeLeft, setTimeLeft] = useState(1200); 
  const [submittingQuiz, setSubmittingQuiz] = useState(false);
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);

  const stringModuleId = useMemo(() => {
    return moduleId ? String(moduleId) : "";
  }, [moduleId]);

  const derivedModuleNumberString = useMemo(() => {
    if (modulePositionNumber > 0) return String(modulePositionNumber);
    if (!moduleInfo?.title) return "1";
    const match = moduleInfo.title.match(/Module\s+(\d+)/i);
    return match ? match[1] : "1";
  }, [moduleInfo, modulePositionNumber]);

  // GA4 course_complete: fires when every module of the course is finished
  // (same rule as the course page: lessons + assessments completed). Analytics
  // only: it reads progress, never writes, and errors are ignored.
  async function trackCourseCompleteIfDone() {
    try {
      if (!userId || !courseId) return;
      const { data: mods } = await supabase
        .from("course_modules")
        .select("id")
        .eq("course_id", Number(courseId));
      const ids = (mods ?? []).map((m) => m.id);
      if (ids.length === 0) return;
      const { data: rows } = await supabase
        .from("user_module_progress")
        .select("module_id, lessons_completed, assessments_completed")
        .eq("user_id", userId)
        .in("module_id", ids);
      const done = (rows ?? []).filter((r) => r.lessons_completed && r.assessments_completed).length;
      if (done >= ids.length) {
        gaTrack("course_complete", {
          course_name: courseInfo?.title ?? "",
          track: gaTrackLabel(courseInfo?.course_type),
        });
      }
    } catch {
      // analytics must never affect learning
    }
  }

  async function updateProgress(update: Partial<Progress>) {
    if (!progress || !userId || isModuleLockedByTier) return;
    setSaving(true);
    try {
      const { data, error: updError } = await supabase
        .from("user_module_progress")
        .update({ ...update, updated_at: new Date().toISOString() })
        .eq("id", progress.id)
        .select("*")
        .single();
      if (updError || !data) throw new Error("Could not update progress.");
      setProgress(data);
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't save your progress. Please try again."));
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    async function loadData() {
      if (!moduleId) return;
      setLoading(true);
      setError(null);
      setIsModuleLockedByTier(false);
      try {
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
          throw new Error("You must be signed in to view this course.");
        }
        setUserId(user.id);
        setUserEmail(user.email || "unknown@student.dglobalgrowthfield.com");

        const { data: me } = await supabase
          .from("profiles")
          .select("role, status, terms_accepted_at")
          .eq("id", user.id)
          .maybeSingle();
        const isAdmin = me?.role === "admin";
        // Approved tutors read every published adult course: no tier or order locks.
        const isTutorReader =
          me?.role === "tutor" && (me.status ?? "active") === "active" && !!me.terms_accepted_at;
        setIsTutorViewer(isTutorReader);
        const isReader = isAdmin || isTutorReader;
        setIsStaffReader(isReader);

        let loadedCourse: CourseInfo | null = null;
        if (courseId) {
          const { data: courseData } = await supabase
            .from("courses")
            .select("id, title, course_type, is_free, status")
            .eq("id", Number(courseId))
            .maybeSingle();
          if (courseData && courseData.status !== "published" && !isAdmin) {
            throw new Error("This course isn't available yet.");
          }
          // Teen courses: teens (paid, unless teen_free) and admins only; teens only see teen courses.
          const teenCourse = String(courseData?.course_type ?? "").startsWith("teen_");
          if (courseData && !isAdmin) {
            if (teenCourse !== (me?.role === "teen")) throw new Error("This course isn't available.");
            if (teenCourse && courseData.course_type !== "teen_free") {
              const { data: paidRow } = await supabase
                .from("enrollments")
                .select("id")
                .eq("student_id", user.id)
                .eq("course_id", courseData.id)
                .eq("payment_status", "paid")
                .maybeSingle();
              if (!paidRow) throw new Error("This course opens once your parent has paid for it.");
            }
          }
          if (courseData) {
            loadedCourse = courseData;
            setCourseInfo(loadedCourse);
          }
        }

        const { data: moduleData, error: moduleError } = await supabase
          .from("course_modules")
          .select("id, title, course_id")
          .eq("id", stringModuleId)
          .single();
        if (moduleError || !moduleData) {
          throw new Error("We couldn't find this module.");
        }
        setModuleInfo(moduleData);

        // Determine module 1-based position in course_modules
        let positionOneBased = 1;
        let previousModuleId: string | null = null;
        if (courseId) {
          const { data: siblingModules } = await supabase
            .from("course_modules")
            .select("id, sort_order")
            .eq("course_id", Number(courseId))
            .order("sort_order", { ascending: true });

          if (siblingModules && siblingModules.length > 0) {
            const foundIdx = siblingModules.findIndex(
              (m) => String(m.id) === stringModuleId
            );
            if (foundIdx >= 0) {
              positionOneBased = foundIdx + 1;
              if (foundIdx > 0) previousModuleId = String(siblingModules[foundIdx - 1].id);
            }
          }
        }
        if (positionOneBased === 1 && moduleData.title) {
          const matchTitle = moduleData.title.match(/Module\s+(\d+)/i);
          if (matchTitle) positionOneBased = Number(matchTitle[1]);
        }
        setModulePositionNumber(positionOneBased);

        // Check Main-course tier access for this module position
        const cType = String(loadedCourse?.course_type || "").toLowerCase();
        // Teen Programme courses give every paid level all modules; admins preview everything.
        const isMainTiered =
          !isReader &&
          !cType.startsWith("teen_") &&
          !loadedCourse?.is_free &&
          cType !== "free" &&
          cType !== "prep" &&
          cType !== "prep_course" &&
          cType !== "precourse" &&
          !cType.includes("business");

        if (isMainTiered && courseId) {
          const { data: enrollRow } = await supabase
            .from("enrollments")
            .select("access_tier, unlocked_modules")
            .eq("student_id", user.id)
            .eq("course_id", Number(courseId))
            .eq("payment_status", "paid")
            .maybeSingle();

          const { tier, unlockedCount } = resolveMainUnlockedCount(
            enrollRow?.access_tier,
            enrollRow?.unlocked_modules
          );
          setStudentMainTier(tier);
          setStudentUnlockedCount(unlockedCount);

          if (positionOneBased > unlockedCount) {
            setIsModuleLockedByTier(true);
            setLoading(false);
            return;
          }
        }

        // The database decides who may study this module (payment, tier, teen
        // rules); lessons won't load without it, so say why instead.
        if (!isAdmin) {
          const { data: canStudy } = await supabase.rpc("my_module_access", { p_module_id: stringModuleId });
          if (!canStudy) {
            throw new Error("This course isn't unlocked on your account yet. Go to My Courses to see how to get access.");
          }
        }

        // Modules open in order: the previous module must be fully finished
        // (all lessons read and all quizzes passed).
        setLockedByOrder(false);
        if (previousModuleId && !isReader) {
          const { data: prevProgress } = await supabase
            .from("user_module_progress")
            .select("lessons_completed, assessments_completed")
            .eq("user_id", user.id)
            .eq("module_id", previousModuleId)
            .maybeSingle();
          if (!prevProgress?.lessons_completed || !prevProgress?.assessments_completed) {
            setLockedByOrder(true);
            setLoading(false);
            return;
          }
        }

        const modNumStr = String(positionOneBased);

        // 🚀 LOAD LESSONS FROM lesson_slides (bypassing empty module_lessons table)
        const { data: slidesData } = await supabase
          .from("lesson_slides")
          .select("lesson_number, slide_index, slide_title")
          .eq("course_id", String(courseId))
          .eq("module_id", modNumStr)
          .order("lesson_number", { ascending: true })
          .order("slide_index", { ascending: true });

        const firstTitle = new Map<number, string>();
        const pageCount = new Map<number, number>();
        for (const sl of slidesData || []) {
          if (!firstTitle.has(sl.lesson_number)) firstTitle.set(sl.lesson_number, sl.slide_title);
          pageCount.set(sl.lesson_number, (pageCount.get(sl.lesson_number) ?? 0) + 1);
        }
        const uniqueLessonNums = Array.from(firstTitle.keys());
        const builtLessons: Lesson[] = uniqueLessonNums.map((lNum, idx) => ({
          id: Number(lNum),
          title: firstTitle.get(lNum) || `Lesson ${lNum}`,
          full_description: `${pageCount.get(lNum) ?? 0} pages · read it like a book, then take the quiz`,
          video_url: null,
          pdf_url: null,
          sort_order: idx + 1,
        }));
        setLessons(builtLessons.length > 0 ? builtLessons : [{ id: 1, title: "Lesson 1", full_description: "This lesson is being prepared.", video_url: null, pdf_url: null, sort_order: 1 }]);

        // 🚀 LOAD ASSESSMENTS FROM assessment_banks (bypassing empty module_assessments table)
        const { data: assessmentsData } = await supabase
          .from("assessment_banks")
          .select("lesson_number")
          .eq("course_id", String(courseId))
          .eq("module_id", modNumStr)
          .order("lesson_number", { ascending: true });

        const uniqueAssessmentNums = Array.from(new Set((assessmentsData || []).map((a) => a.lesson_number)));
        const builtAssessments: Assessment[] = uniqueAssessmentNums.map((aNum, idx) => ({
          id: Number(aNum),
          title: `Quiz ${aNum}`,
          full_description: `Quiz for lesson ${aNum}`,
          assessment_type: "objective",
          total_points: 100,
          pdf_url: null,
          sort_order: idx + 1,
        }));
        setAssessments(builtAssessments.length > 0 ? builtAssessments : [{ id: 1, title: "Quiz 1", full_description: "Quiz for lesson 1", assessment_type: "objective", total_points: 100, pdf_url: null, sort_order: 1 }]);

        const { data: progressData, error: progressError } = await supabase
          .from("user_module_progress")
          .select("*")
          .eq("user_id", user.id)
          .eq("module_id", stringModuleId)
          .maybeSingle();

        if (progressError && progressError.code !== "PGRST116") {
          throw new Error("Could not load progress.");
        }

        if (!progressData) {
          const { data: newProgress, error: createError } = await supabase
            .from("user_module_progress")
            .insert({
              user_id: user.id,
              module_id: stringModuleId,
              // Quiz progress columns use their defaults; only submit_quiz can change them.
              current_lesson_index: 0,
              lessons_completed: false,
            })
            .select("*")
            .single();
          if (createError || !newProgress) throw new Error("Couldn't start your progress. Please refresh and try again.");
          setProgress(newProgress);
        } else {
          setProgress(progressData);
        }
      } catch (err) {
        console.error(err);
        setError(errorMessage(err, "Couldn't load this module. Please refresh the page."));
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [moduleId, stringModuleId, courseId, supabase]);

  // ── Step-by-step locks ─────────────────────────────────────────────
  // Lesson N opens only after Lesson N-1 is read AND its quiz is passed.
  // Quiz N opens only after Lesson N is read. Finished items can be reviewed
  // without moving progress backwards.
  const readCount = progress
    ? progress.lessons_completed
      ? lessons.length
      : Math.min(progress.current_lesson_index, lessons.length)
    : 0;
  const passedCount = progress
    ? progress.assessments_completed
      ? assessments.length
      : Math.min(progress.current_assessment_index, assessments.length)
    : 0;
  const isLessonOpen = (i: number) =>
    i < readCount || (i === readCount && passedCount >= Math.min(i, assessments.length));
  const isQuizOpen = (i: number) => i < passedCount || (i === passedCount && readCount > i);

  const shownLessonIndex = viewLessonIndex ?? Math.min(readCount, Math.max(lessons.length - 1, 0));
  const shownQuizIndex = viewQuizIndex ?? Math.min(passedCount, Math.max(assessments.length - 1, 0));

  const currentLesson = useMemo(() => {
    if (!lessons.length) return null;
    return lessons[Math.min(shownLessonIndex, lessons.length - 1)];
  }, [lessons, shownLessonIndex]);

  const currentAssessment = useMemo(() => {
    if (!assessments.length) return null;
    return assessments[Math.min(shownQuizIndex, assessments.length - 1)];
  }, [assessments, shownQuizIndex]);

  async function syncEnrollmentLedger(isFinished: boolean, lessonId: string) {
    if (!userId || !courseId || isModuleLockedByTier) return;
    
    const lessonsCount = lessons.length || 1;
    const currentIndex = progress?.current_lesson_index ?? 0;
    const completedCount = isFinished ? lessonsCount : currentIndex + 1;
    const calculatedPercentage = Math.min(Math.round((completedCount / lessonsCount) * 100), 100);

    try {
      await supabase
        .from("user_enrollments")
        .upsert({
          user_id: userId,
          course_id: courseId,
          status: isFinished ? "completed" : "in_progress",
          progress_map: {
            current_lesson_id: lessonId || `lesson_node_${currentIndex}`,
            completed_percentage: calculatedPercentage,
            updated_timestamp: new Date().toISOString()
          }
        }, { onConflict: "user_id,course_id" });
    } catch (err) {
      console.error("Couldn't save your progress:", err);
    }
  }

  const handleSelectObjectiveOption = (questionId: number, optionIndex: number) => {
    setStudentAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleTypeTheoryResponse = (questionId: number, text: string) => {
    setStudentAnswers(prev => ({ ...prev, [questionId]: text }));
  };

  const launchInteractiveLessonSlides = async () => {
    if (isModuleLockedByTier) {
      toast.error("This module is locked on your current tier.");
      return;
    }
    if (lockedByOrder) {
      toast.error("Finish the previous module first.");
      return;
    }
    const target = shownLessonIndex;
    if (!isLessonOpen(target)) {
      toast.error(`Pass Quiz ${target} before opening Lesson ${target + 1}.`);
      return;
    }
    setLoading(true);
    try {
      setOpenLessonIndex(target);
      const lessonTargetNumber = target + 1;
      const modNumStr = derivedModuleNumberString;
      
      const response = await supabase
        .from("lesson_slides")
        .select("*")
        .eq("course_id", String(courseId))
        .eq("module_id", modNumStr)
        .eq("lesson_number", lessonTargetNumber)
        .order("slide_index", { ascending: true });

      if (response.error || !response.data || response.data.length === 0) {
        toast.error("This lesson isn't available yet. Please check back soon.");
        setLessonSlides([]);
        setLessonActive(false);
      } else {
        setLessonSlides(response.data);
        setQuizActive(false);
        setLessonActive(true);
      }

      if (currentLesson && response.data && response.data.length > 0) {
        await syncEnrollmentLedger(false, String(currentLesson.id));
      }
    } catch {
      toast.error("Couldn't open this lesson. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const launchInteractiveSliderQuiz = async () => {
    if (isModuleLockedByTier) {
      toast.error("This module is locked on your current tier.");
      return;
    }
    if (lockedByOrder) {
      toast.error("Finish the previous module first.");
      return;
    }
    if (!currentAssessment) return;
    const target = shownQuizIndex;
    if (!isQuizOpen(target)) {
      toast.error(`Read Lesson ${target + 1} before taking Quiz ${target + 1}.`);
      return;
    }
    setLoading(true);
    try {
      setActiveQuizIndex(target);
      const lessonTargetNumber = target + 1;
      const modNumStr = derivedModuleNumberString;
      
      const response = await supabase
        .from("assessment_banks")
        .select("id, question_index, question_type, question_text, options_array")
        .eq("course_id", String(courseId))
        .eq("module_id", modNumStr)
        .eq("lesson_number", lessonTargetNumber)
        .order("question_index", { ascending: true });

      if (response.error || !response.data || response.data.length === 0) {
        toast.error("This quiz isn't available yet. Please check back soon.");
        setQuizQuestions([]);
        setQuizActive(false);
      } else {
        // options_array is JSON in the DB; question_type is free text. Narrow both here.
        const questions: BankQuestion[] = response.data.map((q) => ({
          ...q,
          question_type: q.question_type === "theory" ? "theory" : "objective",
          options_array: Array.isArray(q.options_array) ? (q.options_array as string[]) : null,
          correct_option_index: null,
          explanation: null,
        }));
        setQuizQuestions(questions);
        setStudentAnswers({});
        setActiveSlideIndex(0);
        setQuizResult(null);
        // 60 seconds per multiple-choice question, 5 minutes per written (theory) question.
        setTimeLeft(
          questions.reduce((t, q) => t + (q.question_type === "theory" ? SECONDS_PER_THEORY : SECONDS_PER_OBJECTIVE), 0)
        );
        setLessonActive(false);
        setQuizActive(true);
      }
    } catch {
      toast.error("Couldn't open this quiz. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAutoSubmitQuiz = () => {
    toast.error("Time's up! Your quiz has been submitted.");
    processQuizCalculations();
  };

  const processQuizCalculations = async () => {
    if (!userId || quizQuestions.length === 0 || submittingQuiz) return;
    setSubmittingQuiz(true);

    try {
      // Graded on the server: it saves the attempt, moves quiz progress on if
      // this was the student's current quiz, and only reveals the right
      // answers after a pass.
      const { data, error: submitError } = await supabase.rpc("submit_quiz", {
        p_module_id: stringModuleId,
        p_lesson_number: activeQuizIndex + 1,
        p_answers: studentAnswers,
      });
      if (submitError || !data) throw new Error(submitError?.message ?? "No result");
      const graded = data as unknown as SubmitQuizResult;
      const review = new Map(graded.review.map((r) => [r.question_id, r]));
      const finishedModule = graded.finished_module;

      if (graded.advanced && graded.progress) {
        setViewQuizIndex(null);
        setViewLessonIndex(null);
        setProgress(graded.progress);
        if (finishedModule) {
          // Certificates are issued by an admin, never by the browser; this only records completion.
                    await syncEnrollmentLedger(true, currentLesson ? String(currentLesson.id) : "final_node");
          void trackCourseCompleteIfDone();
          // Well-done email from the CEO with the next module (the server checks it's really done, once per module).
          void fetch("/api/progress/module-complete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ moduleId }),
          }).catch(() => {});
        }
      }

      setQuizActive(false);
      setQuizResult({
        score: graded.score,
        correct: graded.correct,
        total: graded.total,
        passed: graded.passed,
        finishedModule,
        passMark: graded.pass_mark ?? PASS_MARK,
        questions: quizQuestions.map((q) => {
          const r = review.get(q.id);
          return {
            ...q,
            is_correct: r?.correct ?? null,
            correct_option_index: r?.correct_option_index ?? null,
            explanation: r?.explanation ?? null,
          };
        }),
        answers: studentAnswers,
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      toast.error("We couldn't submit your quiz. Please check your connection and try again.");
    } finally {
      setSubmittingQuiz(false);
    }
  };

  // Always calls the latest handler (current answers) without restarting the timer.
  const onQuizTimeUp = useEffectEvent(() => handleAutoSubmitQuiz());

  useEffect(() => {
    if (!quizActive || timeLeft <= 0) {
      if (timeLeft === 0 && quizActive) onQuizTimeUp();
      return;
    }
    const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [quizActive, timeLeft]);

  const handleNextLesson = async () => {
    if (!progress) return;
    const nextIndex = progress.current_lesson_index + 1;
    const currentId = currentLesson ? String(currentLesson.id) : "unknown_node";

    // GA4: lesson finished (no lesson content, no user ID).
    gaTrack("lesson_complete", {
      course_name: courseInfo?.title ?? "",
      module_number: Number(derivedModuleNumberString) || 1,
      lesson_number: progress.current_lesson_index + 1,
    });

    if (nextIndex >= lessons.length) {
      await updateProgress({ current_lesson_index: lessons.length - 1, lessons_completed: true });
      await syncEnrollmentLedger(true, currentId);
      if (assessments.length > 0) setActiveTab("assessment");
      else void trackCourseCompleteIfDone();
    } else {
      await updateProgress({ current_lesson_index: nextIndex });
      await syncEnrollmentLedger(false, currentId);
    }
  };

  const formatTimerString = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const activeQuestionNode = quizQuestions[activeSlideIndex];
  const activeAnswerIsProvided = activeQuestionNode ? studentAnswers[activeQuestionNode.id] !== undefined && studentAnswers[activeQuestionNode.id] !== "" : false;
  

  // Lesson video watched (80% or to the end): saved once per lesson for progress reports.
  const recordVideoWatched = useMemo(
    () => () => {
      if (!courseId || !derivedModuleNumberString || isStaffReader) return;
      void supabase
        .from("lesson_video_views")
        .insert({ course_id: String(courseId), module_id: derivedModuleNumberString, lesson_number: openLessonIndex + 1 })
        .then(() => undefined); // already saved (duplicate) is fine
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [courseId, derivedModuleNumberString, openLessonIndex, isStaffReader]
  );

  return (
    <div className="flex min-h-screen bg-[#faf9fc] text-slate-800 font-sans antialiased">
      <Sidebar role={isTutorViewer ? "tutor" : "student"} />

      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-3 sm:p-6 lg:p-10 w-full max-w-full overflow-x-hidden">
        {isModuleLockedByTier ? (
          <div className="w-full max-w-2xl mx-auto bg-white rounded-3xl border border-purple-200 p-6 sm:p-8 shadow-md text-left space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-purple-100 text-[#512d7c] px-3 py-1 text-xs font-black uppercase">
              <Lock size={13} /> Tier Upgrade Required
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-[#512d7c]">
              Module {derivedModuleNumberString} Is Locked on Your {studentMainTier.toUpperCase()} Tier
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Your current enrollment unlocks up to <strong>Module {studentUnlockedCount}</strong> ({studentMainTier === "basic" ? "Modules 1–2" : "Modules 1–4"}). Upgrade to {modulePositionNumber <= 4 ? "Standard or Advance" : "Advance"} to unlock Module {modulePositionNumber}.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => router.push(`/dashboard/learning/${courseId}`)}
                className="px-4 py-2.5 text-xs font-black uppercase rounded-xl border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 cursor-pointer"
              >
                Back to Course Modules
              </button>
              <button
                type="button"
                onClick={() => router.push("/dashboard/courses")}
                className="px-5 py-2.5 text-xs font-black uppercase rounded-xl bg-[#f2b42c] text-black hover:bg-[#e0a51a] cursor-pointer border-0"
              >
                View Upgrade Tiers →
              </button>
            </div>
          </div>
        ) : lockedByOrder ? (
          <div className="w-full max-w-2xl mx-auto bg-white rounded-3xl border border-amber-200 p-6 sm:p-8 shadow-md text-left space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 text-amber-800 px-3 py-1 text-xs font-black uppercase">
              <Lock size={13} /> Finish the Previous Module First
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-[#512d7c]">
              Module {modulePositionNumber} Is Locked
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Modules open one after another. Read every lesson and pass every quiz in <strong>Module {modulePositionNumber - 1}</strong> to unlock Module {modulePositionNumber}.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => router.push(`/dashboard/learning/${courseId}`)}
                className="px-5 py-2.5 text-xs font-black uppercase rounded-xl bg-[#512d7c] text-white hover:bg-[#3f2160] cursor-pointer border-0"
              >
                Back to Course Modules
              </button>
            </div>
          </div>
                ) : lessonActive && lessonSlides.length > 0 ? (
          <VideoWatchContext.Provider value={recordVideoWatched}>
          <LessonBook
            key={`${derivedModuleNumberString}-${openLessonIndex + 1}`}
            slides={lessonSlides}
            courseTitle={courseInfo?.title || "DGG Academy"}
            moduleTitle={moduleInfo?.title || `Module ${derivedModuleNumberString}`}
            moduleNumber={derivedModuleNumberString}
            lessonNumber={openLessonIndex + 1}
            trackLabel={trackLabel(courseInfo)}
            onClose={() => setLessonActive(false)}
            onFinish={async () => {
              setLessonActive(false);
              if (openLessonIndex === readCount) {
                // First time finishing this lesson: move on and open its quiz.
                await handleNextLesson();
                setViewLessonIndex(null);
                setViewQuizIndex(null);
                setActiveTab("assessment");
                toast.success(`Lesson ${openLessonIndex + 1} complete! Quiz ${openLessonIndex + 1} is unlocked.`);
              } else {
                setViewLessonIndex(null);
                toast.success("Review finished.");
              }
            }}
                    />
          </VideoWatchContext.Provider>
        ) : quizResult ? (
          <QuizResults
            result={quizResult}
            title={`Module ${derivedModuleNumberString} · Quiz ${activeQuizIndex + 1}`}
            onRetry={() => {
              setQuizResult(null);
              void launchInteractiveSliderQuiz();
            }}
            onContinue={() => {
              const done = quizResult.finishedModule;
              setQuizResult(null);
              setViewQuizIndex(null);
              if (done) router.push(`/dashboard/learning/${courseId}`);
              else setActiveTab(quizResult.passed ? "lesson" : "assessment");
            }}
          />
        ) : quizActive && activeQuestionNode ? (
          /* --- ASSESSMENT MATRIX SLIDER --- */
          <div className="w-full max-w-3xl mx-auto bg-white rounded-[1.5rem] sm:rounded-[2rem] border border-slate-200 overflow-hidden shadow-xl text-left animate-fadeIn">
            <div className="bg-[#512d7c] p-4 sm:p-6 text-white flex items-start justify-between gap-4">
              <div className="space-y-1 text-left min-w-0 flex-1">
                <p className="text-[10px] font-black text-purple-200 tracking-wider uppercase truncate font-mono">
                  {courseInfo?.title || "Basic Computer and Internet Skills for Absolute Beginners"}
                </p>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-0.5">
                  <h2 className="text-sm sm:text-base font-black text-white tracking-wide uppercase flex items-center gap-1">
                    <Layers size={13} className="text-[#f2b42c]" /> Module {derivedModuleNumberString} Checkpoint {activeQuizIndex + 1}
                  </h2>
                  <span className="text-[10px] bg-[#f2b42c] text-[#1b102b] px-2 py-0.5 rounded font-black font-mono">
                    Q {activeSlideIndex + 1} / {quizQuestions.length}
                  </span>
                </div>
              </div>
              
              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right">
                  <span className="text-[10px] font-black text-purple-200 block uppercase max-w-[120px] truncate">{moduleInfo?.title}</span>
                  <span className="text-xs font-mono font-black text-[#f2b42c] flex items-center gap-1 mt-0.5 bg-white/10 px-2 py-0.5 rounded border border-white/5">
                    <Timer size={12} /> {formatTimerString(timeLeft)}
                  </span>
                </div>
                <button 
                  type="button"
                  onClick={() => {
                    if (confirm("Leave this quiz? Your answers won't be submitted.")) setQuizActive(false);
                  }}
                  className="p-2 hover:bg-white/10 rounded-xl text-purple-200 hover:text-white transition bg-transparent border-0 cursor-pointer flex-shrink-0"
                  title="Leave quiz"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="w-full bg-slate-100 h-1.5">
              <div className="bg-[#f2b42c] h-full transition-all duration-300" style={{ width: `${((activeSlideIndex + 1) / quizQuestions.length) * 100}%` }} />
            </div>

            <div className="p-4 sm:p-8 min-h-[280px] flex flex-col justify-between">
              <div className="space-y-6">
                <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug">{activeQuestionNode.question_text}</h3>

                {activeQuestionNode.question_type === "objective" && activeQuestionNode.options_array && (
                  <div className="grid grid-cols-1 gap-2.5">
                    {optionOrder(activeQuestionNode.id, activeQuestionNode.options_array.length).map((idx) => {
                      const option = (activeQuestionNode.options_array ?? [])[idx];
                      const isSelected = studentAnswers[activeQuestionNode.id] === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSelectObjectiveOption(activeQuestionNode.id, idx)}
                          className={`w-full text-left p-4 rounded-xl border text-xs sm:text-sm font-bold transition-all flex items-center justify-between cursor-pointer ${
                            isSelected ? "border-[#512d7c] bg-purple-50/70 text-[#512d7c] ring-1 ring-[#512d7c]" : "border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700"
                          }`}
                        >
                          <span>{option}</span>
                          <div className={`h-4 w-4 rounded-full border flex items-center justify-center flex-shrink-0 ${isSelected ? "border-[#512d7c] bg-[#512d7c]" : "border-slate-300 bg-white"}`}>
                            {isSelected && <div className="h-1 w-1 rounded-full bg-white" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {activeQuestionNode.question_type === "theory" && (
                  <textarea
                    rows={5}
                    value={studentAnswers[activeQuestionNode.id] || ""}
                    onChange={(e) => handleTypeTheoryResponse(activeQuestionNode.id, e.target.value)}
                    placeholder="Provide your summary brief context learnings here manually to submit..."
                    className="w-full p-4 bg-slate-50 border border-slate-200 text-xs sm:text-sm font-medium rounded-xl focus:outline-none focus:bg-white focus:border-[#512d7c] transition-all resize-none shadow-3xs"
                  />
                )}
              </div>

              <div className="flex items-center justify-between pt-4 sm:pt-6 border-t border-slate-100 mt-8">
                <button
                  type="button"
                  disabled={activeSlideIndex === 0}
                  onClick={() => setActiveSlideIndex(prev => prev - 1)}
                  className="px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-black uppercase text-slate-500 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  Back
                </button>

                {activeSlideIndex + 1 < quizQuestions.length ? (
                  <button
                    type="button"
                    disabled={!activeAnswerIsProvided}
                    onClick={() => setActiveSlideIndex(prev => prev + 1)}
                    className="px-4 py-2.5 bg-[#512d7c] hover:bg-[#3d215d] text-white text-xs font-black uppercase tracking-wider rounded-xl disabled:opacity-50 cursor-pointer border-0"
                  >
                    Next Card
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!activeAnswerIsProvided || submittingQuiz}
                    onClick={processQuizCalculations}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider rounded-xl disabled:opacity-50 cursor-pointer border-0 shadow-xs"
                  >
                    {submittingQuiz ? "Submitting…" : "Submit quiz"}
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* --- STANDARD COURSE PORTAL SYLLABUS LAYOUT --- */
          <>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div className="text-left">
                <span className="text-[10px] bg-purple-100 text-[#512d7c] px-3 py-1 rounded font-black tracking-wider uppercase font-mono">
                  Module {derivedModuleNumberString} Panel Layout
                </span>
                <h1 className="text-xl sm:text-2xl font-black text-[#512d7c] tracking-tight uppercase mt-1">
                  {moduleInfo ? moduleInfo.title : "Module"}
                </h1>
                <p className="text-xs text-slate-400 font-medium mt-0.5">
                  Interact sequentially with learning assets, verify progress checkpoints, and unlock upcoming tracks.
                </p>
              </div>
              <button
                type="button"
                onClick={() => router.push(`/dashboard/learning/${courseId}`)}
                className="px-4 py-2 text-xs sm:text-sm font-bold rounded-xl border border-slate-200 text-slate-600 bg-white hover:bg-slate-50 cursor-pointer transition shadow-3xs w-fit"
              >
                Back to course
              </button>
            </div>

            <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-6 space-y-4 shadow-3xs">
                <div className="flex border-b border-slate-200/60 mb-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab("lesson")}
                    className={`px-4 py-2.5 text-xs sm:text-sm font-black bg-transparent cursor-pointer border-0 transition-all border-b-2 ${
                      activeTab === "lesson" ? "border-[#512d7c] text-[#512d7c]" : "border-transparent text-slate-400"
                    }`}
                  >
                    Lesson Syllabus
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("assessment")}
                    className={`px-4 py-2.5 text-xs sm:text-sm font-black bg-transparent cursor-pointer border-0 transition-all border-b-2 ${
                      activeTab === "assessment" ? "border-[#512d7c] text-[#512d7c]" : "border-transparent text-slate-400"
                    }`}
                  >
                    Interactive Checkpoints
                  </button>
                </div>

                {activeTab === "lesson" ? (
                  currentLesson ? (
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-left p-5 bg-slate-50 border border-slate-200/60 rounded-2xl">
                      <div className="min-w-0 space-y-1">
                        <h2 className="text-sm font-black text-slate-900 uppercase tracking-wide">
                          Unit {shownLessonIndex + 1}: {currentLesson.title}
                        </h2>
                        {isLessonOpen(shownLessonIndex) ? (
                          currentLesson.full_description && (
                            <p className="text-xs text-slate-400 font-medium leading-relaxed">{currentLesson.full_description}</p>
                          )
                        ) : (
                          <p className="text-xs text-amber-700 font-bold leading-relaxed flex items-center gap-1">
                            <Lock size={12} /> Pass Quiz {shownLessonIndex} to open this lesson.
                          </p>
                        )}
                      </div>
                      {isLessonOpen(shownLessonIndex) ? (
                        <button
                          type="button"
                          onClick={launchInteractiveLessonSlides}
                          className="shrink-0 px-5 py-3 text-xs font-black uppercase tracking-widest rounded-xl bg-[#512d7c] text-white hover:bg-[#3f2160] w-full sm:w-auto text-center border-0 cursor-pointer shadow-3xs transition-all"
                        >
                          {shownLessonIndex < readCount ? "Read again" : "Open the book"}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => { setViewQuizIndex(null); setActiveTab("assessment"); }}
                          className="shrink-0 px-5 py-3 text-xs font-black uppercase tracking-widest rounded-xl bg-[#f2b42c] text-[#1b102b] hover:bg-[#e0a31c] w-full sm:w-auto text-center border-0 cursor-pointer shadow-3xs transition-all"
                        >
                          Go to Quiz {shownLessonIndex}
                        </button>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 font-medium text-left py-4">No lessons in this module yet.</p>
                  )
                ) : currentAssessment ? (
                  <div className="flex flex-col gap-4 text-left p-5 bg-slate-50 border border-slate-200/60 rounded-2xl">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200/40 pb-4">
                      <div className="min-w-0">
                        <span className="inline-flex items-center gap-1 text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-200 font-black px-2 py-0.5 rounded uppercase font-mono">
                          <ShieldCheck size={10} /> Marked instantly
                        </span>
                        <h2 className="text-sm sm:text-base font-black text-slate-900 mt-1 uppercase tracking-wide">
                          Quiz {shownQuizIndex + 1}: after Lesson {shownQuizIndex + 1}
                        </h2>
                        {!isQuizOpen(shownQuizIndex) && (
                          <p className="text-xs text-amber-700 font-bold mt-1 flex items-center gap-1">
                            <Lock size={12} /> Read Lesson {shownQuizIndex + 1} to unlock this quiz.
                          </p>
                        )}
                      </div>
                      {isQuizOpen(shownQuizIndex) ? (
                        <button
                          type="button"
                          onClick={launchInteractiveSliderQuiz}
                          className="shrink-0 px-5 py-3 text-xs font-black uppercase tracking-widest rounded-xl bg-[#512d7c] text-white hover:bg-[#3f2160] w-full sm:w-auto text-center border-0 cursor-pointer shadow-sm transition"
                        >
                          {shownQuizIndex < passedCount ? "Practise again" : "Start quiz"}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => { setViewLessonIndex(null); setActiveTab("lesson"); }}
                          className="shrink-0 px-5 py-3 text-xs font-black uppercase tracking-widest rounded-xl bg-[#f2b42c] text-[#1b102b] hover:bg-[#e0a31c] w-full sm:w-auto text-center border-0 cursor-pointer shadow-sm transition"
                        >
                          Go to Lesson {shownQuizIndex + 1}
                        </button>
                      )}
                    </div>
                    <div className="bg-white border border-slate-200/60 p-4 rounded-xl">
                      <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5"><BookOpen size={13} /> How it works</h4>
                      <p className="text-xs font-medium text-slate-500 mt-1 leading-relaxed">
                        Answer the multiple-choice questions for this lesson. Score <strong>80% or more</strong> to pass and unlock the next lesson. You can retry as many times as you need.
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 font-medium text-left py-4">No quizzes in this module yet.</p>
                )}

                <div className="flex justify-between items-center gap-3 pt-4 border-t border-slate-100 text-[11px] font-bold text-slate-500">
                  <span>
                    {readCount} of {lessons.length} lessons read · {passedCount} of {assessments.length} quizzes passed
                  </span>
                  <span className="text-slate-400 hidden sm:inline">Read each lesson, then pass its quiz to unlock the next one.</span>
                </div>
              </div>

              {/* Sidebar: Learning Path (Lesson 1 → Quiz 1 → Lesson 2 → Quiz 2 ...) */}
              <div className="space-y-4 text-left">
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-3xs">
                  <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1"><BookOpen size={13} /> Learning Path</h2>
                  <div className="space-y-1.5 max-h-[460px] overflow-auto pr-1">
                    {Array.from({ length: Math.max(lessons.length, assessments.length) }, (_, index) => {
                      const lesson = lessons[index];
                      const assessment = assessments[index];
                      const lessonOpen = isLessonOpen(index);
                      const lessonDone = index < readCount;
                      const lessonCurrent = activeTab === "lesson" && shownLessonIndex === index;
                      const quizOpen = isQuizOpen(index);
                      const quizPassed = index < passedCount;
                      const quizCurrent = activeTab === "assessment" && shownQuizIndex === index;
                      const rowClass = (open: boolean, current: boolean) =>
                        `w-full text-left px-3 py-2.5 rounded-xl border text-xs font-bold transition flex items-center gap-2 ${
                          !open
                            ? "border-slate-100 bg-slate-50 text-slate-400 cursor-not-allowed"
                            : current
                              ? "border-[#512d7c] bg-purple-50 text-[#512d7c] font-black cursor-pointer"
                              : "border-slate-100 bg-slate-50 text-slate-600 hover:border-slate-200 cursor-pointer"
                        }`;
                      return (
                        <div key={`step-${index}`} className="space-y-1.5">
                          {lesson && (
                            <button
                              type="button"
                              disabled={!lessonOpen}
                              title={lessonOpen ? undefined : `Pass Quiz ${index} to open this lesson`}
                              onClick={() => {
                                if (!lessonOpen) return;
                                setActiveTab("lesson");
                                setViewLessonIndex(index === readCount ? null : index);
                              }}
                              className={rowClass(lessonOpen, lessonCurrent)}
                            >
                              {!lessonOpen ? <Lock size={12} className="shrink-0" /> : lessonDone ? <span className="text-emerald-600 shrink-0">✓</span> : <BookOpen size={12} className="shrink-0" />}
                              <span>Lesson {index + 1}. {lesson.title}</span>
                            </button>
                          )}
                          {assessment && (
                            <button
                              type="button"
                              disabled={!quizOpen}
                              title={quizOpen ? undefined : `Read Lesson ${index + 1} to unlock this quiz`}
                              onClick={() => {
                                if (!quizOpen) return;
                                setActiveTab("assessment");
                                setViewQuizIndex(index === passedCount ? null : index);
                              }}
                              className={`${rowClass(quizOpen, quizCurrent)} ml-4 w-[calc(100%-1rem)]`}
                            >
                              {!quizOpen ? <Lock size={12} className="shrink-0" /> : quizPassed ? <span className="text-emerald-600 shrink-0">✓</span> : <HelpCircle size={12} className="shrink-0" />}
                              <span>Quiz {index + 1}{quizPassed ? " · Passed" : ""}</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}