"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

const INQUIRY_TYPES = [
  "Courses & DGG Academy",
  "4-month internship",
  "Staff training for companies",
  "Software projects for businesses",
  "CAC & business registration",
  "Media, radio & partnerships",
  "Hiring our graduates",
  "Something else",
];

const LOCATIONS = [
  {
    city: "Lagos",
    state: "Lagos State, Nigeria",
    focus: "Head office, company clients and media partnerships",
    contact: "admin@dglobalgrowthfield.com",
  },
  {
    city: "Abeokuta",
    state: "Ogun State, Nigeria",
    focus: "Training centre, youth programmes and radio",
    contact: "support@dglobalgrowthfield.com",
  },
];

export default function ContactPageClient() {
  

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [inquiryType, setInquiryType] = useState(INQUIRY_TYPES[0]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<null | "success" | "error">(null);
  const [errorText, setErrorText] = useState("Please fill in your name, email and message.");
  const [website, setWebsite] = useState(""); // honeypot: hidden from people

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus(null);

    if (!fullName || !email || !message) {
      setErrorText("Please fill in your name, email and message.");
      setStatus("error");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: fullName, email, phone, topic: inquiryType, subject, message, website }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorText(data.error ?? "We couldn't send your message. Please try again or email us.");
        setStatus("error");
      } else {
        setStatus("success");
        setFullName("");
        setEmail("");
        setPhone("");
        setSubject("");
        setMessage("");
      }
    } catch {
      setErrorText("We couldn't send your message. Please check your internet and try again.");
      setStatus("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAFAF9] text-slate-900 font-sans antialiased">
      {/* Top Banner */}
      <section className="bg-gradient-to-r from-[#1A0B2E] via-[#3B0764] to-[#512D7C] text-white border-b-4 border-[#F2B42C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F2B42C]/20 border border-[#F2B42C]/40 text-[#F2B42C] text-xs font-semibold uppercase tracking-wider mb-4">
              Contact us • Lagos & Abeokuta
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
              Get in touch with DGG Academy
            </h1>
            <p className="mt-4 text-slate-300 text-sm sm:text-lg leading-relaxed">
              Questions about courses, the 4-month internship, staff training, software projects or hiring our graduates? Send us a message and we&apos;ll get back to you.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Left Column: Quick Channels & Direct Regional Nodes (5 Cols) */}
          <div className="lg:col-span-5 space-y-8">
            
            {/* Direct Channel Cards */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
              <h2 className="text-lg font-bold text-[#3B0764] flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F2B42C]"></span>
                Email and phone
              </h2>

              <div className="space-y-4 text-sm">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Partnerships & companies</p>
                  <a href="mailto:admin@dglobalgrowthfield.com" className="text-sm sm:text-base font-bold text-[#512D7C] hover:underline block mt-0.5">
                    admin@dglobalgrowthfield.com
                  </a>
                  <p className="text-xs text-slate-500 mt-1">Company training, software projects and partnerships.</p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Students & course support</p>
                  <a href="mailto:support@dglobalgrowthfield.com" className="text-sm sm:text-base font-bold text-[#512D7C] hover:underline block mt-0.5">
                    support@dglobalgrowthfield.com
                  </a>
                  <p className="text-xs text-slate-500 mt-1">Courses, internships, certificates and help signing in.</p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Phone & WhatsApp</p>
                  <p className="text-sm sm:text-base font-bold text-slate-800 mt-0.5">+234 (0912) 492 3196</p>
                  <p className="text-xs text-slate-500 mt-1">Monday – Saturday: 9:00 AM – 6:00 PM (WAT)</p>
                </div>
              </div>
            </div>

            {/* Regional Hubs Box */}
            <div className="bg-[#1A0B2E] text-white p-6 sm:p-8 rounded-2xl border border-[#3B0764] shadow-sm">
              <h3 className="text-base font-bold text-[#F2B42C] mb-4 uppercase tracking-wider text-xs">
                Our offices
              </h3>
              <div className="space-y-4">
                {LOCATIONS.map((loc, idx) => (
                  <div key={idx} className="border-l-2 border-[#F2B42C] pl-4 py-1">
                    <p className="font-bold text-sm text-white">{loc.city}</p>
                    <p className="text-xs text-slate-400">{loc.state}</p>
                    <p className="text-xs text-slate-300 mt-1 leading-normal">{loc.focus}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t border-slate-800 flex flex-wrap gap-4 text-xs">
                <Link href="https://learning.dglobalgrowthfield.com" className="text-[#F2B42C] hover:underline">
                  LMS Portal ↗
                </Link>
                <span className="text-slate-600">•</span>
                <Link href="https://live.dglobalgrowthfield.com" className="text-[#F2B42C] hover:underline">
                  Live Media Portal ↗
                </Link>
                <span className="text-slate-600">•</span>
                <Link href="https://seo.dglobalgrowthfield.com" className="text-[#F2B42C] hover:underline">
                  SEO Suite ↗
                </Link>
              </div>
            </div>

          </div>

          {/* Right Column: Interactive Intake Terminal Form (7 Cols) */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-10">
              <div className="mb-8">
                <span className="text-xs font-bold text-[#F2B42C] uppercase tracking-wider">Direct Intake Form</span>
                <h2 className="text-2xl font-bold text-[#3B0764] mt-1">Send us a message</h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Fill in the form and our team will reply by email or WhatsApp.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5 text-sm">
                
                {/* Full Name & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5 text-xs uppercase tracking-wide">
                      Full name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Ada Okafor"
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#512D7C] focus:border-transparent transition-all placeholder:text-slate-400 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5 text-xs uppercase tracking-wide">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. name@company.com"
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#512D7C] focus:border-transparent transition-all placeholder:text-slate-400 text-sm"
                    />
                  </div>
                </div>

                {/* Phone Number & Inquiry Pillar */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5 text-xs uppercase tracking-wide">
                      WhatsApp / phone number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+234 ..."
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#512D7C] focus:border-transparent transition-all placeholder:text-slate-400 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5 text-xs uppercase tracking-wide">
                      What is it about? <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={inquiryType}
                      onChange={(e) => setInquiryType(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#512D7C] focus:border-transparent transition-all text-sm"
                    >
                      {INQUIRY_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Hidden from people; bots fill it in */}
                <input
                  type="text"
                  name="website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />

                {/* Subject Line */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5 text-xs uppercase tracking-wide">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Question about the Prep package"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#512D7C] focus:border-transparent transition-all placeholder:text-slate-400 text-sm"
                  />
                </div>

                {/* Message Body */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5 text-xs uppercase tracking-wide">
                    Your message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us how we can help..."
                    className="w-full rounded-xl border border-slate-300 p-4 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#512D7C] focus:border-transparent transition-all placeholder:text-slate-400 text-sm leading-relaxed"
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-[#3B0764] to-[#512D7C] text-white font-bold tracking-wide hover:opacity-95 transition-opacity disabled:opacity-50 shadow-md flex items-center justify-center gap-2 text-sm sm:text-base cursor-pointer"
                >
                  {loading ? (
                    <span>Sending...</span>
                  ) : (
                    <span>Send message →</span>
                  )}
                </button>

                {/* Feedback Alerts */}
                {status === "success" && (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm">
                    <strong>Message sent.</strong> Thank you! Our team will reply by email or WhatsApp soon.
                  </div>
                )}

                {status === "error" && (
                  <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm">
                    <strong>Not sent.</strong> {errorText}
                  </div>
                )}
              </form>

              <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                <span>Encrypted Client Submission</span>
                <span>Response Window: &lt; 24 Hours</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Global Bottom Banner */}
      <footer className="border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-500">
        <p>© 2026 D-Global Growthfield Limited. All rights reserved. Registered in Nigeria.</p>
      </footer>
    </main>
  );
}