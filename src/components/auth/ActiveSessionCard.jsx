"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CheckCircle2, LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  formatRoleLabel,
  getDashboardPathForRole,
} from "@/lib/auth-redirect";

export default function ActiveSessionCard({ user, onSignedOut }) {
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");

  const dashboardPath = getDashboardPathForRole(user?.role);
  const roleLabel = formatRoleLabel(user?.role);

  const handleSignOut = async () => {
    setSigningOut(true);
    setError("");

    try {
      const result = await authClient.signOut();

      if (result.error) {
        setError(result.error.message || "Could not sign out right now.");
        return;
      }

      if (onSignedOut) {
        await onSignedOut();
      }
    } catch (err) {
      setError(err.message || "Could not sign out right now.");
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="space-y-5">
      <div
        role="status"
        className="rounded-2xl border border-[#b9d8be] bg-[#f1f7ef] p-5"
      >
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#064B32]">
          <CheckCircle2 size={18} className="shrink-0 text-[#278443]" />
          You are already signed in
        </div>

        <dl className="space-y-2 text-sm">
          <div>
            <dt className="text-xs font-medium text-[#53665a]">Name</dt>
            <dd className="font-semibold text-[#14251C]">
              {user?.name || "WasteWise User"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#53665a]">Email</dt>
            <dd className="font-medium text-[#14251C]">{user?.email}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#53665a]">Account role</dt>
            <dd className="font-semibold text-[#064B32]">{roleLabel}</dd>
          </div>
        </dl>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <div className="space-y-2.5">
        <Link
          href={dashboardPath}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#064B32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0b6241]"
        >
          Go to {roleLabel} Dashboard
          <ArrowRight size={17} />
        </Link>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#c9dacd] bg-white px-5 py-3 text-sm font-semibold text-[#064B32] transition hover:bg-[#f1f7ef] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LogOut size={16} />
          {signingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </div>
  );
}
