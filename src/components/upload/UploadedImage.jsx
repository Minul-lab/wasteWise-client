"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";

export default function UploadedImage({
  src,
  alt,
  className = "",
  placeholderClassName = "",
}) {
  const [failedUrl, setFailedUrl] = useState("");
  const showImage = Boolean(src) && failedUrl !== src;

  if (!showImage) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-[#e6f2e5] text-[#66806d] ${placeholderClassName} ${className}`}
      >
        <ImageOff size={24} aria-hidden="true" />
      </div>
    );
  }

  return (
    // Uploaded images use external hosts (for example Cloudinary).
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailedUrl(src)}
    />
  );
}
