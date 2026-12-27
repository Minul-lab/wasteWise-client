"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Eye,
  RefreshCw,
  ShieldCheck,
  X,
} from "lucide-react";
import { publicApiUrl } from "@/lib/public-api";
import { getAcceptedWasteExamples } from "@/lib/category-examples";
import UploadedImage from "@/components/upload/UploadedImage";

const requestPickupClass =
  "inline-flex items-center justify-center gap-1.5 rounded-full bg-[#064B32] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b6241]";
const secondaryButtonClass =
  "inline-flex items-center justify-center gap-1.5 rounded-full border border-[#9cbaa1] bg-white px-4 py-2.5 text-sm font-semibold text-[#064B32] transition hover:bg-[#e6f2e8]";

function formatPrice(pricePerKg) {
  return typeof pricePerKg === "number" && Number.isFinite(pricePerKg)
    ? `$${pricePerKg.toFixed(2)} / kg`
    : null;
}

function CategoryCard({ category, onViewDetails }) {
  const examples = getAcceptedWasteExamples(category);
  const priceLabel = formatPrice(category.pricePerKg);

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-[#dce8df] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none">
      <div className="h-44 shrink-0 overflow-hidden bg-[#e6f2e5]">
        <UploadedImage
          src={category.image}
          alt={`${category.name} waste category`}
          className="h-full w-full object-cover"
          placeholderClassName="h-full w-full"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-xl font-semibold text-[#064B32]">
            {category.name}
          </h3>
          {priceLabel && (
            <span className="shrink-0 rounded-full bg-[#e6f2e8] px-3 py-1 text-xs font-semibold whitespace-nowrap text-[#064B32]">
              {priceLabel}
            </span>
          )}
        </div>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#53665a]">
          {category.description || "No description available yet."}
        </p>

        <div className="mt-4">
          <p className="text-[11px] font-bold tracking-[0.14em] text-[#34744a] uppercase">
            Examples of accepted waste
          </p>
          <ul className="mt-2 space-y-1.5 text-sm leading-5 text-[#42584a]">
            {examples.slice(0, 3).map((example) => (
              <li key={example} className="flex gap-2">
                <Check
                  size={15}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[#278443]"
                />
                <span>{example}</span>
              </li>
            ))}
          </ul>
          {examples.length > 3 && (
            <p className="mt-1.5 pl-6 text-xs text-[#53665a]">
              +{examples.length - 3} more in details
            </p>
          )}
        </div>

        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          <button
            type="button"
            onClick={() => onViewDetails(category)}
            className={`${secondaryButtonClass} min-w-[8.5rem] flex-1`}
          >
            <Eye size={16} aria-hidden="true" /> View details
          </button>
          <Link
            href="/dashboard/request-pickup"
            className={`${requestPickupClass} min-w-[8.5rem] flex-1`}
          >
            Request Pickup <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function CategoryDetailsDialog({ category, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!category || !dialog) return;
    if (!dialog.open) dialog.showModal();
  }, [category]);

  const selected = category;
  const examples = selected ? getAcceptedWasteExamples(selected) : [];
  const priceLabel = selected ? formatPrice(selected.pricePerKg) : null;

  function handleBackdropClick(event) {
    if (event.target === dialogRef.current) dialogRef.current?.close();
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={handleBackdropClick}
      aria-labelledby={selected ? "category-details-title" : undefined}
      className="m-auto w-[min(92vw,40rem)] overflow-hidden rounded-3xl border border-[#dce8df] bg-white p-0 text-[#14251C] shadow-2xl backdrop:bg-black/50"
    >
      {selected && (
        <div className="flex max-h-[88vh] flex-col">
          <div className="relative h-48 shrink-0 overflow-hidden bg-[#e6f2e5] sm:h-56">
            <UploadedImage
              src={selected.image}
              alt={`${selected.name} waste category`}
              className="h-full w-full object-cover"
              placeholderClassName="h-full w-full"
            />
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close category details"
              className="absolute top-3 right-3 rounded-full border border-[#dce8df] bg-white/95 p-2 text-[#064B32] shadow-sm transition hover:bg-white"
            >
              <X size={19} aria-hidden="true" />
            </button>
          </div>

          <div className="overflow-y-auto p-6 sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#e6f2e8] px-3 py-1 text-[11px] font-bold tracking-[0.12em] text-[#064B32] uppercase">
                Waste category
              </span>
              {priceLabel && (
                <span className="rounded-full bg-[#dff3db] px-3 py-1 text-xs font-semibold text-[#064B32]">
                  {priceLabel}
                </span>
              )}
            </div>

            <h2
              id="category-details-title"
              className="mt-3 text-2xl font-bold text-[#064B32] sm:text-3xl"
            >
              {selected.name}
            </h2>
            <p className="mt-3 leading-7 text-[#53665a]">
              {selected.description || "No description available yet."}
            </p>

            <div className="mt-6 rounded-2xl border border-[#dce8df] bg-[#f7faf7] p-5">
              <h3 className="text-sm font-bold tracking-[0.14em] text-[#064B32] uppercase">
                Examples of accepted waste
              </h3>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {examples.map((example) => (
                  <li
                    key={example}
                    className="flex gap-2 text-sm leading-6 text-[#42584a]"
                  >
                    <Check
                      size={16}
                      aria-hidden="true"
                      className="mt-1 shrink-0 text-[#278443]"
                    />
                    <span>{example}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 border-t border-[#e3ebe4] pt-3 text-xs leading-5 text-[#53665a]">
                Keep items clean and separated where possible. The final fee is
                based on the actual collected weight recorded after pickup.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/dashboard/request-pickup"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#064B32] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0b6241]"
              >
                Request Pickup <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="inline-flex items-center justify-center rounded-full border border-[#9cbaa1] bg-white px-6 py-3 text-sm font-semibold text-[#064B32] transition hover:bg-[#e6f2e8]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}

function LoadingSkeletons() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-[#dce8df] bg-white shadow-sm"
        >
          <div className="h-44 animate-pulse bg-[#e6f2e5]" />
          <div className="space-y-3 p-5">
            <div className="h-6 w-1/2 animate-pulse rounded bg-[#e6f2e5]" />
            <div className="h-4 w-full animate-pulse rounded bg-[#eef5ee]" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-[#eef5ee]" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-[#eef5ee]" />
            <div className="flex gap-2 pt-2">
              <div className="h-10 flex-1 animate-pulse rounded-full bg-[#e6f2e5]" />
              <div className="h-10 flex-1 animate-pulse rounded-full bg-[#e6f2e5]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function CategorySectionLoading() {
  return (
    <section
      className="mx-auto max-w-7xl px-5 py-12 lg:px-10 lg:py-16"
      aria-busy="true"
      aria-label="Loading waste categories"
    >
      <LoadingSkeletons />
    </section>
  );
}

function CategorySectionContent({ preview = false }) {
  const searchParams = useSearchParams();
  const selectedCategoryId = preview ? "" : searchParams.get("category") || "";
  const [categories, setCategories] = useState([]);
  const [state, setState] = useState("loading");
  const [attempt, setAttempt] = useState(0);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      try {
        const response = await fetch(publicApiUrl("/api/v1/categories"), {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Unable to load categories.");
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error("Unexpected category response.");

        const activeCategories = data.filter(
          (category) => category?.isActive !== false,
        );
        setCategories(activeCategories);
        setState("ready");

        // Support footer links such as /waste-categories?category=<id>.
        if (selectedCategoryId) {
          const match = activeCategories.find(
            (category) => category._id === selectedCategoryId,
          );
          if (match) setSelected(match);
        }
      } catch (error) {
        if (error.name !== "AbortError") setState("error");
      }
    }

    loadCategories();
    return () => controller.abort();
  }, [attempt, selectedCategoryId]);

  const visible = preview ? categories.slice(0, 3) : categories;

  return (
    <section
      className="mx-auto max-w-7xl px-5 py-12 lg:px-10 lg:py-16"
      aria-labelledby="category-heading"
    >
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[#34744a] uppercase">
            Collection directory
          </p>
          <h2
            id="category-heading"
            className="text-3xl font-bold tracking-tight text-[#064B32] sm:text-4xl"
          >
            {preview ? "Explore waste categories" : "Available waste categories"}
          </h2>
          <p className="mt-2 max-w-2xl leading-7 text-[#53665a]">
            {preview
              ? "A snapshot of the materials currently available for collection. Open any category for accepted waste examples and pricing."
              : "Browse every active material category, see examples of accepted waste and check the collection price per kilogram."}
          </p>
        </div>
        {preview && (
          <Link
            href="/waste-categories"
            className="inline-flex items-center gap-2 font-semibold text-[#064B32] hover:underline"
          >
            View all categories <ArrowRight size={18} aria-hidden="true" />
          </Link>
        )}
      </div>

      <div aria-live="polite">
        {state === "loading" && (
          <>
            <p className="sr-only" role="status">
              Loading waste categories...
            </p>
            <LoadingSkeletons />
          </>
        )}

        {state === "error" && (
          <div className="rounded-2xl border border-[#dce8df] bg-white p-6 text-[#42584a] shadow-sm">
            <p className="font-medium text-[#14251C]">
              Waste categories could not be loaded. Please try again.
            </p>
            <button
              type="button"
              onClick={() => {
                setState("loading");
                setAttempt((value) => value + 1);
              }}
              className="mt-3 inline-flex items-center gap-2 font-semibold text-[#064B32] hover:underline"
            >
              <RefreshCw size={16} aria-hidden="true" /> Retry
            </button>
          </div>
        )}

        {state === "ready" &&
          (visible.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((category) => (
                <CategoryCard
                  key={category._id}
                  category={category}
                  onViewDetails={setSelected}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#dce8df] bg-[#e6f2e5] p-6 text-[#42584a]">
              <p className="inline-flex items-center gap-2 font-medium text-[#064B32]">
                <ShieldCheck size={18} aria-hidden="true" /> No active waste
                categories are available yet.
              </p>
              <p className="mt-1.5 text-sm">
                Please check back soon. New collection categories are added by
                the WasteWise team.
              </p>
            </div>
          ))}
      </div>

      <CategoryDetailsDialog
        category={selected}
        onClose={() => setSelected(null)}
      />
    </section>
  );
}

export default function CategorySection({ preview = false }) {
  return (
    <Suspense fallback={<CategorySectionLoading />}>
      <CategorySectionContent preview={preview} />
    </Suspense>
  );
}
