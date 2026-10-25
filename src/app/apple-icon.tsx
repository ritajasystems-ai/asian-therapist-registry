import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 180,
          height: 180,
          borderRadius: 36,
          background: "linear-gradient(145deg, #1B4F5C 0%, #163F4A 100%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "#ffffff",
        }}
      >
        <div style={{ fontSize: 56, fontWeight: 700, letterSpacing: -2, color: "#E8A04A" }}>AT</div>
        <div style={{ fontSize: 14, marginTop: 8, opacity: 0.85, letterSpacing: 1 }}>AsianTherapist</div>
      </div>
    ),
    size,
  );
}
