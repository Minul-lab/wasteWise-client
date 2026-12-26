import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight, BadgeCheck, Banknote, Building2, ClipboardList, Globe2,
  HandHeart, House, Leaf, ListChecks, Recycle, ShieldCheck, Sprout, Truck,
} from "lucide-react";
import HomeCategories from "./home-categories";
import styles from "./home.module.css";

const benefits = [
  { icon: ClipboardList, title: "Simple requests", text: "Bring your pickup details and material estimates together in one place." },
  { icon: ShieldCheck, title: "Clear collection process", text: "Understand each step from approval and scheduling to collection." },
  { icon: HandHeart, title: "Responsible sorting", text: "Support better material recovery through recorded recycling and waste quantities." },
];

const steps = [
  { icon: ClipboardList, title: "Submit a request", text: "Select materials and share your pickup details." },
  { icon: BadgeCheck, title: "Admin approves", text: "The request is reviewed and an operator is assigned." },
  { icon: Truck, title: "Waste is collected", text: "The operator schedules the pickup and records actual weights." },
  { icon: Banknote, title: "Pay the fee", text: "The customer pays the final collection fee." },
  { icon: Recycle, title: "Sort and recycle", text: "Collected materials are sorted and processing is recorded." },
];

export default function Home() {
  return (
    <main>
      <section className={styles.hero}>
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 md:grid-cols-[1fr_1fr] lg:gap-16 lg:px-10 lg:py-20">
          <div className={styles.heroCopy}>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#b9d8be] bg-white/80 px-3.5 py-1.5 text-xs font-bold tracking-[0.13em] text-[#286441] uppercase">
              <span className="rounded-full bg-[#39D900] p-1 text-[#064B32]"><Leaf size={14} /></span> Smart waste collection
            </p>
            <h1 className="max-w-xl text-4xl font-bold leading-[1.08] tracking-[-0.045em] text-[#064B32] sm:text-5xl lg:text-6xl">
              A smarter way to <span className="text-[#278443]">collect and recycle.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-[#42584a] sm:text-lg">
              WasteWise connects households and businesses with organized waste collection, transparent fees and responsible recycling.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/dashboard/request-pickup" className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-6 py-3.5 font-semibold text-white transition-colors hover:bg-[#0b6241] motion-reduce:transition-none">
                Request Waste Pickup <ArrowRight size={19} />
              </Link>
              <Link href="/services" className="rounded-full border border-[#9cbaa1] bg-white px-6 py-3.5 font-semibold text-[#064B32] transition-colors hover:bg-[#e2f0df] motion-reduce:transition-none">
                Explore Services
              </Link>
            </div>
          </div>
          <div className={`${styles.heroArt} relative rounded-[2rem] border border-white/80 bg-white/40 p-2 shadow-lg shadow-[#064B32]/10`}>
            <Image src="/collection-illustration.svg" alt="Waste collection truck in a green landscape" width={640} height={460} priority className="h-auto w-full rounded-[1.6rem]" />
            <div className="absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-xs font-semibold text-[#064B32] shadow-sm sm:bottom-7 sm:left-7">
              <Recycle size={16} /> Collection to recycling
            </div>
          </div>
        </div>
      </section>

      <HomeCategories />

      <section className="border-y border-[#dce8df] bg-[#edf5ec]">
        <div className="mx-auto max-w-7xl px-5 py-14 lg:px-10 lg:py-20">
          <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[#34744a] uppercase">The WasteWise difference</p>
          <h2 className="text-3xl font-bold tracking-tight text-[#064B32] sm:text-4xl">Why choose us?</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {benefits.map(({ icon: Icon, title, text }, index) => (
              <article key={title} style={{ "--index": index }} className={`${styles.card} rounded-2xl border border-[#dce8df] bg-white p-6`}>
                <span className="mb-5 inline-flex rounded-xl bg-[#dcefdc] p-3 text-[#064B32]"><Icon size={25} /></span>
                <h3 className="text-xl font-semibold text-[#064B32]">{title}</h3>
                <p className="mt-2 leading-6 text-[#53665a]">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 lg:px-10 lg:py-20">
        <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[#34744a] uppercase">From request to recovery</p>
        <h2 className="text-3xl font-bold tracking-tight text-[#064B32] sm:text-4xl">How it works</h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <li key={title} style={{ "--index": index }} className={`${styles.card} rounded-2xl border border-[#dce8df] bg-white p-5`}>
              <div className="mb-5 flex items-center justify-between">
                <span className="rounded-xl bg-[#e1efdf] p-3 text-[#064B32]"><Icon size={23} /></span>
                <span className="text-xs font-bold text-[#66806d]">0{index + 1}</span>
              </div>
              <h3 className="font-semibold text-[#064B32]">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#53665a]">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.awareness}>
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-14 md:grid-cols-[1.3fr_0.7fr] lg:px-10 lg:py-20">
          <div>
            <p className="mb-3 text-xs font-bold tracking-[0.18em] text-[#a9eb94] uppercase">Recycling awareness</p>
            <h2 className="max-w-xl text-3xl font-bold tracking-tight text-white sm:text-4xl">Small sorting habits make a difference.</h2>
            <p className="mt-4 max-w-xl leading-7 text-[#d3e9d7]">Keep recyclable materials clean and separate where possible. Reducing contamination helps more collected materials find a useful next life.</p>
          </div>
          <div className={`${styles.rings} flex min-h-44 items-center justify-center rounded-3xl border border-white/15`} aria-hidden="true">
            <span className="rounded-full bg-[#b7eea4] p-6 text-[#064B32] shadow-lg"><Globe2 size={56} strokeWidth={1.4} /></span>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 py-14 md:grid-cols-2 lg:px-10 lg:py-20">
        <article className={`${styles.card} rounded-3xl border border-[#dce8df] bg-[#f1f7ef] p-7 sm:p-9`}>
          <span className="mb-5 inline-flex rounded-xl bg-[#dcefdc] p-3 text-[#064B32]"><House size={25} /></span>
          <h2 className="text-2xl font-bold text-[#064B32]">For homes and businesses</h2>
          <p className="mt-3 leading-7 text-[#53665a]">Whether you are managing household materials or workplace waste, explore the available collection categories before planning a pickup.</p>
          <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#34744a]"><Building2 size={17} /> Collection planning</div>
        </article>
        <article className={`${styles.card} rounded-3xl border border-[#dce8df] bg-white p-7 sm:p-9`}>
          <span className="mb-5 inline-flex rounded-xl bg-[#dcefdc] p-3 text-[#064B32]"><ListChecks size={25} /></span>
          <h2 className="text-2xl font-bold text-[#064B32]">Before your pickup</h2>
          <ul className="mt-3 space-y-2 text-[#53665a]">
            <li className="flex gap-2"><Sprout size={19} className="mt-0.5 shrink-0 text-[#34744a]" /> Separate materials by category.</li>
            <li className="flex gap-2"><Sprout size={19} className="mt-0.5 shrink-0 text-[#34744a]" /> Estimate the weight of each material.</li>
            <li className="flex gap-2"><Sprout size={19} className="mt-0.5 shrink-0 text-[#34744a]" /> Have your pickup address and preferred time ready.</li>
          </ul>
        </article>
      </section>
    </main>
  );
}
