import { Suspense } from "react";
import { headers } from "next/headers";
import { auth, ensureAuthDbConnection } from "@/lib/auth";
import CustomerProfileView from "./customer-profile-view";

export const metadata = {
  title: "My Profile | WasteWise",
  description: "View and update your WasteWise customer profile.",
};

function ProfileLoadingFallback() {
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

async function ProfileLoader() {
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
    role: String(user?.role || "customer").trim().toLowerCase(),
    createdAt: user?.createdAt ? String(user.createdAt) : null,
  };

  return <CustomerProfileView initialProfile={initialProfile} />;
}

export default function CustomerProfilePage() {
  return (
    <Suspense fallback={<ProfileLoadingFallback />}>
      <ProfileLoader />
    </Suspense>
  );
}
