"use client";

import { useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";

function GoogleMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      className="h-[18px] w-[18px] shrink-0"
    >
      <path
        fill="#FFC107"
        d="M43.611 20.083H42V20H24v8h11.303C33.654 32.657 29.223 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
      />
      <path
        fill="#FF3D00"
        d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
      />
    </svg>
  );
}

export default function GoogleSignInButton({
  disabled = false,
  label = "Continue with Google",
}) {
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGoogleSignIn = async () => {
    if (disabled || googleLoading) return;

    setError("");
    setGoogleLoading(true);

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/auth/redirect",
        errorCallbackURL: "/login",
      });

      if (result?.error) {
        setError(
          result.error.message ||
            "Could not start Google sign-in. Please try again.",
        );
        setGoogleLoading(false);
      }
    } catch (err) {
      setError(
        err?.message || "Could not start Google sign-in. Please try again.",
      );
      setGoogleLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={disabled || googleLoading}
        className="inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-[#cfe0d2] bg-white px-5 py-3 text-sm font-semibold text-[#14251C] transition hover:bg-[#f1f7ef] focus:outline-none focus:ring-3 focus:ring-[#064B32]/10 disabled:cursor-not-allowed disabled:opacity-65"
      >
        {googleLoading ? (
          <Loader2 size={17} className="animate-spin text-[#064B32]" />
        ) : (
          <GoogleMark />
        )}
        {googleLoading ? "Redirecting to Google..." : label}
      </button>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex items-center gap-3 text-[11px] font-semibold tracking-wider text-[#66806d] uppercase">
        <span className="h-px flex-1 bg-[#dce8df]" />
        or continue with email
        <span className="h-px flex-1 bg-[#dce8df]" />
      </div>
    </div>
  );
}
