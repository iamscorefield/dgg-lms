import CookieSettingsLink from "@/components/analytics/CookieSettingsLink";

export default function Footer() {
  return (
    <footer className="bg-white border-t py-12">
      <div className="max-w-7xl mx-auto px-6 text-center">
        <p className="text-[#512d7c] font-medium text-lg">DGG Academy</p>
        <p className="text-gray-600 mt-2">© {new Date().getFullYear()} All rights reserved.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm text-gray-600">
          <a href="/sitemap" className="hover:text-[#512d7c]">Sitemap</a>
          <a href="/contact" className="hover:text-[#512d7c]">Contact Us</a>
          <CookieSettingsLink className="hover:text-[#512d7c] cursor-pointer" />
        </div>
        <p className="mt-4 text-sm text-gray-600">
          <span className="font-semibold text-gray-700">Legal:</span>{" "}
          <a href="/privacy" className="hover:text-[#512d7c]">Privacy</a>
          {" · "}
          <a href="/terms" className="hover:text-[#512d7c]">Terms</a>
          {" · "}
          <a href="/refund-policy" className="hover:text-[#512d7c]">Refunds</a>
          {" · "}
          <a href="/safeguarding" className="hover:text-[#512d7c]">Safeguarding</a>
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm text-gray-600">
          <a href="https://www.dglobalgrowthfield.com" target="_blank" rel="noopener" className="hover:text-[#512d7c]">D-Global Growthfield</a>
          <a href="https://nexushub.dglobalgrowthfield.com" target="_blank" rel="noopener" className="hover:text-[#512d7c]">DGG NexusHub</a>
          <a href="https://www.linkedin.com/showcase/dgg-academy" target="_blank" rel="noopener" className="hover:text-[#512d7c]">DGG Academy on LinkedIn</a>
        </div>
      </div>
    </footer>
  );
}