"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Layers3, RefreshCw, X } from "lucide-react";
import { publicApiUrl } from "@/lib/public-api";
import styles from "./home.module.css";

function CategoryImage({ category }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="flex h-44 items-center justify-center overflow-hidden bg-[#e1efdf] text-[#398352]">
      {category.image && !failed ? (
        // Images may be hosted on different domains supplied by the category API.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={category.image} alt="" className="h-full w-full object-cover" onError={() => setFailed(true)} />
      ) : <Layers3 size={48} strokeWidth={1.3} aria-hidden="true" />}
    </div>
  );
}

export default function HomeCategories() {
  const [categories, setCategories] = useState([]);
  const [state, setState] = useState("loading");
  const [attempt, setAttempt] = useState(0);
  const [selected, setSelected] = useState(null);
  const dialog = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(publicApiUrl("/api/v1/categories"), {
          signal: controller.signal, cache: "no-store",
        });
        if (!response.ok) throw new Error("Category request failed.");
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error("Unexpected category response.");
        setCategories(data.filter((category) => category.isActive !== false));
        setState("ready");
      } catch (error) {
        if (error.name !== "AbortError") setState("error");
      }
    }
    load();
    return () => controller.abort();
  }, [attempt]);

  function openCategory(event, category) {
    event.preventDefault();
    setSelected(category);
    dialog.current?.showModal();
  }

  return (
    <section className="mx-auto max-w-7xl px-5 py-14 lg:px-10 lg:py-20" aria-labelledby="home-categories">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[#34744a] uppercase">Materials directory</p>
          <h2 id="home-categories" className="text-3xl font-bold tracking-tight text-[#064B32] sm:text-4xl">Explore waste categories</h2>
          <p className="mt-3 max-w-xl leading-7 text-[#53665a]">See which materials are currently available for collection.</p>
        </div>
        <Link href="/waste-categories" className="inline-flex items-center gap-2 font-semibold text-[#064B32] hover:underline">
          View all categories <ArrowRight size={18} />
        </Link>
      </div>
      <div aria-live="polite">
        {state === "loading" && <p className="rounded-xl bg-[#e6f2e5] p-5 text-[#42584a]">Loading categories…</p>}
        {state === "error" && (
          <div className="rounded-xl border border-[#dce8df] bg-white p-5 text-[#42584a]">
            <p>Categories could not be loaded.</p>
            <button type="button" onClick={() => { setState("loading"); setAttempt((value) => value + 1); }} className="mt-3 inline-flex items-center gap-2 font-semibold text-[#064B32] hover:underline"><RefreshCw size={16} /> Retry</button>
          </div>
        )}
        {state === "ready" && (categories.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.slice(0, 6).map((category, index) => (
              <article key={category._id} className={`${styles.card} overflow-hidden rounded-2xl border border-[#dce8df] bg-white`} style={{ "--index": index }}>
                <CategoryImage category={category} />
                <div className="p-5">
                  <h3 className="text-xl font-semibold text-[#064B32]">{category.name}</h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#53665a]">{category.description || "No description available yet."}</p>
                  <a href="#category-details" onClick={(event) => openCategory(event, category)} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#064B32] hover:underline">
                    Learn more <ArrowRight size={16} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        ) : <p className="rounded-xl bg-[#e6f2e5] p-5 text-[#42584a]">No active waste categories are available yet.</p>)}
      </div>
      <dialog ref={dialog} id="category-details" onClose={() => setSelected(null)} className="m-auto w-[min(90vw,32rem)] overflow-hidden rounded-2xl border border-[#dce8df] bg-white text-[#14251C] shadow-xl backdrop:bg-black/45">
        {selected && (
          <>
            <CategoryImage key={selected._id} category={selected} />
            <div className="p-6">
              <div className="flex items-start justify-between gap-4">
                <h2 className="text-2xl font-bold text-[#064B32]">{selected.name}</h2>
                <button type="button" aria-label="Close category details" onClick={() => dialog.current?.close()} className="rounded-full p-2 text-[#064B32] hover:bg-[#e6f2e5]"><X size={20} /></button>
              </div>
              <p className="mt-3 leading-7 text-[#53665a]">{selected.description || "No description available yet."}</p>
              {typeof selected.pricePerKg === "number" && <p className="mt-4 font-semibold text-[#064B32]">${selected.pricePerKg.toFixed(2)} / kg</p>}
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
