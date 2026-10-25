import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "AsianTherapist — culturally matched mental health directory";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 72,
          background: "linear-gradient(135deg, #1B4F5C 0%, #0f333d 55%, #163F4A 100%)",
          color: "#ffffff",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            marginBottom: 28,
          }}
        >
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 18,
              background: "#E8A04A",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#1B4F5C",
              fontSize: 32,
              fontWeight: 800,
            }}
          >
            AT
          </div>
          <div style={{ fontSize: 52, fontWeight: 700, letterSpacing: -1 }}>AsianTherapist</div>
        </div>
        <div style={{ fontSize: 32, lineHeight: 1.35, maxWidth: 900, opacity: 0.92, fontWeight: 500 }}>
          Find verified Asian psychologists &amp; psychiatrists — by language, culture, and location.
        </div>
        <div style={{ marginTop: 36, fontSize: 22, opacity: 0.75 }}>www.asiantherapist.app</div>
      </div>
    ),
    size,
  );
}
