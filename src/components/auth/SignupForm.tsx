"use client";
// Two-step sign-up: 1) who you are + account details (or Google),
// 2) a few details for your role, then agree and create the account.
// The data sent is the same as before; the database's handle_new_user()
// trigger creates the profile (status 'under_review') and, for tutors,
// the tutor application.
import { useRef, useState } from "react";
import { createBrowser } from "@/lib/supabase-client";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowLeft, ArrowRight, ChevronDown, GraduationCap, Presentation, Users } from "lucide-react";
import type { RoleChoice } from "@/app/(auth)/signup/page";
import { HEARD_FROM } from "@/lib/onboarding-config";
import { track } from "@/lib/analytics";
import PolicyAgreement from "@/components/auth/PolicyAgreement";
import { acceptedVersions } from "@/lib/policies";
import { validPhone } from "@/lib/assessment";
import {
  inputCls,
  labelCls,
  primaryBtn,
  secondaryBtn,
  GoogleButton,
  OrDivider,
  PasswordInput,
  PasswordStrength,
  FormAlert,
  Spinner,
} from "@/components/auth/AuthUI";

interface SignupFormProps {
  role: RoleChoice;
  onRoleChange: (role: RoleChoice) => void;
  /** Policy agreement, shared with the Google button. */
  agreed: boolean;
  onAgreedChange: (agreed: boolean) => void;
  onGoogle: () => void;
}

const ROLES: { value: RoleChoice; title: string; hint: string; Icon: typeof GraduationCap }[] = [
  { value: "student", title: "Student", hint: "Learn new skills", Icon: GraduationCap },
  { value: "tutor", title: "Tutor", hint: "Teach with us", Icon: Presentation },
  { value: "parent", title: "Parent", hint: "For my child (7–17)", Icon: Users },
];

