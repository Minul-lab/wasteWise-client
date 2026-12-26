import Link from "next/link";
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
      description="Access your account using your email address and password."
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
      <LoginForm />
    </AuthShell>
  );
}
