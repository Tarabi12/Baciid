import fs from "fs";
import path from "path";
import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

// The preview card shown when baciid.com is shared (WhatsApp, Facebook, X, LinkedIn)
// and used by search engines. Rendered once at build time.
export const alt = `${site.name}, business technology and professional services in Somalia`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  const icon = fs.readFileSync(path.join(process.cwd(), "src/app/icon.svg"));
  const iconSrc = `data:image/svg+xml;base64,${icon.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(135deg, #ffffff 0%, #f6f1fb 55%, #ece2f6 100%)",
          color: "#1b1030",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={iconSrc} width={120} height={120} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 64, fontWeight: 700, letterSpacing: -1 }}>Baciid Enterprise</div>
            <div style={{ fontSize: 30, color: "#612D90" }}>baciid.com</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.15, maxWidth: 980 }}>
            Business technology & professional services in Somalia
          </div>
          <div style={{ fontSize: 28, color: "#4a3d5e" }}>
            ERP · Audit & Accounting · Branding · Web · Domains & Hosting
          </div>
        </div>
      </div>
    ),
    size,
  );
}
