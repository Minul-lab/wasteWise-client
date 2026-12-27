import { Suspense } from "react";
import { headers } from "next/headers";
import { auth, ensureAuthDbConnection } from "@/lib/auth";
import ProfileView from "@/components/profile/ProfileView";

export const metadata = {
  title: "My Profile | WasteWise Operator",
  description: "View and update your WasteWise operator profile.",
};

function OperatorProfileLoadingFallback() {
  return (
    <div
      className="mx-auto max-w-3xl space-y-5"
      aria-busy="true"
      aria-label="Loading profile"
    >
      <div className="h-16 w-2/3 animate-pulse rounded-2xl bg-white" />
      <div className="h-80 animate-pulse rounded-3xl border border-[#dce8df] bg-white" />
    </div>
  );
}

async function OperatorProfileLoader() {
  await ensureAuthDbConnection();
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const user = session?.user;

  const initialProfile = {
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    image: user?.image || "",
    role: String(user?.role || "operator").trim().toLowerCase(),
    createdAt: user?.createdAt ? String(user.createdAt) : null,
  };

  return (
    <ProfileView
      initialProfile={initialProfile}
      portalLabel="Operator Portal"
      description="View your account details and update your name, phone number, and profile photo."
    />
  );
}

export default function OperatorProfilePage() {
  return (
    <Suspense fallback={<OperatorProfileLoadingFallback />}>
      <OperatorProfileLoader />
    </Suspense>
  );
}
