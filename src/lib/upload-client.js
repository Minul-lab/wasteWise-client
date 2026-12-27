import { fetchWithAuth } from "./api-client";

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const IMAGE_ACCEPT_ATTRIBUTE = "image/jpeg,image/png,image/webp";
export const IMAGE_FORMATS_LABEL = "JPEG, PNG, or WebP";

export function validateImageFile(file) {
  if (!file) {
    return "Select an image file to upload.";
  }

  const type = String(file.type || "").toLowerCase();

  if (!ALLOWED_IMAGE_TYPES.includes(type)) {
    return `Only ${IMAGE_FORMATS_LABEL} images are allowed.`;
  }

  if (!Number.isFinite(file.size) || file.size <= 0) {
    return "The selected image is empty.";
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return "Image must be 5 MB or smaller.";
  }

  return "";
}

export async function uploadImage(file, folder) {
  const validationError = validateImageFile(file);

  if (validationError) {
    const error = new Error(validationError);
    error.status = 400;
    throw error;
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", folder);

  const response = await fetchWithAuth("/api/uploads", {
    method: "POST",
    body: formData,
  });

  const data = response?.data;

  if (!data?.url) {
    const error = new Error(
      "The upload response did not include an image URL.",
    );
    error.status = 502;
    throw error;
  }

  return data;
}
