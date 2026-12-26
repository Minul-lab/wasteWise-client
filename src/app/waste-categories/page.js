import CategorySection from "@/components/public/CategorySection";

export const metadata = { title: "Waste Categories | WasteWise" };

export default function WasteCategoriesPage() {
  return (
    <main>
      <section className="border-b border-[#dce8df] bg-[#f1f7ef]">
        <div className="mx-auto max-w-7xl px-5 py-14 lg:px-10 lg:py-20">
          <p className="mb-3 text-xs font-bold tracking-[0.18em] text-[#34744a] uppercase">Materials directory</p>
          <h1 className="text-4xl font-bold tracking-tight text-[#064B32] sm:text-5xl">Waste categories</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-[#42584a]">Browse the active categories available for pickup through WasteWise.</p>
        </div>
      </section>
      <CategorySection />
    </main>
  );
}
