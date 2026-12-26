"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, UserRound } from "lucide-react";
import Brand from "./Brand";

const links = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Waste categories" },
];

export default function Navbar() {
  const pathname = usePathname();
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
        <Link href="/auth-test" className="hidden items-center gap-2 rounded-full bg-[#064B32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0b6241] md:inline-flex">
          <UserRound size={17} /> Account
        </Link>
        <details className="group md:hidden">
          <summary className="flex cursor-pointer list-none items-center rounded-lg border border-[#dce8df] p-2 text-[#064B32]" aria-label="Open navigation menu"><Menu size={22} /></summary>
          <div className="absolute inset-x-0 top-full flex flex-col gap-1 border-b border-[#dce8df] bg-white px-5 py-4 shadow-lg">
            {links.map(({ href, label }) => (
              <Link key={href} href={href} onClick={(event) => { event.currentTarget.closest("details").open = false; }} className="rounded-lg px-3 py-2 font-medium text-[#064B32] hover:bg-[#e6f2e8]">{label}</Link>
            ))}
            <Link href="/auth-test" onClick={(event) => { event.currentTarget.closest("details").open = false; }} className="rounded-lg px-3 py-2 font-medium text-[#064B32] hover:bg-[#e6f2e8]">Account</Link>
          </div>
        </details>
      </nav>
    </header>
  );
}
