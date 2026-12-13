// Branded 1200x627 social preview image (Open Graph + Twitter), drawn in code.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { OG_IMAGE_ALT } from "@/lib/seo";

export const OG_SIZE = { width: 1200, height: 627 };
export const OG_ALT = OG_IMAGE_ALT;

export async function renderOgImage() {
  const logo = await readFile(join(process.cwd(), "public/images/logo.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #512d7c 0%, #2f1652 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={96} height={96} alt="" style={{ borderRadius: 20, background: "white" }} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 52, fontWeight: 800 }}>DGG Academy</div>
            <div style={{ fontSize: 24, color: "#f2b42c" }}>by D-Global Growthfield Limited</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 60, fontWeight: 800, lineHeight: 1.1, maxWidth: 1000 }}>
            Online Tech &amp; Business Courses in Nigeria
          </div>
          <div style={{ fontSize: 28, color: "#e9ddf7" }}>
            Free Foundation · Prep Track · Business Training · Advanced Career Tracks
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 24 }}>
          <div style={{ color: "#e9ddf7" }}>learning.dglobalgrowthfield.com</div>
          <div
            style={{
              display: "flex",
              background: "#f2b42c",
              color: "#2f1652",
              fontWeight: 800,
              padding: "12px 26px",
              borderRadius: 14,
            }}
          >
            Start learning free
          </div>
        </div>
      </div>
    ),
    OG_SIZE
  );
}
