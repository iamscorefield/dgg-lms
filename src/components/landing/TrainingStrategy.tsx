"use client";

import React from "react";

const strategyUtilities = [
  {
    icon: "🎯",
    title: "Quiz-Gated Modules",
    subtitle: "Accountability Loop",
    description: "Each module ends with a quiz. Score 80% or more to pass and unlock the next module, and retake it as many times as you need.",
  },
  {
    icon: "💬",
    title: "Progress You Can See",
    subtitle: "Skill Refinement",
    description: "Your dashboard tracks every module you finish and every quiz you pass, so you always know where you are in a course and what comes next.",
  },
  {
    icon: "👥",
    title: "Direct Instructor Accessibility",
    subtitle: "Real-Time Mentorship",
    description: "Your tutor and the admin team are reachable on the platform. Live classes, peer study sessions and the student community mean you are never learning alone.",
  },
  {
    icon: "📊",
    title: "Practical, Career-Focused Content",
    subtitle: "Portfolio Acceleration",
    description: "Courses are built around real tasks and tools, and the Prep package includes portfolio building, so you finish with work you can show to employers and clients.",
  }
];

export default function TrainingStrategy() {
  return (
    /* 🔥 FIXED: Transformed from a redundant curriculum list into a clean, modern System Features & QA Grid */
    <section className="pt-0 pb-24 bg-slate-50 relative overflow-hidden mt-0 border-t-0" id="training-strategy">
      {/* Background Accent Gradient Ring */}
      <div className="absolute top-1/4 right-0 w-[400px] h-[400px] bg-[#512d7c]/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Compressed Section Title Block */}
        <div className="text-center max-w-3xl mx-auto mb-16 pt-8">
          <span className="inline-block px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase bg-[#512d7c]/5 text-[#512d7c] border border-[#512d7c]/10 mb-4">
            How we keep quality high
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#512d7c] tracking-tight leading-none mb-4">
            How we train
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            We don’t just hand you video materials and leave you isolated. DGG Academy checks your progress at every step and gives you people to learn with.
          </p>
        </div>

        {/* 🚀 2x2 ULTRA-MODERN UTILITIES BENTO GRID MAP */}
        <div data-swipe="spotlight" className="dgg-swipe grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {strategyUtilities.map((utility, idx) => (
            <div 
              key={idx} 
              className="bg-white border border-slate-200/80 p-8 rounded-[2rem] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col sm:flex-row gap-6 text-left group items-start"
            >
              {/* Icon Capsule Element */}
              <div className="w-12 h-12 rounded-xl bg-[#512d7c]/5 text-[#512d7c] flex items-center justify-center text-xl flex-shrink-0 group-hover:bg-[#512d7c] group-hover:text-white transition-all duration-300">
                {utility.icon}
              </div>

              {/* Text Layout Core */}
              <div className="space-y-2">
                <span className="text-[10px] font-black tracking-wider uppercase text-amber-600 block">
                  {utility.subtitle}
                </span>
                <h3 className="text-lg font-black text-[#512d7c] tracking-tight">
                  {utility.title}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-slate-500 font-medium">
                  {utility.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Optional Section Divider Hook for Smooth Content Transitions */}
        <div className="mt-20 w-16 h-1 bg-[#f2b42c] mx-auto rounded-full opacity-40" />

      </div>
    </section>
  );
}