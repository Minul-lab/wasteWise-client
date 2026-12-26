import Link from "next/link";
import { ArrowRight, ClipboardList, Truck, Recycle } from "lucide-react";

export const metadata = { title: "Services | WasteWise" };

const services = [
  { icon: ClipboardList, title: "Pickup requests", text: "Select available waste categories, estimate quantities and provide your preferred pickup details." },
  { icon: Truck, title: "Scheduled collection", text: "Collection requests are reviewed and assigned to operators who confirm the pickup schedule." },
  { icon: Recycle, title: "Sorting and recycling", text: "Collected materials are recorded and sorted into recyclable and non-recyclable quantities." },
];

export default function ServicesPage() {
  return (
    <main>
      <section className="border-b border-[#dce8df] bg-[#f1f7ef]">
        <div className="mx-auto max-w-7xl px-5 py-14 lg:px-10 lg:py-20">
          <p className="mb-3 text-xs font-bold tracking-[0.18em] text-[#34744a] uppercase">WasteWise services</p>
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-[#064B32] sm:text-5xl">Collection and recycling services</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-[#42584a]">Explore the steps that connect your waste pickup to responsible material processing.</p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-12 lg:px-10 lg:py-16">
        <div className="grid gap-5 md:grid-cols-3">
          {services.map(({ icon: Icon, title, text }) => (
            <article key={title} className="rounded-2xl border border-[#dce8df] bg-white p-6 shadow-sm">
              <span className="mb-5 inline-flex rounded-xl bg-[#dcefdc] p-3 text-[#064B32]"><Icon size={26} /></span>
              <h2 className="text-xl font-semibold text-[#064B32]">{title}</h2>
              <p className="mt-3 leading-7 text-[#53665a]">{text}</p>
            </article>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/waste-categories" className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-6 py-3 font-semibold text-white hover:bg-[#0b6241]">Browse categories <ArrowRight size={18} /></Link>
          <Link href="/auth-test" className="rounded-full border border-[#9cbaa1] px-6 py-3 font-semibold text-[#064B32] hover:bg-[#e2f0df]">Account</Link>
        </div>
      </section>
    </main>
  );
}
