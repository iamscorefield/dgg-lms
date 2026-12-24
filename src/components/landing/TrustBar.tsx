import Link from "next/link";
import { ShieldCheck, BadgeCheck, Layers, Users } from "lucide-react";

interface TrustBarProps {
  ciscoApproved?: boolean;
  awsApproved?: boolean;
}

export default function TrustBar({
  ciscoApproved = false,
  awsApproved = false,
}: TrustBarProps) {
  const partnerStatusLabel =
    ciscoApproved && awsApproved
      ? "Cisco NetAcad & AWS Academy Partner"
      : ciscoApproved
      ? "Cisco NetAcad Partner • AWS In Progress"
      : awsApproved
      ? "AWS Academy Partner • Cisco In Progress"
      : "4 Structured Learning Stages";

  return (
    <section
      aria-label="Trust, Verification and Ecosystem Pillars"
      className="py-10 bg-gray-50 border-y border-gray-200"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div data-swipe="drift" className="dgg-swipe grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 [--swipe-w:72%]">
          {/* 1. CAC Registration */}
          <div className="flex items-start gap-4 bg-white p-5 rounded-2xl shadow">
            <div className="w-10 h-10 rounded-xl bg-[#512d7c]/10 text-[#512d7c] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#512d7c]">
                CAC Registered Entity
              </h3>
              <p className="text-xs text-gray-800 mt-1 leading-relaxed">
                D-Global Growthfield Ltd. duly incorporated in Nigeria.
              </p>
            </div>
          </div>

          {/* 2. Live Public Credential Verification */}
          <Link
            href="/resources/certificate-verification"
            className="group flex items-start gap-4 bg-white p-5 rounded-2xl shadow hover:ring-2 hover:ring-[#512d7c]/30 transition"
          >
            <div className="w-10 h-10 rounded-xl bg-[#f2b42c]/20 text-[#512d7c] flex items-center justify-center shrink-0">
              <BadgeCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#512d7c] group-hover:underline">
                Check a certificate ↗
              </h3>
              <p className="text-xs text-gray-800 mt-1 leading-relaxed">
                Instant certificate lookup for employers.
              </p>
            </div>
          </Link>

          {/* 3. Structured Curriculum & Vendor Pathway */}
          <div className="flex items-start gap-4 bg-white p-5 rounded-2xl shadow">
            <div className="w-10 h-10 rounded-xl bg-[#512d7c]/10 text-[#512d7c] flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#512d7c]">
                {partnerStatusLabel}
              </h3>
              <p className="text-xs text-gray-800 mt-1 leading-relaxed">
                {ciscoApproved || awsApproved
                  ? "Structured tracks, labs & badge pathways in rollout."
                  : "Free, Prep, Business & Advanced tracks with module quizzes."}
              </p>
            </div>
          </div>

          {/* 4. DGG NexusHub & 4-Month Residency */}
          <div className="flex items-start gap-4 bg-white p-5 rounded-2xl shadow">
            <div className="w-10 h-10 rounded-xl bg-[#f2b42c]/20 text-[#512d7c] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#512d7c]">
                NexusHub &amp; Residency
              </h3>
              <p className="text-xs text-gray-800 mt-1 leading-relaxed">
                4-month practical sprints &amp; vetted talent matching.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}