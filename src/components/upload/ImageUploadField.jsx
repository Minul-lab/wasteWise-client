"use client";

import { useRef, useState } from "react";
import { AlertCircle, Loader2, Trash2, Upload } from "lucide-react";
import UploadedImage from "./UploadedImage";
import {
  IMAGE_ACCEPT_ATTRIBUTE,
  IMAGE_FORMATS_LABEL,
  MAX_IMAGE_SIZE_BYTES,
  uploadImage,
  validateImageFile,
} from "@/lib/upload-client";

function formatMegabytes(bytes) {
  return `${Math.round(bytes / (1024 * 1024))} MB`;
}

export default function ImageUploadField({
  id,
  label,
  description = "",
  value = "",
  onChange,
  folder,
  required = false,
  canRemove = !required,
  disabled = false,
  externalError = "",
  onUploadingChange = null,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState("");
  const errorMessage = externalError || localError;
  const isBusy = disabled || uploading;
  const errorId = `${id}-error`;
  const helperId = `${id}-help`;

  const notifyUploading = (state) => {
    if (typeof onUploadingChange === "function") {
      onUploadingChange(state);
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    setLocalError("");

    const validationError = validateImageFile(file);

    if (validationError) {
      setLocalError(validationError);
      return;
    }

    setUploading(true);
    notifyUploading(true);

    try {
      const data = await uploadImage(file, folder);
      setLocalError("");
      onChange?.(data.url);
    } catch (error) {
      if (error?.status === 401) {
        setLocalError(
          "Your session expired. Sign in again to upload images.",
        );
      } else {
        setLocalError(
          error?.message || "Image upload failed. Please try again.",
        );
      }
    } finally {
      setUploading(false);
      notifyUploading(false);
    }
  };

  const handleRemove = () => {
    if (isBusy) return;
    setLocalError("");
    onChange?.("");
  };

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-semibold text-[#14251C]"
      >
        {label}
        {required ? " *" : ""}
      </label>

      <div
        className={`flex flex-col gap-3 rounded-2xl border p-3 sm:flex-row sm:items-center ${
          errorMessage
            ? "border-red-300 bg-red-50/40"
            : "border-[#dce8df] bg-[#f9fcf9]"
        }`}
      >
        <div className="h-24 w-32 shrink-0 overflow-hidden rounded-xl border border-[#dce8df] bg-[#e6f2e5]">
          <UploadedImage
            src={value}
            alt={`${label || "Uploaded image"} preview`}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <input
            ref={inputRef}
            id={id}
            type="file"
            accept={IMAGE_ACCEPT_ATTRIBUTE}
            className="sr-only"
            disabled={isBusy}
            onChange={handleFileChange}
            aria-invalid={Boolean(errorMessage)}
            aria-describedby={errorMessage ? `${helperId} ${errorId}` : helperId}
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={isBusy}
              aria-busy={uploading}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#cfe0d2] bg-white px-4 py-2 text-xs font-semibold text-[#064B32] transition hover:bg-[#edf5ec] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {uploading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload size={14} />
                  {value ? "Replace image" : "Upload image"}
                </>
              )}
            </button>

            {value && canRemove && (
              <button
                type="button"
                onClick={handleRemove}
                disabled={isBusy}
                className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-4 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Trash2 size={14} />
                Remove
              </button>
            )}
          </div>

          <p id={helperId} className="text-[11px] leading-5 text-[#53665a]">
            {description ||
              `${IMAGE_FORMATS_LABEL} up to ${formatMegabytes(MAX_IMAGE_SIZE_BYTES)}.`}
          </p>
        </div>
      </div>

      {errorMessage && (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-xs text-red-600"
        >
          <AlertCircle size={14} className="mt-0.5 shrink-0" />
          <span>{errorMessage}</span>
        </p>
      )}
    </div>
  );
}
