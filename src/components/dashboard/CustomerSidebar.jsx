"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  UserRound,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import UploadedImage from "@/components/upload/UploadedImage";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, ready: true },
  {
    href: "/dashboard/request-pickup",
    label: "Request Pickup",
    icon: PlusCircle,
    ready: true,
  },
  {
    href: "/dashboard/requests",
    label: "My Requests",
    icon: ClipboardList,
    ready: true,
  },
  {
    href: "/dashboard/payments",
    label: "Payments",
    icon: CreditCard,
    ready: true,
  },
  {
    href: "/dashboard/profile",
    label: "Profile",
    icon: UserRound,
    ready: true,
  },
];

function SidebarContent({ user, pathname, onNavigate, onSignOut, signingOut }) {
  const initial = (user?.name || user?.email || "C").charAt(0).toUpperCase();

  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="mb-6 rounded-2xl border border-[#dce8df] bg-[#f4f9f3] p-4">
          <div className="flex items-center gap-3">
            {user?.image ? (
              <UploadedImage
                src={user.image}
                alt={`${user?.name || "Customer"} profile photo`}
                className="h-10 w-10 shrink-0 rounded-xl border border-[#dce8df] object-cover"
              />
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#064B32] text-sm font-bold text-white">
                {initial}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#14251C]">
                {user?.name || "Customer"}
              </p>
              <p className="truncate text-xs text-[#53665a]">{user?.email}</p>
            </div>
          </div>
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#dff3db] px-2.5 py-0.5 text-[11px] font-semibold text-[#064B32]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#39D900]" />
            Customer Account
          </span>
        </div>

        <p className="mb-2 px-3 text-[11px] font-bold tracking-[0.16em] text-[#66806d] uppercase">
          Dashboard
        </p>

        <nav aria-label="Customer dashboard navigation" className="space-y-1">
          {navItems.map(({ href, label, icon: Icon, ready }) => {
            const isActive =
              pathname === href ||
              (href !== "/dashboard" && pathname.startsWith(`${href}/`));
            return (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-[#064B32] text-white shadow-sm"
                    : "text-[#354c3e] hover:bg-[#edf5ec] hover:text-[#064B32]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon size={18} className="shrink-0" />
                  {label}
                </span>
                {!ready && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-[#e6f0e5] text-[#4c6b54]"
                    }`}
                  >
                    Soon
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-8 border-t border-[#e3ebe4] pt-4">
        <button
          type="button"
          onClick={onSignOut}
          disabled={signingOut}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-[#53665a] transition hover:bg-red-50 hover:text-red-700 disabled:opacity-60"
        >
          <LogOut size={18} className="shrink-0" />
          {signingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </div>
  );
}

export default function CustomerSidebar({ user }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setMobileOpen(false);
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
    <>
      <div className="flex items-center justify-between border-b border-[#dce8df] bg-white px-5 py-3 lg:hidden">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-[#34744a] uppercase">
            Customer Portal
          </p>
          <p className="text-sm font-bold text-[#064B32]">
            {user?.name || "Dashboard"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open dashboard menu"
          className="inline-flex items-center gap-2 rounded-xl border border-[#dce8df] bg-[#f7faf7] px-3 py-2 text-sm font-medium text-[#064B32]"
        >
          <Menu size={18} />
          Menu
        </button>
      </div>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Customer dashboard menu"
        >
          <button
            type="button"
            aria-label="Close dashboard menu"
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-bold text-[#064B32]">
                Customer Menu
              </span>
              <button
                type="button"
                aria-label="Close dashboard menu"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-[#53665a] hover:bg-[#edf5ec]"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <SidebarContent
                user={user}
                pathname={pathname}
                onNavigate={() => setMobileOpen(false)}
                onSignOut={handleSignOut}
                signingOut={signingOut}
              />
            </div>
          </aside>
        </div>
      )}

      <aside className="hidden w-68 shrink-0 border-r border-[#dce8df] bg-white p-5 lg:block">
        <div className="sticky top-6">
          <SidebarContent
            user={user}
            pathname={pathname}
            onSignOut={handleSignOut}
            signingOut={signingOut}
          />
        </div>
      </aside>
    </>
  );
}
