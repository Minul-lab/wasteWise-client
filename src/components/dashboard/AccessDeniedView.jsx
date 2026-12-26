"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, LogOut, ShieldAlert } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { formatRoleLabel } from "@/lib/auth-redirect";

export default function AccessDeniedView({ role, email }) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const roleLabel = formatRoleLabel(role);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await authClient.signOut();
      router.replace("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#F7FAF7] px-5 py-16 text-[#14251C]">
      <div className="w-full max-w-lg rounded-3xl border border-[#dce8df] bg-white p-8 text-center shadow-lg shadow-[#064B32]/6">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <ShieldAlert size={28} />
        </div>

        <p className="text-xs font-bold tracking-[0.16em] text-red-600 uppercase">
          Access Denied
        </p>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#064B32]">
          Customer access required
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#53665a]">
          You are currently signed in
          {email ? (
            <>
              {" "}
              as <span className="font-semibold text-[#14251C]">{email}</span>
            </>
          ) : null}{" "}
          with the <span className="font-semibold text-[#064B32]">{roleLabel}</span>{" "}
          role. Only Customer accounts can access the Customer Dashboard.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b6241]"
          >
            <ArrowLeft size={16} />
            Back to home
          </Link>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="inline-flex items-center gap-2 rounded-full border border-[#c9dacd] bg-white px-5 py-2.5 text-sm font-semibold text-[#064B32] transition hover:bg-[#f1f7ef] disabled:opacity-60"
          >
            <LogOut size={16} />
            {signingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </div>
    </main>
  );
}
