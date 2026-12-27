"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { publicApiUrl } from "@/lib/public-api";

const linkClass =
  "text-sm text-[#53665a] transition-colors hover:text-[#064B32] hover:underline";

export default function FooterCategoryLinks() {
  const [categories, setCategories] = useState([]);
  const [state, setState] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      try {
        const response = await fetch(publicApiUrl("/api/v1/categories"), {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Category request failed.");
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error("Unexpected category response.");
        setCategories(
          data.filter((category) => category?.isActive !== false).slice(0, 6),
        );
        setState("ready");
      } catch (error) {
        if (error.name !== "AbortError") setState("error");
      }
    }

    loadCategories();
    return () => controller.abort();
  }, []);

  if (state === "loading") {
    return (
      <li className="text-sm text-[#66806d]" aria-live="polite">
        Loading categories...
      </li>
    );
  }

  if (state === "error" || categories.length === 0) {
    return (
      <li>
        <Link href="/waste-categories" className={linkClass}>
          Browse all waste categories
        </Link>
      </li>
    );
  }

  return (
    <>
      {categories.map((category) => (
        <li key={category._id}>
          <Link
            href={`/waste-categories?category=${encodeURIComponent(category._id)}`}
            className={linkClass}
          >
            {category.name}
          </Link>
        </li>
      ))}
      <li>
        <Link
          href="/waste-categories"
          className="text-sm font-semibold text-[#064B32] hover:underline"
        >
          View all categories
        </Link>
      </li>
    </>
  );
}
