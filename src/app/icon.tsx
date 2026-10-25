import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

/** Avoid emoji in ImageResponse — many crawlers render them as broken glyphs. */
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: "50%",
          background: "#1B4F5C",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#E8A04A",
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: -0.5,
        }}
      >
        AT
      </div>
    ),
    size,
  );
}
