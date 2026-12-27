"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  UserPlus,
  UserRound,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  formatRoleLabel,
  getDashboardPathForRole,
  getProfilePathForRole,
} from "@/lib/auth-redirect";
import UploadedImage from "@/components/upload/UploadedImage";
import NotificationBell from "@/components/notifications/NotificationBell";
import Brand from "./Brand";
import ThemeToggle from "./ThemeToggle";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Categories" },
];

const navLinkClass =
  "rounded-full px-4 py-2 text-sm font-medium transition";
const loginButtonClass =
  "inline-flex items-center gap-1.5 rounded-full border border-[#c9dacd] bg-white px-4 py-2 text-sm font-semibold text-[#064B32] transition hover:bg-[#f0f6f0]";
const registerButtonClass =
  "inline-flex items-center gap-1.5 rounded-full bg-[#064B32] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#0b6241]";

function UserAvatar({ user, className = "h-9 w-9", textClassName = "text-sm" }) {
  const name = user?.name || user?.email || "WasteWise user";
  const initial = name.charAt(0).toUpperCase();

  if (user?.image) {
    return (
      <UploadedImage
        src={user.image}
        alt={`${name} profile photo`}
        className={`${className} shrink-0 rounded-full border border-[#c9dacd] object-cover`}
        placeholderClassName={`${className} shrink-0 rounded-full`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${className} ${textClassName} inline-flex shrink-0 items-center justify-center rounded-full bg-[#064B32] font-bold text-white`}
    >
      {initial}
    </span>
  );
}

function UserSummary({ user }) {
  const name = user?.name || user?.email || "WasteWise user";
  return (
    <div className="flex items-center gap-3">
      <UserAvatar user={user} className="h-10 w-10" textClassName="text-base" />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-[#14251C]">{name}</p>
        {user?.email && (
          <p className="truncate text-xs text-[#53665a]">{user.email}</p>
        )}
        <span className="mt-1 inline-flex rounded-full bg-[#dff3db] px-2 py-0.5 text-[10px] font-semibold text-[#064B32]">
          {formatRoleLabel(user?.role)}
        </span>
      </div>
    </div>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending, refetch } = authClient.useSession();
  const [signingOut, setSigningOut] = useState(false);
  const profileMenuRef = useRef(null);
  const mobileMenuRef = useRef(null);

  const user = session?.user;
  const dashboardHref = getDashboardPathForRole(user?.role);
  const profileHref = getProfilePathForRole(user?.role);

  const closeMenus = () => {
    if (profileMenuRef.current) profileMenuRef.current.open = false;
    if (mobileMenuRef.current) mobileMenuRef.current.open = false;
  };

  useEffect(() => {
    function handlePointerDown(event) {
      const profileMenu = profileMenuRef.current;
      if (profileMenu?.open && !profileMenu.contains(event.target)) {
        profileMenu.open = false;
      }

      const mobileMenu = mobileMenuRef.current;
      if (mobileMenu?.open && !mobileMenu.contains(event.target)) {
        mobileMenu.open = false;
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") closeMenus();
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    closeMenus();
  }, [pathname]);

  const handleSignOut = async () => {
    closeMenus();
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
    <header className="relative z-20 border-b border-[#dce8df] bg-white">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-10"
      >
        <Brand />

        <div className="hidden items-center gap-1 md:flex">
          {links.map(({ href, label }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`${navLinkClass} ${isActive ? "bg-[#e6f2e8] text-[#064B32]" : "text-[#42584a] hover:bg-[#f0f6f0]"}`}
              >
                {label}
              </Link>
            );
          })}
        </div>

        <div className="ml-auto flex items-center gap-2 md:gap-2.5">
          <ThemeToggle />
          {!isPending && user && (
            <NotificationBell
              key={user.id || user.email || "account"}
              user={user}
            />
          )}

          <div className="hidden items-center gap-2.5 md:flex">
          {isPending ? (
            <span className="inline-flex items-center rounded-full border border-[#dce8df] bg-[#f7faf7] px-4 py-2 text-sm text-[#53665a]">
              Checking session...
            </span>
          ) : user ? (
            <>
              <Link
                href={dashboardHref}
                aria-current={pathname === dashboardHref ? "page" : undefined}
                className="inline-flex items-center gap-2 rounded-full border border-[#c9dacd] bg-white px-4 py-2 text-sm font-semibold text-[#064B32] transition hover:bg-[#f0f6f0]"
              >
                <LayoutDashboard size={16} aria-hidden="true" /> Dashboard
              </Link>

              <details ref={profileMenuRef} className="group relative">
                <summary
                  aria-label={`Open profile menu for ${user.name || user.email || "your account"}`}
                  className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-[#c9dacd] bg-white py-1.5 pr-3 pl-1.5 text-sm font-semibold text-[#064B32] transition hover:bg-[#f0f6f0] [&::-webkit-details-marker]:hidden"
                >
                  <UserAvatar user={user} />
                  <span className="max-w-32 truncate">
                    {user.name || "Account"}
                  </span>
                  <ChevronDown
                    size={15}
                    aria-hidden="true"
                    className="shrink-0 transition group-open:rotate-180"
                  />
                </summary>

                <div className="absolute right-0 z-30 mt-2 w-68 overflow-hidden rounded-2xl border border-[#dce8df] bg-white p-2 shadow-xl">
                  <div className="rounded-xl bg-[#f4f9f3] px-3 py-3">
                    <UserSummary user={user} />
                  </div>
                  <div className="mt-1.5 flex flex-col">
                    <Link
                      href={profileHref}
                      onClick={closeMenus}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-[#14251C] transition hover:bg-[#e6f2e8] hover:text-[#064B32]"
                    >
                      <UserRound
                        size={17}
                        aria-hidden="true"
                        className="text-[#064B32]"
                      />
                      Profile
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      disabled={signingOut}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#14251C] transition hover:bg-[#fdecec] hover:text-red-700 disabled:opacity-60"
                    >
                      <LogOut
                        size={17}
                        aria-hidden="true"
                        className="text-[#064B32]"
                      />
                      {signingOut ? "Logging out..." : "Logout"}
                    </button>
                  </div>
                </div>
              </details>
            </>
          ) : (
            <>
              <Link
                href="/login"
                aria-current={pathname === "/login" ? "page" : undefined}
                className={loginButtonClass}
              >
                <LogIn size={16} aria-hidden="true" /> Login
              </Link>
              <Link
                href="/register"
                aria-current={pathname === "/register" ? "page" : undefined}
                className={registerButtonClass}
              >
                <UserPlus size={16} aria-hidden="true" /> Register
              </Link>
            </>
          )}
        </div>

        <details ref={mobileMenuRef} className="group md:hidden">
          <summary
            className="flex cursor-pointer list-none items-center rounded-lg border border-[#dce8df] p-2 text-[#064B32] [&::-webkit-details-marker]:hidden"
            aria-label="Open navigation menu"
          >
            <Menu size={22} aria-hidden="true" />
          </summary>
          <div className="absolute inset-x-0 top-full flex max-h-[calc(100vh-4.5rem)] flex-col gap-1 overflow-y-auto border-b border-[#dce8df] bg-white px-5 py-4 shadow-lg">
            {links.map(({ href, label }) => {
              const isActive = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={closeMenus}
                  aria-current={isActive ? "page" : undefined}
                  className={`rounded-lg px-3 py-2 font-medium transition ${isActive ? "bg-[#e6f2e8] text-[#064B32]" : "text-[#064B32] hover:bg-[#e6f2e8]"}`}
                >
                  {label}
                </Link>
              );
            })}

            <div className="mt-3 border-t border-[#e5ede6] pt-3">
              {isPending ? (
                <p className="px-3 py-2 text-sm text-[#53665a]">
                  Checking session...
                </p>
              ) : user ? (
                <>
                  <div className="rounded-xl bg-[#f4f9f3] px-3 py-3">
                    <UserSummary user={user} />
                  </div>
                  <Link
                    href={dashboardHref}
                    onClick={closeMenus}
                    className="mt-2 flex items-center gap-2.5 rounded-lg px-3 py-2 font-medium text-[#064B32] hover:bg-[#e6f2e8]"
                  >
                    <LayoutDashboard size={17} aria-hidden="true" /> Dashboard
                  </Link>
                  <Link
                    href={profileHref}
                    onClick={closeMenus}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 font-medium text-[#064B32] hover:bg-[#e6f2e8]"
                  >
                    <UserRound size={17} aria-hidden="true" /> Profile
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left font-medium text-[#064B32] hover:bg-[#e6f2e8] disabled:opacity-60"
                  >
                    <LogOut size={17} aria-hidden="true" />
                    {signingOut ? "Logging out..." : "Logout"}
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-2 px-1">
                  <Link
                    href="/login"
                    onClick={closeMenus}
                    className={`${loginButtonClass} justify-center`}
                  >
                    <LogIn size={16} aria-hidden="true" /> Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={closeMenus}
                    className={`${registerButtonClass} justify-center`}
                  >
                    <UserPlus size={16} aria-hidden="true" /> Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </details>
        </div>
      </nav>
    </header>
  );
}
