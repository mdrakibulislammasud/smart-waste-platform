import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

/** Accept only images uploaded to this application's Cloudinary account. */
export function isTrustedCloudinaryImageUrl(value: string): boolean {
  try {
    const url = new URL(value);
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
    if (!cloudName || url.protocol !== "https:" || url.hostname !== "res.cloudinary.com") return false;
    if (url.username || url.password || url.port) return false;
    const segments = url.pathname.split("/").filter(Boolean);
    return segments.length >= 4
      && segments[0] === cloudName
      && segments[1] === "image"
      && segments[2] === "upload"
      && !url.hash;
  } catch {
    return false;
  }
}

function assertCloudinaryConfigured(): void {
  const missing: string[] = [];
  if (!process.env.CLOUDINARY_CLOUD_NAME?.trim()) missing.push("CLOUDINARY_CLOUD_NAME");
  if (!process.env.CLOUDINARY_API_KEY?.trim()) missing.push("CLOUDINARY_API_KEY");
  if (!process.env.CLOUDINARY_API_SECRET?.trim()) missing.push("CLOUDINARY_API_SECRET");
  if (missing.length) {
    throw Object.assign(
      new Error(`Image upload is not configured. Set ${missing.join(", ")} in the server environment.`),
      { status: 503 },
    );
  }
}

export function uploadCategoryImage(buffer: Buffer): Promise<{ url: string; publicId: string }> {
  assertCloudinaryConfigured();
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "smart-waste/categories", resource_type: "image", allowed_formats: ["jpg", "jpeg", "png", "webp"] },
      (error, result) => {
        if (error || !result) return reject(error ?? new Error("Cloudinary upload failed"));
        resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );
    stream.end(buffer);
  });
}

export async function deleteCloudinaryImage(publicId: string): Promise<void> {
  if (publicId) await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
}

export async function deleteCategoryImage(publicId: string): Promise<void> {
  await deleteCloudinaryImage(publicId);
}

export function uploadWasteImage(buffer: Buffer): Promise<{ url: string; publicId: string }> {
  assertCloudinaryConfigured();
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "smart-waste/requests", resource_type: "image", allowed_formats: ["jpg", "jpeg", "png", "webp"] },
      (error, result) => {
        if (error || !result) return reject(error ?? new Error("Cloudinary upload failed"));
        resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );
    stream.end(buffer);
  });
}


export function uploadProfileImage(buffer: Buffer): Promise<{ url: string; publicId: string }> {
  assertCloudinaryConfigured();
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "smart-waste/profiles",
        resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        transformation: [{ width: 600, height: 600, crop: "fill", gravity: "face" }],
      },
      (error, result) => {
        if (error || !result) return reject(error ?? new Error("Profile image upload failed"));
        resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );
    stream.end(buffer);
  });
}
