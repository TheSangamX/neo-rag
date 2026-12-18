import { ImageResponse } from "next/og";

// The preview card WhatsApp shows when someone shares the link.
export const alt = "Research desk for Neo Risk's CEO office, unofficial demo";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

export default function OpenGraphImage() {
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
          background: "#F3F4F1",
          color: "#17202A",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, color: "#56606B" }}>Research desk</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 700, lineHeight: 1.05, maxWidth: 900 }}>
            Ask about Neo Risk and its market
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 32, color: "#56606B" }}>
            Public sources only, with a link for every fact
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", fontSize: 26, color: "#56606B" }}>
          <div style={{ display: "flex", width: 18, height: 18, background: "#0D5C58", marginRight: 14 }} />
          Unofficial demo by Sangam Gupta
        </div>
      </div>
    ),
    size,
  );
}
