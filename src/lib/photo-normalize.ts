import convert from "heic-convert";
import sharp from "sharp";

export type NormalizedPhoto = {
  data: Buffer;
  contentType: "image/jpeg" | "image/png" | "image/webp";
  ext: "jpg" | "png" | "webp";
};

/** Detect format from magic bytes (Content-Type from hosts is often wrong). */
export function sniffImageFormat(buf: Buffer): "jpeg" | "png" | "webp" | "heic" | "unknown" {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpeg";
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return "png";
  }
  if (buf.length >= 12 && buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") {
    return "webp";
  }
  if (buf.length >= 12) {
    const brand = buf.subarray(4, 12).toString("ascii");
    if (brand.startsWith("ftyp")) {
      const subtype = buf.subarray(8, 12).toString("ascii");
      if (subtype === "heic" || subtype === "heix" || subtype === "hevc" || subtype === "mif1" || subtype === "msf1") {
        return "heic";
      }
    }
  }
  return "unknown";
}

/** Ensure bytes are a browser-decodable JPEG/PNG/WebP (convert HEIC and odd types to JPEG). */
export async function normalizePhotoBuffer(buf: Buffer): Promise<NormalizedPhoto> {
  const sniffed = sniffImageFormat(buf);

  if (sniffed === "jpeg") {
    return { data: buf, contentType: "image/jpeg", ext: "jpg" };
  }
  if (sniffed === "png") {
    return { data: buf, contentType: "image/png", ext: "png" };
  }
  if (sniffed === "webp") {
    return { data: buf, contentType: "image/webp", ext: "webp" };
  }

  if (sniffed === "heic") {
    const jpeg = Buffer.from(
      await convert({
        buffer: buf,
        format: "JPEG",
        quality: 0.88,
      }),
    );
    if (jpeg.length < 500) throw new Error("Could not convert HEIC to JPEG");
    return { data: jpeg, contentType: "image/jpeg", ext: "jpg" };
  }

  try {
    const jpeg = await sharp(buf, { failOn: "none" }).rotate().jpeg({ quality: 88, mozjpeg: true }).toBuffer();
    if (jpeg.length < 500) throw new Error("Could not convert image to JPEG");
    return { data: jpeg, contentType: "image/jpeg", ext: "jpg" };
  } catch {
    const jpeg = Buffer.from(
      await convert({
        buffer: buf,
        format: "JPEG",
        quality: 0.88,
      }),
    );
    if (jpeg.length < 500) throw new Error("Could not convert image to JPEG");
    return { data: jpeg, contentType: "image/jpeg", ext: "jpg" };
  }
}
