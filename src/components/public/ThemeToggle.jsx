"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

function subscribe(callback) {
  function handleStorage(event) {
    if (event.key !== "wastewise-theme") return;
    const dark = event.newValue === "dark" ||
      (!event.newValue && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
    callback();
  }
  window.addEventListener("wastewise-theme", callback);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener("wastewise-theme", callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getSnapshot() {
  return document.documentElement.classList.contains("dark");
}

export default function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, getSnapshot, () => false);

  function toggle() {
    const next = !getSnapshot();
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("wastewise-theme", next ? "dark" : "light"); } catch {}
    window.dispatchEvent(new Event("wastewise-theme"));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="theme-toggle inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-[#c9dacd] bg-white text-[#064B32] transition hover:bg-[#edf5ec] focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      {dark ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
    </button>
  );
}
