import { apiRequest } from "./api";

interface CloudinarySignatureResponse {
  success: boolean;
  data: {
    cloudName: string;
    apiKey: string;
    timestamp: number;
    folder: string;
    signature: string;
  };
}

interface CloudinaryUploadResponse {
  secure_url: string;
  public_id: string;
  width: number;
  height: number;
  format: string;
}

export async function uploadTreatImage(
  file: File,
): Promise<CloudinaryUploadResponse> {
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("Please select a JPG, PNG, or WEBP image.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image size must not exceed 5MB.");
  }

  const signatureResponse =
    await apiRequest<CloudinarySignatureResponse>(
      "/admin/cloudinary-signature",
      { method: "POST" },
    );

  const {
    cloudName,
    apiKey,
    timestamp,
    folder,
    signature,
  } = signatureResponse.data;

  const uploadData = new FormData();

  uploadData.append("file", file);
  uploadData.append("api_key", apiKey);
  uploadData.append("timestamp", String(timestamp));
  uploadData.append("folder", folder);
  uploadData.append("signature", signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      body: uploadData,
    },
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result?.error?.message || "Image upload failed. Please try again.",
    );
  }

  return result as CloudinaryUploadResponse;
}