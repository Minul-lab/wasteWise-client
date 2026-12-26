import Image from "next/image";
import Link from "next/link";
import { Leaf } from "lucide-react";

export default function AuthShell({
  eyebrow,
  title,
  description,
  children,
  footer,
}) {
  return (
    <main className="relative overflow-hidden bg-[#F7FAF7] px-5 py-12 text-[#14251C] sm:py-16 lg:px-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-[#39D900]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-0 h-80 w-80 rounded-full bg-[#064B32]/8 blur-3xl"
      />

      <div className="relative mx-auto max-w-md">
        <div className="rounded-3xl border border-[#dce8df] bg-white p-7 shadow-xl shadow-[#064B32]/8 sm:p-9">
          <div className="mb-7 text-center">
            <Link
              href="/"
              className="mx-auto mb-4 inline-flex overflow-hidden rounded-2xl bg-[#073b29] p-1 shadow-sm"
              aria-label="WasteWise home"
            >
              <Image
                src="/wastewise-logo.webp"
                alt="WasteWise logo"
                width={66}
                height={44}
                className="h-11 w-[66px] rounded-xl object-cover"
                priority
              />
            </Link>

            {eyebrow && (
              <p className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#b9d8be] bg-[#f1f7ef] px-3 py-1 text-[11px] font-bold tracking-[0.14em] text-[#286441] uppercase">
                <Leaf size={12} className="text-[#278443]" />
                {eyebrow}
              </p>
            )}

            <h1 className="text-2xl font-bold tracking-tight text-[#064B32] sm:text-3xl">
              {title}
            </h1>

            {description && (
              <p className="mt-2 text-sm leading-6 text-[#53665a]">
                {description}
              </p>
            )}
          </div>

          {children}

          {footer && (
            <div className="mt-6 border-t border-[#e3ebe4] pt-5 text-center text-sm text-[#53665a]">
              {footer}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
