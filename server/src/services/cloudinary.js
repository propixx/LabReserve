import { v2 as cloudinary } from "cloudinary";
import { ApiError } from "../utils/ApiError.js";

function isConfigured() {
  return Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
}

function configure() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
}

export async function uploadImageBuffer(file) {
  if (!file) return null;
  if (!isConfigured()) throw new ApiError(503, "Cloudinary is not configured; provide an image URL instead");
  configure();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "labreserve/equipment", resource_type: "image", transformation: [{ width: 900, height: 700, crop: "limit" }] },
      (error, result) => {
        if (error) reject(new ApiError(502, "Image upload failed"));
        else resolve({ imageUrl: result.secure_url, imagePublicId: result.public_id });
      }
    );
    stream.end(file.buffer);
  });
}

export async function removeImage(publicId) {
  if (!publicId || !isConfigured()) return;
  configure();
  await cloudinary.uploader.destroy(publicId);
}
