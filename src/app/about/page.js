import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Globe2,
  HandHeart,
  Recycle,
  ShieldCheck,
  Sprout,
  Truck,
} from "lucide-react";

export const metadata = {
  title: "About Us | WasteWise",
  description:
    "Learn about WasteWise, our mission to make waste collection simpler and our commitment to responsible recycling.",
};

const values = [
  {
    icon: ClipboardList,
    title: "Simple collection",
    text: "One guided request captures your materials, pickup address and preferred time so planning a collection takes only a few minutes.",
  },
  {
    icon: ShieldCheck,
    title: "Transparent pricing",
    text: "Category prices per kilogram are shown up front, while final fees are calculated from the actual weights recorded at collection.",
  },
  {
    icon: Recycle,
    title: "Responsible recovery",
    text: "Collected materials are sorted into recyclable and non-recyclable quantities so recycling outcomes can be tracked honestly.",
  },
  {
    icon: HandHeart,
    title: "Community awareness",
    text: "Clear guidance on accepted waste and sorting habits helps households and businesses reduce contamination.",
  },
];

const roles = [
  {
    icon: Sprout,
    title: "Customers",
    text: "Submit pickup requests, review estimated fees, schedule collection and follow each request through payment and recycling.",
  },
  {
    icon: Truck,
    title: "Operators",
    text: "Confirm pickup schedules, record actual collected weights and capture proof photos so every collection is traceable.",
  },
  {
    icon: Globe2,
    title: "Administrators",
    text: "Manage waste categories, service areas and operator accounts, approve requests and monitor platform-wide recycling progress.",
  },
];

export default function AboutPage() {
  return (
    <main>
      <section className="border-b border-[#dce8df] bg-[#f1f7ef]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 md:grid-cols-[1.1fr_0.9fr] lg:px-10 lg:py-20">
          <div>
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#b9d8be] bg-white/80 px-3.5 py-1.5 text-xs font-bold tracking-[0.13em] text-[#286441] uppercase">
              <span className="rounded-full bg-[#39D900] p-1 text-[#064B32]">
                <Sprout size={13} aria-hidden="true" />
              </span>
              About WasteWise
            </p>
            <h1 className="max-w-2xl text-4xl font-bold leading-[1.1] tracking-tight text-[#064B32] sm:text-5xl">
              Smarter waste collection for{" "}
              <span className="text-[#278443]">cleaner communities.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-[#42584a]">
              WasteWise is a smart waste collection and recycling platform that
              connects households and businesses with organized pickups,
              transparent pricing and responsible material recovery.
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

          <div className="relative rounded-[2rem] border border-white/80 bg-white/50 p-2 shadow-lg shadow-[#064B32]/10">
            <Image
              src="/collection-illustration.svg"
              alt="WasteWise collection truck operating in a green landscape"
              width={640}
              height={460}
              priority
              className="h-auto w-full rounded-[1.6rem]"
            />
            <div className="absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-xs font-semibold text-[#064B32] shadow-sm">
              <Recycle size={16} aria-hidden="true" /> Collection to recycling
            </div>
          </div>
        </div>
      </section>

      <section
        className="mx-auto max-w-7xl px-5 py-14 lg:px-10 lg:py-20"
        aria-labelledby="mission-heading"
      >
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[#34744a] uppercase">
              Our mission
            </p>
            <h2
              id="mission-heading"
              className="text-3xl font-bold tracking-tight text-[#064B32] sm:text-4xl"
            >
              Making responsible waste disposal the easy choice.
            </h2>
          </div>
          <div className="space-y-4 leading-7 text-[#53665a]">
            <p>
              Improperly discarded waste pollutes neighborhoods and wastes
              materials that could otherwise be recycled. WasteWise was created
              to remove the friction from proper disposal: customers can see
              which materials are accepted, request a pickup at a convenient
              time and understand how their waste is handled.
            </p>
            <p>
              Behind every request is a clear process. An administrator reviews
              the request and assigns an operator, the operator confirms the
              schedule and records the actual weights at collection, and the
              customer receives a transparent final fee before the collected
              waste is sorted and processed for recycling.
            </p>
            <ul className="grid gap-2.5 pt-2 text-sm text-[#42584a] sm:grid-cols-2">
              {[
                "Active categories managed centrally",
                "Per-kilogram pricing shown up front",
                "Proof of collection for every pickup",
                "Recycling quantities tracked per request",
              ].map((item) => (
                <li key={item} className="flex gap-2">
                  <CheckCircle2
                    size={18}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-[#278443]"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="border-y border-[#dce8df] bg-[#edf5ec]">
        <div className="mx-auto max-w-7xl px-5 py-14 lg:px-10 lg:py-20">
          <div className="mb-8 max-w-2xl">
            <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[#34744a] uppercase">
              What guides us
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-[#064B32] sm:text-4xl">
              Our values
            </h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: Icon, title, text }) => (
              <article
                key={title}
                className="rounded-2xl border border-[#dce8df] bg-white p-6 shadow-sm"
              >
                <span className="mb-5 inline-flex rounded-xl bg-[#dcefdc] p-3 text-[#064B32]">
                  <Icon size={24} aria-hidden="true" />
                </span>
                <h3 className="text-lg font-semibold text-[#064B32]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#53665a]">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 lg:px-10 lg:py-20">
        <div className="mb-8 max-w-2xl">
          <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[#34744a] uppercase">
            One platform, three roles
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-[#064B32] sm:text-4xl">
            How WasteWise works together
          </h2>
          <p className="mt-3 leading-7 text-[#53665a]">
            Customers, operators and administrators each get a focused
            workspace, while every step stays connected to the same collection
            request.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {roles.map(({ icon: Icon, title, text }) => (
            <article
              key={title}
              className="rounded-2xl border border-[#dce8df] bg-white p-6 shadow-sm"
            >
              <span className="mb-5 inline-flex rounded-xl bg-[#dcefdc] p-3 text-[#064B32]">
                <Icon size={24} aria-hidden="true" />
              </span>
              <h3 className="text-xl font-semibold text-[#064B32]">{title}</h3>
              <p className="mt-2 leading-7 text-[#53665a]">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-[#064B32]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-12 md:flex-row md:items-center lg:px-10">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-[#a9eb94] uppercase">
              Join WasteWise
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Let&apos;s make every pickup count.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#d3e9d7]">
              Create a free customer account to request waste pickups, or browse
              the categories we collect before you get started.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-full bg-[#39D900] px-6 py-3 font-semibold text-[#064B32] transition-colors hover:bg-[#63e62c]"
            >
              Create Account <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link
              href="/waste-categories"
              className="rounded-full border border-white/40 px-6 py-3 font-semibold text-white transition-colors hover:bg-white/10"
            >
              Browse Categories
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
