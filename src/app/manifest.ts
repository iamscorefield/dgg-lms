import type { MetadataRoute } from "next";

// Lets students, tutors and parents install DGG Academy on their phone or computer.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DGG Academy",
    short_name: "DGG Academy",
    description: "Learn practical tech and business skills with DGG Academy.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#512d7c",
    icons: [
      { src: "/icons/icon-192.png?v=2", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png?v=2", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png?v=2", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
