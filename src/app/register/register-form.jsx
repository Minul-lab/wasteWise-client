"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import ActiveSessionCard from "@/components/auth/ActiveSessionCard";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import { authClient } from "@/lib/auth-client";
import { getDashboardPathForRole } from "@/lib/auth-redirect";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_ALLOWED_PATTERN = /^[+\d\s()-]+$/;

function validateRegisterForm({ name, email, phone, password }) {
  const errors = {};
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();
  const trimmedPhone = phone.trim();
  const phoneDigits = trimmedPhone.replace(/\D/g, "");

  if (!trimmedName) {
    errors.name = "Full name is required.";
  } else if (trimmedName.length < 2) {
    errors.name = "Full name must be at least 2 characters.";
  } else if (trimmedName.length > 100) {
    errors.name = "Full name must be 100 characters or fewer.";
  }

  if (!trimmedEmail) {
    errors.email = "Email address is required.";
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = "Enter a valid email address.";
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

  if (!password) {
    errors.password = "Password is required.";
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  }

  return errors;
}

export default function RegisterForm() {
  const router = useRouter();
  const redirectTimerRef = useRef(null);

  const { data: session, isPending, refetch } = authClient.useSession();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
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

    const errors = validateRegisterForm({ name, email, phone, password });
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    setSubmitting(true);

    try {
      // Never send a role from the client; Better Auth enforces customer-only signup.
      const result = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });

      if (result.error) {
        setErrorMessage(
          result.error.message ||
            "Could not create your account. Please try again.",
        );
        return;
      }

      const targetPath = getDashboardPathForRole(result.data?.user?.role);

      setIsRedirecting(true);
      setPassword("");
      setSuccessMessage(
        "Account created successfully! Redirecting to your customer dashboard...",
      );

      await refetch();

      redirectTimerRef.current = setTimeout(() => {
        router.replace(targetPath);
        router.refresh();
      }, 700);
    } catch (err) {
      setIsRedirecting(false);
      setErrorMessage(
        err?.message || "Could not create your account. Please try again.",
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
      <GoogleSignInButton
        disabled={submitting || isRedirecting}
        label="Sign up with Google"
      />

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <label
          htmlFor="register-name"
          className="mb-1.5 block text-sm font-medium text-[#14251C]"
        >
          Full name
        </label>
        <div className="relative">
          <User
            size={17}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#66806d]"
          />
          <input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            disabled={submitting || isRedirecting}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              clearFieldError("name");
            }}
            placeholder="Your full name"
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? "register-name-error" : undefined}
            className={`w-full rounded-xl border bg-white py-3 pr-4 pl-10 text-sm text-[#14251C] placeholder:text-[#84998b] outline-none transition focus:ring-3 disabled:cursor-not-allowed disabled:bg-[#f4f7f4] ${
              fieldErrors.name
                ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                : "border-[#cfe0d2] focus:border-[#064B32] focus:ring-[#064B32]/10"
            }`}
          />
        </div>
        {fieldErrors.name && (
          <p id="register-name-error" className="mt-1.5 text-xs text-red-600">
            {fieldErrors.name}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="register-email"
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
            id="register-email"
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
            aria-describedby={
              fieldErrors.email ? "register-email-error" : undefined
            }
            className={`w-full rounded-xl border bg-white py-3 pr-4 pl-10 text-sm text-[#14251C] placeholder:text-[#84998b] outline-none transition focus:ring-3 disabled:cursor-not-allowed disabled:bg-[#f4f7f4] ${
              fieldErrors.email
                ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                : "border-[#cfe0d2] focus:border-[#064B32] focus:ring-[#064B32]/10"
            }`}
          />
        </div>
        {fieldErrors.email && (
          <p id="register-email-error" className="mt-1.5 text-xs text-red-600">
            {fieldErrors.email}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="register-phone"
          className="mb-1.5 block text-sm font-medium text-[#14251C]"
        >
          Phone number
        </label>
        <div className="relative">
          <Phone
            size={17}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#66806d]"
          />
          <input
            id="register-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            disabled={submitting || isRedirecting}
            value={phone}
            onChange={(event) => {
              setPhone(event.target.value);
              clearFieldError("phone");
            }}
            placeholder="+880 1XXX-XXXXXX"
            aria-invalid={Boolean(fieldErrors.phone)}
            aria-describedby={
              fieldErrors.phone ? "register-phone-error" : undefined
            }
            className={`w-full rounded-xl border bg-white py-3 pr-4 pl-10 text-sm text-[#14251C] placeholder:text-[#84998b] outline-none transition focus:ring-3 disabled:cursor-not-allowed disabled:bg-[#f4f7f4] ${
              fieldErrors.phone
                ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                : "border-[#cfe0d2] focus:border-[#064B32] focus:ring-[#064B32]/10"
            }`}
          />
        </div>
        {fieldErrors.phone && (
          <p id="register-phone-error" className="mt-1.5 text-xs text-red-600">
            {fieldErrors.phone}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="register-password"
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
            id="register-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            minLength={8}
            disabled={submitting || isRedirecting}
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              clearFieldError("password");
            }}
            placeholder="Minimum 8 characters"
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password
                ? "register-password-error"
                : "register-password-hint"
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
        {fieldErrors.password ? (
          <p id="register-password-error" className="mt-1.5 text-xs text-red-600">
            {fieldErrors.password}
          </p>
        ) : (
          <p id="register-password-hint" className="mt-1.5 text-xs text-[#66806d]">
            Use at least 8 characters.
          </p>
        )}
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-[#dce8df] bg-[#f7faf7] px-3.5 py-2.5 text-xs leading-5 text-[#42584a]">
        <ShieldCheck size={16} className="mt-0.5 shrink-0 text-[#278443]" />
        <span>
          Public registration creates a <strong>Customer</strong> account only.
        </span>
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
            ? "Creating account..."
            : "Create account"}
      </button>
      </form>
    </div>
  );
}
