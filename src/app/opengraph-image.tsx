import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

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
          backgroundColor: "#FFFFFF",
          padding: "64px 72px",
          borderTop: "14px solid #6F42B8",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
          <svg width="76" height="76" viewBox="0 0 100 100" fill="none">
            <path
              d="M88.41 33A42 42 0 1 0 88.41 67H68.33A25 25 0 1 1 68.33 33H88.41Z"
              fill="#6F42B8"
            />
            <path
              d="M46 72V55.2L33 53.5L50 38.5L67 53.5L54 55.2V72H46Z"
              fill="#B8862D"
            />
            <circle cx="50" cy="31.5" r="5.2" fill="#B8862D" />
          </svg>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span
              style={{
                fontSize: "24px",
                fontWeight: 700,
                letterSpacing: "4px",
                color: "#2A1650",
              }}
            >
              CAMPUS INNOVATION GROUP
            </span>
            <span
              style={{
                marginTop: "6px",
                fontSize: "15px",
                fontWeight: 600,
                letterSpacing: "2.5px",
                color: "#78520E",
              }}
            >
              {siteConfig.hero.eyebrow}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <h1
            style={{
              margin: 0,
              fontSize: "52px",
              lineHeight: 1.15,
              fontWeight: 700,
              color: "#2A1650",
            }}
          >
            {siteConfig.hero.title}
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: "24px",
              color: "#6B6577",
            }}
          >
            Bootcamp de 3 jours {siteConfig.dates.bootcampDatesLabel} · ENEAM (UAC)
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid #EFEAF7",
            paddingTop: "24px",
            fontSize: "18px",
            color: "#6F42B8",
            fontWeight: 600,
          }}
        >
          <span>Explore → Build → Test → Validate → Deploy → Venture</span>
          <span style={{ color: "#2A1650" }}>Bénin</span>
        </div>
      </div>
    ),
    size
  );
}
