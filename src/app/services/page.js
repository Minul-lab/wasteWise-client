import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  Recycle,
  ShieldCheck,
  Truck,
} from "lucide-react";
import CategorySection from "@/components/public/CategorySection";

export const metadata = {
  title: "Services | WasteWise",
  description:
    "Explore WasteWise waste collection services, from pickup requests and scheduled collection to sorting and recycling.",
};

const services = [
  {
    icon: ClipboardList,
    title: "Pickup requests",
    text: "Select available waste categories, estimate quantities and provide your preferred pickup details through a guided request form.",
  },
  {
    icon: Truck,
    title: "Scheduled collection",
    text: "Collection requests are reviewed and assigned to operators who confirm the pickup schedule and record the actual collected weights.",
  },
  {
    icon: Recycle,
    title: "Sorting and recycling",
    text: "Collected materials are recorded and sorted into recyclable and non-recyclable quantities so more waste can find a useful next life.",
  },
];

const highlights = [
  "Active categories managed by the WasteWise admin team",
  "Transparent per-kilogram pricing for every available material",
  "Recorded collection weights, fees and recycling outcomes",
];

export default function ServicesPage() {
  return (
    <main>
      <section className="border-b border-[#dce8df] bg-[#f1f7ef]">
        <div className="mx-auto max-w-7xl px-5 py-14 lg:px-10 lg:py-20">
          <p className="mb-3 text-xs font-bold tracking-[0.18em] text-[#34744a] uppercase">
            WasteWise services
          </p>
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-[#064B32] sm:text-5xl">
            Collection and recycling services
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-[#42584a]">
            Explore the steps that connect your waste pickup to responsible
            material processing, then start a request for the materials you
            need collected.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/dashboard/request-pickup"
              className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-6 py-3.5 font-semibold text-white transition-colors hover:bg-[#0b6241]"
            >
              Request Pickup <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link
              href="/waste-categories"
              className="rounded-full border border-[#9cbaa1] bg-white px-6 py-3.5 font-semibold text-[#064B32] transition-colors hover:bg-[#e2f0df]"
            >
              Browse Categories
            </Link>
          </div>
        </div>
      </section>

      <section
        className="mx-auto max-w-7xl px-5 py-12 lg:px-10 lg:py-16"
        aria-labelledby="services-heading"
      >
        <div className="mb-8 max-w-2xl">
          <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[#34744a] uppercase">
            What we handle
          </p>
          <h2
            id="services-heading"
            className="text-3xl font-bold tracking-tight text-[#064B32] sm:text-4xl"
          >
            From request to responsible recovery
          </h2>
          <p className="mt-3 leading-7 text-[#53665a]">
            Every WasteWise pickup follows the same clear workflow, whether you
            are clearing household recyclables or managing business waste.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {services.map(({ icon: Icon, title, text }, index) => (
            <article
              key={title}
              className="rounded-2xl border border-[#dce8df] bg-white p-6 shadow-sm"
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="inline-flex rounded-xl bg-[#dcefdc] p-3 text-[#064B32]">
                  <Icon size={26} aria-hidden="true" />
                </span>
                <span className="text-xs font-bold text-[#66806d]">
                  0{index + 1}
                </span>
              </div>
              <h3 className="text-xl font-semibold text-[#064B32]">{title}</h3>
              <p className="mt-3 leading-7 text-[#53665a]">{text}</p>
            </article>
          ))}
        </div>

        <div className="mt-8 grid gap-4 rounded-2xl border border-[#dce8df] bg-[#f4f9f3] p-6 sm:grid-cols-3">
          {highlights.map((highlight) => (
            <p
              key={highlight}
              className="flex items-start gap-2.5 text-sm leading-6 text-[#42584a]"
            >
              <ShieldCheck
                size={18}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-[#278443]"
              />
              <span>{highlight}</span>
            </p>
          ))}
        </div>
      </section>

      <section className="border-y border-[#dce8df] bg-[#f7faf7]">
        <CategorySection preview />
      </section>

      <section className="bg-[#064B32]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-12 md:flex-row md:items-center lg:px-10">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-[#a9eb94] uppercase">
              Start a pickup
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Ready to collect your waste responsibly?
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#d3e9d7]">
              Sign in as a customer, choose your materials and preferred pickup
              time, and track every step from approval to recycling.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard/request-pickup"
              className="inline-flex items-center gap-2 rounded-full bg-[#39D900] px-6 py-3 font-semibold text-[#064B32] transition-colors hover:bg-[#63e62c]"
            >
              Request Pickup <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link
              href="/login"
              className="rounded-full border border-white/40 px-6 py-3 font-semibold text-white transition-colors hover:bg-white/10"
            >
              Login
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
