import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CategorySection from "@/components/public/CategorySection";

export const metadata = {
  title: "Waste Categories | WasteWise",
  description:
    "Browse active WasteWise waste categories, accepted waste examples and collection prices per kilogram.",
};

export default function WasteCategoriesPage() {
  return (
    <main>
      <section className="border-b border-[#dce8df] bg-[#f1f7ef]">
        <div className="mx-auto max-w-7xl px-5 py-14 lg:px-10 lg:py-20">
          <p className="mb-3 text-xs font-bold tracking-[0.18em] text-[#34744a] uppercase">
            Materials directory
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-[#064B32] sm:text-5xl">
            Waste categories
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-[#42584a]">
            Browse the active categories available for pickup through WasteWise.
            Open any category to see examples of accepted waste and the current
            collection price per kilogram.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/dashboard/request-pickup"
              className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-6 py-3.5 font-semibold text-white transition-colors hover:bg-[#0b6241]"
            >
              Request Pickup <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link
              href="/services"
              className="rounded-full border border-[#9cbaa1] bg-white px-6 py-3.5 font-semibold text-[#064B32] transition-colors hover:bg-[#e2f0df]"
            >
              Explore Services
            </Link>
          </div>
        </div>
      </section>
      <CategorySection />
    </main>
  );
}
