"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";
import ActiveSessionCard from "@/components/auth/ActiveSessionCard";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import { authClient } from "@/lib/auth-client";
import {
  formatRoleLabel,
  getDashboardPathForRole,
} from "@/lib/auth-redirect";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getAuthErrorMessage(authError) {
  if (!authError) return "";

  if (authError === "deactivated") {
    return "Your account has been deactivated. Contact an administrator.";
  }

  if (authError === "session") {
    return "Your session could not be verified. Please sign in again.";
  }

  return "Google sign-in could not be completed. Please try again, or sign in with your email and password. If your account was deactivated, contact an administrator.";
}

function validateLoginForm({ email, password }) {
  const errors = {};
  const trimmedEmail = email.trim();

  if (!trimmedEmail) {
    errors.email = "Email address is required.";
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = "Enter a valid email address.";
  }

  if (!password) {
    errors.password = "Password is required.";
  }

  return errors;
}

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const authError = searchParams.get("error");
  const redirectTimerRef = useRef(null);

  const { data: session, isPending, refetch } = authClient.useSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(() =>
    getAuthErrorMessage(authError),
  );
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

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
    setErrorMessage("");
    setSuccessMessage("");

    const errors = validateLoginForm({ email, password });
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    setSubmitting(true);

    try {
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (result.error) {
        setErrorMessage(
          result.error.message || "Invalid email address or password.",
        );
        return;
      }

      let userRole = result.data?.user?.role;

      if (!userRole) {
        const sessionResult = await authClient.getSession();
        userRole = sessionResult?.data?.user?.role;
      }

      const targetPath = getDashboardPathForRole(userRole);
      const roleLabel = formatRoleLabel(userRole);

      setIsRedirecting(true);
      setPassword("");
      setSuccessMessage(
        `Signed in successfully as ${roleLabel}. Redirecting to your dashboard...`,
      );

      await refetch();

      redirectTimerRef.current = setTimeout(() => {
        router.replace(targetPath);
        router.refresh();
      }, 700);
    } catch (err) {
      setIsRedirecting(false);
      setErrorMessage(
        err?.message || "Unable to sign in right now. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending && !isRedirecting) {
    return (
      <div className="flex items-center justify-center gap-2 py-10 text-sm text-[#53665a]">
        <Loader2 size={18} className="animate-spin text-[#064B32]" />
        Checking your session...
      </div>
    );
  }

  if (session?.user && !isRedirecting) {
    return <ActiveSessionCard user={session.user} onSignedOut={refetch} />;
  }

  return (
    <div className="space-y-4">
      <GoogleSignInButton disabled={submitting || isRedirecting} />

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <label
          htmlFor="login-email"
          className="mb-1.5 block text-sm font-medium text-[#14251C]"
        >
          Email address
        </label>
        <div className="relative">
          <Mail
            size={17}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#66806d]"
          />
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={submitting || isRedirecting}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              clearFieldError("email");
            }}
            placeholder="you@example.com"
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
            className={`w-full rounded-xl border bg-white py-3 pr-4 pl-10 text-sm text-[#14251C] placeholder:text-[#84998b] outline-none transition focus:ring-3 disabled:cursor-not-allowed disabled:bg-[#f4f7f4] ${
              fieldErrors.email
                ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                : "border-[#cfe0d2] focus:border-[#064B32] focus:ring-[#064B32]/10"
            }`}
          />
        </div>
        {fieldErrors.email && (
          <p id="login-email-error" className="mt-1.5 text-xs text-red-600">
            {fieldErrors.email}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="login-password"
          className="mb-1.5 block text-sm font-medium text-[#14251C]"
        >
          Password
        </label>
        <div className="relative">
          <Lock
            size={17}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#66806d]"
          />
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            disabled={submitting || isRedirecting}
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              clearFieldError("password");
            }}
            placeholder="Enter your password"
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password ? "login-password-error" : undefined
            }
            className={`w-full rounded-xl border bg-white py-3 pr-11 pl-10 text-sm text-[#14251C] placeholder:text-[#84998b] outline-none transition focus:ring-3 disabled:cursor-not-allowed disabled:bg-[#f4f7f4] ${
              fieldErrors.password
                ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                : "border-[#cfe0d2] focus:border-[#064B32] focus:ring-[#064B32]/10"
            }`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={submitting || isRedirecting}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-[#66806d] transition hover:text-[#064B32] focus:outline-none focus:ring-2 focus:ring-[#064B32]/20"
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
        {fieldErrors.password && (
          <p id="login-password-error" className="mt-1.5 text-xs text-red-600">
            {fieldErrors.password}
          </p>
        )}
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-[#b9d8be] bg-[#f1f7ef] px-4 py-3 text-sm text-[#064B32]"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#278443]" />
          <span>{successMessage}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting || isRedirecting}
        className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#064B32] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#0b6241] disabled:cursor-not-allowed disabled:opacity-65"
      >
        {(submitting || isRedirecting) && (
          <Loader2 size={17} className="animate-spin" />
        )}
        {isRedirecting
          ? "Redirecting..."
          : submitting
            ? "Signing in..."
            : "Sign in"}
      </button>
      </form>
    </div>
  );
}
