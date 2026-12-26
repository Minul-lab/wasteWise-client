"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Layers3, RefreshCw } from "lucide-react";
import { publicApiUrl } from "@/lib/public-api";

function CategoryCard({ category }) {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <article className="overflow-hidden rounded-2xl border border-[#dce8df] bg-white shadow-sm">
      <div className="flex h-40 items-center justify-center bg-[#e6f2e5] text-[#43875b]">
        {category.image && !imageFailed ? (
          // Category images come from the existing API and may use different hosts.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={category.image} alt="" className="h-full w-full object-cover" onError={() => setImageFailed(true)} />
        ) : <Layers3 size={45} strokeWidth={1.3} aria-hidden="true" />}
      </div>
      <div className="p-5">
        <h3 className="text-xl font-semibold text-[#064B32]">{category.name}</h3>
        {category.description && <p className="mt-2 text-sm leading-6 text-[#53665a]">{category.description}</p>}
        {typeof category.pricePerKg === "number" && (
          <p className="mt-4 text-sm font-semibold text-[#286441]">${category.pricePerKg.toFixed(2)} / kg</p>
        )}
      </div>
    </article>
  );
}

export default function CategorySection({ preview = false }) {
  const [categories, setCategories] = useState([]);
  const [state, setState] = useState("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function loadCategories() {
      try {
        const response = await fetch(publicApiUrl("/api/v1/categories"), { signal: controller.signal, cache: "no-store" });
        if (!response.ok) throw new Error("Unable to load categories.");
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error("Unexpected category response.");
        setCategories(data);
        setState("ready");
      } catch (error) {
        if (error.name !== "AbortError") setState("error");
      }
    }
    loadCategories();
    return () => controller.abort();
  }, [attempt]);

  const visible = preview ? categories.slice(0, 3) : categories;
  return (
    <section className="mx-auto max-w-7xl px-5 py-12 lg:px-10 lg:py-16" aria-labelledby="category-heading">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[#34744a] uppercase">Collection directory</p>
          <h2 id="category-heading" className="text-3xl font-bold tracking-tight text-[#064B32] sm:text-4xl">{preview ? "Explore waste categories" : "Available waste categories"}</h2>
          <p className="mt-2 max-w-xl leading-7 text-[#53665a]">Discover the materials currently available for collection and their prices per kilogram.</p>
        </div>
        {preview && <Link href="/waste-categories" className="inline-flex items-center gap-2 font-semibold text-[#064B32] hover:underline">View all categories <ArrowRight size={18} /></Link>}
      </div>
      <div aria-live="polite">
        {state === "loading" && <p className="rounded-xl bg-[#e6f2e5] p-5 text-[#42584a]">Loading categories…</p>}
        {state === "error" && (
          <div className="rounded-xl border border-[#dce8df] bg-white p-5 text-[#42584a]">
            <p>Categories could not be loaded. Please try again.</p>
            <button type="button" onClick={() => { setState("loading"); setAttempt((value) => value + 1); }} className="mt-3 inline-flex items-center gap-2 font-semibold text-[#064B32] hover:underline"><RefreshCw size={16} /> Retry</button>
          </div>
        )}
        {state === "ready" && (visible.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((category) => <CategoryCard key={category._id} category={category} />)}
          </div>
        ) : <p className="rounded-xl bg-[#e6f2e5] p-5 text-[#42584a]">No active waste categories are available yet.</p>)}
      </div>
    </section>
  );
}
