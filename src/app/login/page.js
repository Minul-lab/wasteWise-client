import { Suspense } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "./login-form";

export const metadata = {
  title: "Sign In | WasteWise",
  description: "Sign in to your WasteWise account to manage waste collection and recycling.",
};

export default function LoginPage() {
  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to WasteWise"
      description="Access your account using your email address and password, or continue with Google."
      footer={
        <>
          New to WasteWise?{" "}
          <Link
            href="/register"
            className="font-semibold text-[#064B32] underline-offset-4 hover:underline"
          >
            Create a customer account
          </Link>
        </>
      }
    >
      <Suspense
        fallback={
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-[#53665a]">
            <Loader2 size={18} className="animate-spin text-[#064B32]" />
            Loading sign-in...
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
