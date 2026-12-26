import Link from "next/link";
import Brand from "./Brand";

export default function Footer() {
  return (
    <footer className="border-t border-[#dce8df] bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:grid-cols-[1fr_auto] lg:px-10">
        <div>
          <Brand />
          <p className="mt-3 max-w-sm text-sm leading-6 text-[#53665a]">WasteWise connects waste collection with responsible sorting and recycling.</p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-[#064B32]">
          <Link href="/">Home</Link>
          <Link href="/services">Services</Link>
          <Link href="/waste-categories">Waste categories</Link>
          <Link href="/login">Sign in</Link>
          <Link href="/register">Sign up</Link>
        </div>
      </div>
      <div className="border-t border-[#e3ebe4] px-5 py-4 text-center text-xs text-[#53665a]">WasteWise · Smart Waste Collection & Recycling</div>
    </footer>
  );
}
