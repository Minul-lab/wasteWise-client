import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Loader2 } from "lucide-react";
import { auth, ensureAuthDbConnection } from "@/lib/auth";
import { getDashboardPathForRole } from "@/lib/auth-redirect";

export const metadata = {
  title: "Redirecting | WasteWise",
  description: "Redirecting you to your WasteWise dashboard.",
};

function RedirectFallback() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-[#F7FAF7] px-5">
      <div className="flex flex-col items-center gap-3 text-center">
        <Loader2 size={26} className="animate-spin text-[#064B32]" />
        <p className="text-sm text-[#53665a]">Finishing sign-in...</p>
      </div>
    </div>
  );
}

async function RoleRedirect() {
  await ensureAuthDbConnection();

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login?error=session");
  }

  const role = String(session.user.role || "customer").trim().toLowerCase();

  if (session.user.isActive === false) {
    redirect("/login?error=deactivated");
  }

  redirect(getDashboardPathForRole(role));
}

export default function AuthRedirectPage() {
  return (
    <Suspense fallback={<RedirectFallback />}>
      <RoleRedirect />
    </Suspense>
  );
}
