"use client";

import React, { useState } from 'react';
import { BookOpen, CheckCircle, LayoutGrid, Award, ArrowRight } from 'lucide-react';

interface Lesson {
  id: string;
  title: string;
  assessment: string;
}

interface Module {
  id: number;
  title: string;
  description: string;
  lessons: Lesson[];
}

export default function SyllabusMatrix() {
  const [activeModule, setActiveModule] = useState<number>(1);

  // Real syllabus: Full Stack Software Engineering (7 modules, 3 tiers).
  const steps = (quizLabel: string): Lesson[] => [
    { id: "L1", title: "Watch the video lesson", assessment: "Learn at your own pace and replay any time" },
    { id: "L2", title: "Read the PDF notes", assessment: "Downloadable notes to keep and revise" },
    { id: "L3", title: "Take the module quiz", assessment: quizLabel },
  ];
  const modules: Module[] = [
    { id: 1, title: "Basic Tier: Frontend Foundations, Modern JavaScript & TypeScript Essentials", description: "Semantic web structure, responsive CSS layouts, modern ES6+ JavaScript and TypeScript fundamentals.", lessons: steps("Score 80%+ to unlock Module 02") },
    { id: 2, title: "Basic Tier: Component-Driven UI Engineering with React & Next.js", description: "Reusable UI components, client state, routing and dynamic frontend views.", lessons: steps("Score 80%+ to unlock Module 03 (Standard tier)") },
    { id: 3, title: "Standard Tier: Backend Engineering with Node.js & REST API Architecture", description: "Server environments, clean REST endpoints, middleware and secure request validation.", lessons: steps("Score 80%+ to unlock Module 04") },
    { id: 4, title: "Standard Tier: Relational Databases, Data Modeling & Authentication", description: "Normalized SQL schemas, CRUD operations, user sessions and protected routes.", lessons: steps("Score 80%+ to unlock Module 05 (Advance tier)") },
    { id: 5, title: "Advance Tier: Cross-Platform Mobile App Development & Shared APIs", description: "Mobile screens, navigation, device storage and live data synced with your backend.", lessons: steps("Score 80%+ to unlock Module 06") },
    { id: 6, title: "Advance Tier: Payment Gateways, Webhooks & Third-Party Integrations", description: "End-to-end checkout flows, webhook verification and external cloud services.", lessons: steps("Score 80%+ to unlock Module 07") },
    { id: 7, title: "Advance Tier: Cloud Deployment, Performance Optimization & Full-Stack Capstone", description: "Environment config, build speed, live web and mobile deployment, and a complete capstone project.", lessons: steps("Pass to complete the course and qualify for the Advanced certificate") },
  ];

  return (
    <section className="py-20 bg-white text-gray-900 border-t border-gray-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-sm font-semibold tracking-wider text-[#6A1B9A] uppercase bg-purple-50 px-4 py-1.5 rounded-full">
            Syllabus Architecture
          </span>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-[#1A0033] mt-4 mb-4">
            See Inside a Real Course
          </h2>
          <p className="text-lg text-gray-600">
            This is the actual syllabus for Full Stack Software Engineering, one of our 20 career tracks. Modules unlock in order: pass each module quiz with 80% or more to move on.
          </p>
        </div>

        {/* Micro-Metric Flex Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-gradient-to-r from-[#1A0033] to-[#3B0066] text-white p-8 rounded-2xl shadow-xl mb-12">
          <div className="flex items-center space-x-4 border-b md:border-b-0 md:border-r border-purple-500/30 pb-4 md:pb-0 md:pr-4">
            <div className="p-3 bg-purple-600/30 rounded-xl text-[#FFD700]">
              <LayoutGrid size={28} />
            </div>
            <div>
              <p className="text-2xl font-bold">7 Modules</p>
              <p className="text-sm text-purple-200">Per Career Track</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4 border-b md:border-b-0 md:border-r border-purple-500/30 pb-4 md:pb-0 md:pr-4">
            <div className="p-3 bg-purple-600/30 rounded-xl text-[#FFD700]">
              <BookOpen size={28} />
            </div>
            <div>
              <p className="text-2xl font-bold">Video + PDF Notes</p>
              <p className="text-sm text-purple-200">Inside Each Module</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="p-3 bg-purple-600/30 rounded-xl text-[#FFD700]">
              <Award size={28} />
            </div>
            <div>
              <p className="text-2xl font-bold">80% Pass Mark</p>
              <p className="text-sm text-purple-200">Quiz Retakes Allowed</p>
            </div>
          </div>
        </div>

        {/* Core Matrix Dynamic Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Navigation Tabs: Modules */}
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400 pl-2">Select Course Module</p>
            {modules.map((mod) => (
              <button
                key={mod.id}
                onClick={() => setActiveModule(mod.id)}
                className={`w-full text-left p-5 rounded-xl transition-all duration-300 flex items-start space-x-4 border ${
                  activeModule === mod.id
                    ? 'bg-purple-50 border-[#6A1B9A] shadow-md ring-1 ring-[#6A1B9A]'
                    : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                }`}
              >
                <div className={`mt-0.5 font-bold text-sm px-2.5 py-1 rounded-md ${
                  activeModule === mod.id ? 'bg-[#6A1B9A] text-white' : 'bg-gray-200 text-gray-600'
                }`}>
                  0{mod.id}
                </div>
                <div className="flex-1">
                  <h4 className={`font-semibold text-base ${activeModule === mod.id ? 'text-[#1A0033]' : 'text-gray-700'}`}>
                    {mod.title}
                  </h4>
                  {activeModule === mod.id && (
                    <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                      {mod.description}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Right Area: Dynamic 4-Step Lesson Pipeline */}
          <div className="lg:col-span-7 bg-gray-50 border border-gray-200 rounded-2xl p-6 md:p-8">
            <div className="flex items-center justify-between border-b border-gray-200 pb-4 mb-6">
              <h3 className="font-bold text-lg text-[#1A0033] flex items-center gap-2">
                <BookOpen size={20} className="text-[#6A1B9A]" />
                Module 0{activeModule}: What You Do
              </h3>
              <span className="text-xs bg-[#FFD700]/20 text-yellow-800 font-bold px-2.5 py-1 rounded-md border border-[#FFD700]/40">
                Sequential Unlock
              </span>
            </div>

            <div className="relative border-l-2 border-purple-200 ml-4 pl-6 md:pl-8 space-y-8">
              {modules[activeModule - 1].lessons.map((lesson, idx) => (
                <div key={lesson.id} className="relative group">
                  
                  {/* Step Timeline Indicator Node */}
                  <span className={`absolute -left-[35px] md:-left-[43px] top-0 flex items-center justify-center w-6 h-6 rounded-full border-2 bg-white ${
                    idx === 0 
                      ? 'border-emerald-500 text-emerald-500' 
                      : 'border-purple-300 text-purple-400 group-hover:border-[#6A1B9A]'
                  }`}>
                    {idx === 0 ? <CheckCircle size={14} /> : <div className="w-1.5 h-1.5 bg-purple-400 rounded-full" />}
                  </span>

                  {/* Lesson Content Card */}
                  <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-xs font-bold text-[#6A1B9A] uppercase tracking-wider block mb-1">
                          Step 0{idx + 1}
                        </span>
                        <h5 className="font-semibold text-gray-900 text-base mb-3">
                          {lesson.title}
                        </h5>
                      </div>
                    </div>

                    {/* Target Assessment Box */}
                    <div className="mt-2 bg-gray-50 border border-dashed border-gray-300 rounded-lg p-3.5 flex items-start gap-3">
                      <div className="mt-0.5 text-amber-500">
                        <ArrowRight size={15} />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">{idx === 2 ? "To pass:" : "Details:"}</p>
                        <p className="text-sm font-medium text-gray-700 mt-0.5">{lesson.assessment}</p>
                        
                      </div>
                    </div>

                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}