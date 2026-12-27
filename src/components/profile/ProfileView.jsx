"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Loader2,
  Mail,
  Pencil,
  Phone,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import ImageUploadField from "@/components/upload/ImageUploadField";
import UploadedImage from "@/components/upload/UploadedImage";

const PHONE_ALLOWED_PATTERN = /^[+\d\s()-]+$/;

function validateProfileForm({ name, phone }) {
  const errors = {};
  const trimmedName = name.trim();
  const trimmedPhone = phone.trim();
  const phoneDigits = trimmedPhone.replace(/\D/g, "");

  if (!trimmedName) {
    errors.name = "Full name is required.";
  } else if (trimmedName.length < 2) {
    errors.name = "Full name must be at least 2 characters.";
  } else if (trimmedName.length > 100) {
    errors.name = "Full name must be 100 characters or fewer.";
  }

  if (!trimmedPhone) {
    errors.phone = "Phone number is required.";
  } else if (
    !PHONE_ALLOWED_PATTERN.test(trimmedPhone) ||
    phoneDigits.length < 7 ||
    phoneDigits.length > 15
  ) {
    errors.phone = "Enter a valid phone number (7 to 15 digits).";
  }

  return errors;
}

function formatDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export default function ProfileView({
  initialProfile,
  portalLabel = "Customer Dashboard",
  description = "View your account details and update your name, phone number, and profile photo.",
}) {
  const router = useRouter();
  const { data: session, refetch } = authClient.useSession();
  const sessionUser = session?.user;

  const currentName = sessionUser?.name ?? initialProfile.name;
  const currentEmail = sessionUser?.email ?? initialProfile.email;
  const currentPhone = sessionUser?.phone ?? initialProfile.phone;
  const currentImage = sessionUser
    ? sessionUser.image || ""
    : initialProfile.image || "";
  const currentRole = String(
    sessionUser?.role || initialProfile.role || "customer",
  )
    .trim()
    .toLowerCase();
  const createdAt = formatDate(
    sessionUser?.createdAt || initialProfile.createdAt,
  );

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(currentName);
  const [phone, setPhone] = useState(currentPhone);
  const [image, setImage] = useState(currentImage);
  const [imageUploading, setImageUploading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const startEditing = () => {
    setName(currentName);
    setPhone(currentPhone);
    setImage(currentImage);
    setImageUploading(false);
    setFieldErrors({});
    setSuccessMessage("");
    setErrorMessage("");
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setName(currentName);
    setPhone(currentPhone);
    setImage(currentImage);
    setImageUploading(false);
    setFieldErrors({});
    setErrorMessage("");
    setIsEditing(false);
  };

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSuccessMessage("");
    setErrorMessage("");

    if (imageUploading) {
      setErrorMessage("Please wait for the profile photo upload to finish.");
      return;
    }

    const errors = validateProfileForm({ name, phone });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedImage = image.trim();

    setSaving(true);
    try {
      // Only update allowed fields; never send email, role, or user ID.
      const result = await authClient.updateUser({
        name: trimmedName,
        phone: trimmedPhone,
        image: trimmedImage || null,
      });

      if (result?.error) {
        setErrorMessage(
          result.error.message ||
            "Could not update your profile. Please try again.",
        );
        return;
      }

      await refetch();
      router.refresh();
      setName(trimmedName);
      setPhone(trimmedPhone);
      setImage(trimmedImage);
      setIsEditing(false);
      setSuccessMessage("Your profile has been updated successfully.");
    } catch (err) {
      setErrorMessage(
        err?.message || "Could not update your profile. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const initial = (currentName || currentEmail || "C").charAt(0).toUpperCase();
  const busy = saving || imageUploading;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[#34744a] uppercase">
            {portalLabel}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#14251C] sm:text-3xl">
            My Profile
          </h1>
          <p className="mt-1.5 text-sm text-[#53665a]">{description}</p>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={startEditing}
            className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-[#064B32] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b6241] sm:self-auto"
          >
            <Pencil size={15} />
            Edit Profile
          </button>
        )}
      </div>

      {successMessage && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-2xl border border-[#b9d8be] bg-[#f1f7ef] px-4 py-3 text-sm text-[#064B32]"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#278443]" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <section className="overflow-hidden rounded-3xl border border-[#dce8df] bg-white shadow-sm">
        <div className="flex flex-wrap items-center gap-4 border-b border-[#e5ede6] bg-[#f4f9f3] px-6 py-5">
          {currentImage ? (
            <UploadedImage
              src={currentImage}
              alt={`${currentName || "User"} profile photo`}
              className="h-14 w-14 shrink-0 rounded-2xl border border-[#dce8df] object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#064B32] text-xl font-bold text-white">
              {initial}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-bold text-[#14251C]">
              {currentName || "Customer"}
            </h2>
            <p className="truncate text-sm text-[#53665a]">{currentEmail}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dff3db] px-3 py-1 text-xs font-semibold text-[#064B32] capitalize">
            <span className="h-2 w-2 rounded-full bg-[#39D900]" />
            {currentRole}
          </span>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5 p-6">
          {isEditing && (
            <ImageUploadField
              id="profile-image"
              label="Profile photo (optional)"
              description="Upload a clear photo of yourself. JPEG, PNG, or WebP up to 5 MB."
              folder="profiles"
              value={image}
              onChange={(url) => {
                setImage(url);
                setErrorMessage("");
              }}
              disabled={saving}
              onUploadingChange={setImageUploading}
            />
          )}

          <div>
            <label
              htmlFor="profile-name"
              className="mb-1.5 block text-sm font-medium text-[#14251C]"
            >
              Full name
            </label>
            {isEditing ? (
              <>
                <div className="relative">
                  <UserRound
                    size={17}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#66806d]"
                  />
                  <input
                    id="profile-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    disabled={busy}
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      clearFieldError("name");
                    }}
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={
                      fieldErrors.name ? "profile-name-error" : undefined
                    }
                    className={`w-full rounded-xl border bg-white py-3 pr-4 pl-10 text-sm text-[#14251C] outline-none transition focus:ring-3 disabled:cursor-not-allowed disabled:bg-[#f4f7f4] ${
                      fieldErrors.name
                        ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                        : "border-[#cfe0d2] focus:border-[#064B32] focus:ring-[#064B32]/10"
                    }`}
                  />
                </div>
                {fieldErrors.name && (
                  <p
                    id="profile-name-error"
                    className="mt-1.5 text-xs text-red-600"
                  >
                    {fieldErrors.name}
                  </p>
                )}
              </>
            ) : (
              <div className="flex items-center gap-2.5 rounded-xl border border-[#e5ede6] bg-[#f9fcf9] px-4 py-3 text-sm text-[#14251C]">
                <UserRound size={16} className="shrink-0 text-[#66806d]" />
                <span>{currentName || "—"}</span>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="mb-1.5 block text-sm font-medium text-[#14251C]"
            >
              Email address{" "}
              <span className="text-xs font-normal text-[#66806d]">
                (read-only)
              </span>
            </label>
            <div className="relative">
              <Mail
                size={17}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#66806d]"
              />
              <input
                id="profile-email"
                type="email"
                readOnly
                disabled
                value={currentEmail}
                className="w-full cursor-not-allowed rounded-xl border border-[#e5ede6] bg-[#f4f7f4] py-3 pr-4 pl-10 text-sm text-[#53665a]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-phone"
              className="mb-1.5 block text-sm font-medium text-[#14251C]"
            >
              Phone number
            </label>
            {isEditing ? (
              <>
                <div className="relative">
                  <Phone
                    size={17}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#66806d]"
                  />
                  <input
                    id="profile-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    disabled={busy}
                    value={phone}
                    onChange={(event) => {
                      setPhone(event.target.value);
                      clearFieldError("phone");
                    }}
                    placeholder="+880 1XXX-XXXXXX"
                    aria-invalid={Boolean(fieldErrors.phone)}
                    aria-describedby={
                      fieldErrors.phone ? "profile-phone-error" : undefined
                    }
                    className={`w-full rounded-xl border bg-white py-3 pr-4 pl-10 text-sm text-[#14251C] placeholder:text-[#84998b] outline-none transition focus:ring-3 disabled:cursor-not-allowed disabled:bg-[#f4f7f4] ${
                      fieldErrors.phone
                        ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                        : "border-[#cfe0d2] focus:border-[#064B32] focus:ring-[#064B32]/10"
                    }`}
                  />
                </div>
                {fieldErrors.phone && (
                  <p
                    id="profile-phone-error"
                    className="mt-1.5 text-xs text-red-600"
                  >
                    {fieldErrors.phone}
                  </p>
                )}
              </>
            ) : (
              <div className="flex items-center gap-2.5 rounded-xl border border-[#e5ede6] bg-[#f9fcf9] px-4 py-3 text-sm text-[#14251C]">
                <Phone size={16} className="shrink-0 text-[#66806d]" />
                <span>{currentPhone || "Not provided"}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#e5ede6] bg-[#F7FAF7] px-4 py-3">
              <p className="text-xs font-medium text-[#53665a]">Account Role</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#064B32] capitalize">
                <ShieldCheck size={15} className="text-[#278443]" />
                {currentRole}
              </p>
            </div>
            {createdAt && (
              <div className="rounded-2xl border border-[#e5ede6] bg-[#F7FAF7] px-4 py-3">
                <p className="text-xs font-medium text-[#53665a]">
                  Member Since
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#14251C]">
                  <CalendarDays size={15} className="text-[#66806d]" />
                  {createdAt}
                </p>
              </div>
            )}
          </div>

          {isEditing && (
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#e5ede6] pt-4">
              <button
                type="button"
                onClick={cancelEditing}
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#cfe0d2] bg-white px-5 py-2.5 text-sm font-semibold text-[#42584a] transition hover:bg-[#f4f7f4] disabled:opacity-60"
              >
                <X size={15} />
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b6241] disabled:cursor-not-allowed disabled:opacity-65"
              >
                {busy && <Loader2 size={15} className="animate-spin" />}
                {imageUploading
                  ? "Uploading image..."
                  : saving
                    ? "Saving..."
                    : "Save Changes"}
              </button>
            </div>
          )}
        </form>
      </section>
    </div>
  );
}
