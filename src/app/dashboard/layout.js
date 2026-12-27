import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, ensureAuthDbConnection } from "@/lib/auth";
import AccessDeniedView from "@/components/dashboard/AccessDeniedView";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import ChatbotWidget from "@/components/chatbot/ChatbotWidget";

function DashboardGuardFallback() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-[#F7FAF7] px-5 text-sm text-[#53665a]">
      Verifying your account access...
    </div>
  );
}

async function AuthenticatedCustomerShell({ children }) {
  await ensureAuthDbConnection();
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  const role = String(session.user.role || "customer").trim().toLowerCase();

  if (role !== "customer") {
    return (
      <AccessDeniedView
        role={role}
        email={session.user.email || ""}
      />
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
      <CustomerSidebar user={safeUser} />
      <main className="min-w-0 flex-1 px-5 py-7 sm:px-8 lg:px-10 lg:py-9">
        {children}
      </main>
      <ChatbotWidget />
    </div>
  );
}

export default function CustomerDashboardLayout({ children }) {
  return (
    <Suspense fallback={<DashboardGuardFallback />}>
      <AuthenticatedCustomerShell>{children}</AuthenticatedCustomerShell>
    </Suspense>
  );
}
