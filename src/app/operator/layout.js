import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, ensureAuthDbConnection } from "@/lib/auth";
import AccessDeniedView from "@/components/dashboard/AccessDeniedView";
import OperatorSidebar from "@/components/dashboard/OperatorSidebar";

function OperatorGuardFallback() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-[#F7FAF7] px-5 text-sm text-[#53665a]">
      Verifying operator access...
    </div>
  );
}

async function AuthenticatedOperatorShell({ children }) {
  await ensureAuthDbConnection();
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  const role = String(session.user.role || "customer").trim().toLowerCase();

  if (role !== "operator" || session.user.isActive === false) {
    return (
      <AccessDeniedView role={role} email={session.user.email || ""} />
    );
  }

  const safeUser = {
    id: String(session.user.id || ""),
    name: session.user.name || "",
    email: session.user.email || "",
    image: session.user.image || "",
    role,
  };

  return (
    <div className="flex min-h-[calc(100vh-4.5rem)] flex-col bg-[#F7FAF7] lg:flex-row">
      <OperatorSidebar user={safeUser} />
      <main className="min-w-0 flex-1 px-5 py-7 sm:px-8 lg:px-10 lg:py-9">
        {children}
      </main>
    </div>
  );
}

export default function OperatorDashboardLayout({ children }) {
  return (
    <Suspense fallback={<OperatorGuardFallback />}>
      <AuthenticatedOperatorShell>{children}</AuthenticatedOperatorShell>
    </Suspense>
  );
}
