import Link from "next/link";
import AuthShell from "@/components/auth/AuthShell";
import RegisterForm from "./register-form";

export const metadata = {
  title: "Create Account | WasteWise",
  description: "Create a WasteWise customer account to request pickups and track recycling.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      eyebrow="Customer registration"
      title="Create your account"
      description="Sign up for a customer account to schedule waste pickups and follow recycling updates, or continue with Google."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#064B32] underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}