export default function SignupForm({ role, onRoleChange, agreed, onAgreedChange, onGoogle }: SignupFormProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const stepOneRef = useRef<HTMLDivElement>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");

  // Student details
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [institutionName, setInstitutionName] = useState("");
  const [discipline, setDiscipline] = useState("");
  const [educationLevel, setEducationLevel] = useState("");

  // Tutor details
  const [tutorPhone, setTutorPhone] = useState("");
  const [experience, setExperience] = useState("");
  const [qualifications, setQualifications] = useState("");
  const [motivation, setMotivation] = useState("");

  // Parent (Teen Programme)
  const [parentPhone, setParentPhone] = useState("");

  const [heardFrom, setHeardFrom] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const isTutor = role === "tutor";
  const isParent = role === "parent";
  const roleName = ROLES.find((r) => r.value === role)!.title;

  const goToStepTwo = () => {
    const fields = stepOneRef.current?.querySelectorAll<HTMLInputElement>("input[required]") ?? [];
    for (const f of Array.from(fields)) {
      if (!f.checkValidity()) {
        f.reportValidity();
        return;
      }
    }
    setError("");
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      goToStepTwo();
      return;
    }
    if (!agreed) {
      setError(
        `Please tick the box to agree to the ${isParent ? "Terms, Privacy Policy and Safeguarding Policy" : "Terms of Use and Privacy Policy"}.`
      );
      return;
    }
    if (isParent && !/^\+?[0-9 ()-]{7,20}$/.test(parentPhone.trim())) {
      setError("Please enter a valid phone number.");
      return;
    }
    if (isTutor && !validPhone(tutorPhone)) {
      setError("Please enter a valid phone or WhatsApp number.");
      return;
    }
    setLoading(true);
    setError("");
    const supabase = createBrowser();

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          role: isTutor ? "pending_tutor" : isParent ? "parent" : "student",
          heard_from: heardFrom,
          // Saved to policy_acceptances by a database trigger.
          accepted_policies: acceptedVersions(isParent ? ["terms", "privacy", "safeguarding"] : ["terms", "privacy"]),
          ...(isTutor
            ? { whatsapp_number: tutorPhone.trim(), experience, qualifications, motivation }
            : isParent
            ? { parent_phone: parentPhone.trim(), whatsapp_number: parentPhone.trim() }
            : {
                whatsapp_number: whatsappNumber,
                institution_name: institutionName,
                discipline: discipline,
                education_level: educationLevel,
              }),
        },
        emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard`,
      },
    });

    if (authError || !authData.user) {
      setError(
        authError && /already registered|already exists/i.test(authError.message)
          ? "An account with this email already exists. Try logging in instead."
          : authError?.message || "Sign-up failed. Please try again."
      );
      setLoading(false);
      return;
    }

    track("sign_up", { method: "email", account_type: isTutor ? "tutor" : isParent ? "parent" : "student" });
    toast.success(
      isTutor ? "Tutor application sent! Check your email to confirm your account." : "Almost done! Check your email to confirm your account."
    );
    router.push("/login");
    setLoading(false);
  };

  return (
    <form onSubmit={handleSignup}>
      {/* Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
          <span>Step {step} of 2</span>
          <span>{step === 1 ? "Your account" : `A few details · ${roleName}`}</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#512d7c] to-[#f2b42c] transition-all duration-500"
            style={{ width: step === 1 ? "50%" : "100%" }}
          />
        </div>
      </div>

      {error && (
        <div className="mb-4">
          <FormAlert kind="error">{error}</FormAlert>
        </div>
      )}

      {step === 1 ? (
        <div key="s1" ref={stepOneRef} className="dgg-auth-in space-y-5">
          {/* Who are you? */}
          <fieldset>
            <legend className={labelCls}>I&apos;m signing up as</legend>
            <div role="radiogroup" className="grid grid-cols-3 gap-2">
              {ROLES.map(({ value, title, hint, Icon }) => {
                const on = role === value;
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => onRoleChange(value)}
                    className={`flex flex-col items-center gap-1 rounded-2xl border-2 px-2 py-3 text-center transition cursor-pointer ${
                      on ? "border-[#512d7c] bg-[#512d7c]/5 shadow-sm" : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <Icon className={`h-6 w-6 ${on ? "text-[#512d7c]" : "text-slate-400"}`} />
                    <span className={`text-sm font-bold ${on ? "text-[#512d7c]" : "text-slate-700"}`}>{title}</span>
                    <span className="text-[11px] leading-tight text-slate-500">{hint}</span>
                  </button>
                );
              })}
            </div>
            {isParent && (
              <p className="mt-3 rounded-xl bg-[#f2b42c]/10 px-3 py-2 text-xs text-slate-700">
                For the Teen Programme (ages 7–17). You create the account, then add each child with their own PIN.
                Learners aged 18+ sign up as a Student.
              </p>
            )}
          </fieldset>

          {!isParent && (
            <>
              <div className="space-y-3">
                <PolicyAgreement id="agree-oauth" checked={agreed} onChange={onAgreedChange} />
                <GoogleButton label={`Continue with Google as ${roleName}`} onClick={onGoogle} />
              </div>
              <OrDivider />
            </>
          )}

          <div>
            <label htmlFor="su-name" className={labelCls}>Full name</label>
            <input
              id="su-name"
              type="text"
              autoComplete="name"
              placeholder="As it should appear on your certificate"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              minLength={2}
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="su-email" className={labelCls}>Email</label>
            <input
              id="su-email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="su-password" className={labelCls}>Password</label>
            <PasswordInput
              id="su-password"
              autoComplete="new-password"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
            <PasswordStrength value={password} />
          </div>

          <button type="submit" className={primaryBtn}>
            Continue with email <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      ) : (
        <div key="s2" className="dgg-auth-in space-y-5">
          {role === "student" && (
            <>
              <p className="rounded-xl bg-[#f8f5fc] px-4 py-3 text-sm text-slate-600">
                We use these to suggest the right courses for you and match you with a suitable tutor.
              </p>
              <div>
                <label htmlFor="su-wa" className={labelCls}>WhatsApp number</label>
                <input
                  id="su-wa"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="e.g. +2348012345678"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  required
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="su-school" className={labelCls}>School or university</label>
                <input
                  id="su-school"
                  type="text"
                  autoComplete="organization"
                  placeholder="e.g. University of Lagos"
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                  required
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="su-disc" className={labelCls}>Course of study</label>
                <input
                  id="su-disc"
                  type="text"
                  placeholder="e.g. Computer Science, Economics"
                  value={discipline}
                  onChange={(e) => setDiscipline(e.target.value)}
                  required
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="su-level" className={labelCls}>Level of education</label>
                <div className="relative">
                  <select
                  id="su-level"
                  value={educationLevel}
                  onChange={(e) => setEducationLevel(e.target.value)}
                  required
                  className={`${inputCls} appearance-none pr-10 ${educationLevel ? "" : "text-slate-400"}`}
                >
                  <option value="" disabled hidden>
                    Choose one
                  </option>
                  <option value="undergraduate">Undergraduate (still in school)</option>
                  <option value="postgraduate">Postgraduate student</option>
                  <option value="high_school">High school graduate</option>
                  <option value="university_graduate">University graduate (B.Sc / HND / OND)</option>
                  <option value="professional">Working professional / self-taught</option>
                </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
            </>
          )}

          {isParent && (
            <div>
              <label htmlFor="su-phone" className={labelCls}>Phone number</label>
              <input
                id="su-phone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                placeholder="e.g. +2348012345678"
                value={parentPhone}
                onChange={(e) => setParentPhone(e.target.value)}
                required
                className={inputCls}
              />
              <p className="mt-1.5 text-xs text-slate-500">We use this to reach you about your child&apos;s learning and safety.</p>
            </div>
          )}

          {isTutor && (
            <>
              <div>
                <label htmlFor="su-tphone" className={labelCls}>Phone or WhatsApp number</label>
                <input
                  id="su-tphone"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="e.g. +2348012345678"
                  value={tutorPhone}
                  onChange={(e) => setTutorPhone(e.target.value)}
                  required
                  className={inputCls}
                />
                <p className="mt-1.5 text-xs text-slate-500">We call this number to set up your meeting. It isn&apos;t shown on your public profile.</p>
              </div>
              <div>
                <label htmlFor="su-exp" className={labelCls}>Teaching experience</label>
                <textarea
                  id="su-exp"
                  placeholder="Where and what have you taught, and for how long?"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  required
                  rows={3}
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="su-qual" className={labelCls}>Qualifications</label>
                <textarea
                  id="su-qual"
                  placeholder="Degrees, certificates or other proof of your skills"
                  value={qualifications}
                  onChange={(e) => setQualifications(e.target.value)}
                  required
                  rows={3}
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="su-why" className={labelCls}>Why do you want to teach at DGG Academy?</label>
                <textarea
                  id="su-why"
                  placeholder="Tell us what drives you"
                  value={motivation}
                  onChange={(e) => setMotivation(e.target.value)}
                  required
                  rows={3}
                  className={inputCls}
                />
              </div>
            </>
          )}

          <div>
            <label htmlFor="su-heard" className={labelCls}>
              How did you hear about us? <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <div className="relative">
              <select
              id="su-heard"
              value={heardFrom}
              onChange={(e) => setHeardFrom(e.target.value)}
              className={`${inputCls} appearance-none pr-10 ${heardFrom ? "" : "text-slate-400"}`}
            >
              <option value="">Choose one</option>
              {HEARD_FROM.map((h) => (
                <option key={h}>{h}</option>
              ))}
            </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-4">
            <PolicyAgreement
              id="agree-email"
              checked={agreed}
              onChange={onAgreedChange}
              policies={isParent ? ["terms", "privacy", "safeguarding"] : ["terms", "privacy"]}
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                setError("");
                setStep(1);
              }}
              className={`${secondaryBtn} px-4`}
              aria-label="Back to step 1"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button type="submit" disabled={loading} className={`${primaryBtn} flex-1`}>
              {loading ? <><Spinner /> Creating your account…</> : isTutor ? "Send my tutor application" : "Create my account"}
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
