"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, LogIn, LogOut, Menu, UserPlus } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getDashboardPathForRole } from "@/lib/auth-redirect";
import Brand from "./Brand";

const links = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Waste categories" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending, refetch } = authClient.useSession();
  const [signingOut, setSigningOut] = useState(false);

  const user = session?.user;
  const dashboardHref = getDashboardPathForRole(user?.role);

  const handleSignOut = async (event) => {
    const details = event?.currentTarget?.closest?.("details");
    if (details) details.open = false;

    setSigningOut(true);
    try {
      await authClient.signOut();
      await refetch();
      router.push("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <header className="relative z-10 border-b border-[#dce8df] bg-white">
      <nav aria-label="Main navigation" className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-10">
        <Brand />
        <div className="hidden items-center gap-1 md:flex">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${pathname === href ? "bg-[#e6f2e8] text-[#064B32]" : "text-[#42584a] hover:bg-[#f0f6f0]"}`}>
              {label}
            </Link>
          ))}
        </div>
        <div className="hidden items-center gap-2.5 md:flex">
          {!isPending && user ? (
            <>
              <Link href={dashboardHref} className="inline-flex items-center gap-2 rounded-full border border-[#c9dacd] bg-white px-4 py-2 text-sm font-semibold text-[#064B32] transition hover:bg-[#f0f6f0]">
                <LayoutDashboard size={16} /> Dashboard
              </Link>
              <button type="button" onClick={handleSignOut} disabled={signingOut} className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0b6241] disabled:opacity-60">
                <LogOut size={16} /> {signingOut ? "Signing out..." : "Sign out"}
              </button>
            </>
          ) : (
            <>
              <Link href="/login" aria-current={pathname === "/login" ? "page" : undefined} className="inline-flex items-center gap-1.5 rounded-full border border-[#c9dacd] bg-white px-4 py-2 text-sm font-semibold text-[#064B32] transition hover:bg-[#f0f6f0]">
                <LogIn size={16} /> Sign in
              </Link>
              <Link href="/register" aria-current={pathname === "/register" ? "page" : undefined} className="inline-flex items-center gap-1.5 rounded-full bg-[#064B32] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#0b6241]">
                <UserPlus size={16} /> Sign up
              </Link>
            </>
          )}
        </div>
        <details className="group md:hidden">
          <summary className="flex cursor-pointer list-none items-center rounded-lg border border-[#dce8df] p-2 text-[#064B32]" aria-label="Open navigation menu"><Menu size={22} /></summary>
          <div className="absolute inset-x-0 top-full flex flex-col gap-1 border-b border-[#dce8df] bg-white px-5 py-4 shadow-lg">
            {links.map(({ href, label }) => (
              <Link key={href} href={href} onClick={(event) => { event.currentTarget.closest("details").open = false; }} className="rounded-lg px-3 py-2 font-medium text-[#064B32] hover:bg-[#e6f2e8]">{label}</Link>
            ))}
            {!isPending && user ? (
              <>
                <Link href={dashboardHref} onClick={(event) => { event.currentTarget.closest("details").open = false; }} className="rounded-lg px-3 py-2 font-medium text-[#064B32] hover:bg-[#e6f2e8]">Dashboard</Link>
                <button type="button" onClick={handleSignOut} disabled={signingOut} className="rounded-lg px-3 py-2 text-left font-medium text-[#064B32] hover:bg-[#e6f2e8] disabled:opacity-60">{signingOut ? "Signing out..." : "Sign out"}</button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={(event) => { event.currentTarget.closest("details").open = false; }} className="rounded-lg px-3 py-2 font-medium text-[#064B32] hover:bg-[#e6f2e8]">Sign in</Link>
                <Link href="/register" onClick={(event) => { event.currentTarget.closest("details").open = false; }} className="rounded-lg px-3 py-2 font-medium text-[#064B32] hover:bg-[#e6f2e8]">Sign up</Link>
              </>
            )}
          </div>
        </details>
      </nav>
    </header>
  );
}
