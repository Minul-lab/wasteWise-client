import Link from "next/link";
import { ArrowRight, Home, Recycle } from "lucide-react";

export const metadata = {
  title: "Page Not Found | WasteWise",
  description: "The WasteWise page you are looking for could not be found.",
};

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#F7FAF7] px-5 py-14">
      <section className="w-full max-w-xl rounded-3xl border border-[#dce8df] bg-white p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e3f5e0] text-[#064B32]">
          <Recycle size={28} />
        </div>

        <p className="mt-5 text-xs font-bold tracking-[0.16em] text-[#34744a] uppercase">
          404 · Page not found
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#064B32] sm:text-3xl">
          This page is out of collection range
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#53665a]">
          The page you are looking for does not exist, may have been moved, or
          the link may be incorrect. Let&apos;s get you back on route.
        </p>

        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#064B32] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b6241]"
          >
            <Home size={16} />
            Back to Home
          </Link>
          <Link
            href="/services"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#cfe0d2] bg-white px-5 py-2.5 text-sm font-semibold text-[#064B32] transition hover:bg-[#edf5ec]"
          >
            Explore Services
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </main>
  );
}
