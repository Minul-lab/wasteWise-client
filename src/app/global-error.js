"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";
import "./globals.css";

export default function GlobalError({ error, retry }) {
  useEffect(() => {
    console.error("Global application error:", error);
  }, [error]);

  const handleRetry = () => {
    if (typeof retry === "function") {
      retry();
      return;
    }
    window.location.reload();
  };

  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <title>Application Error | WasteWise</title>
      </head>
      <body className="flex min-h-full flex-col bg-[#F7FAF7] text-[#14251C]">
        <main className="flex flex-1 items-center justify-center px-5 py-12">
          <section
            role="alert"
            className="w-full max-w-xl rounded-3xl border border-[#dce8df] bg-white p-8 text-center shadow-sm sm:p-10"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <AlertTriangle size={28} />
            </div>

            <p className="mt-5 text-xs font-bold tracking-[0.16em] text-[#34744a] uppercase">
              Application error
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#14251C] sm:text-3xl">
              WasteWise could not load
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#53665a]">
              Something interrupted the application. Please try again. If the
              issue persists, reload the page from the home screen.
            </p>

            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#064B32] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b6241]"
              >
                <RefreshCw size={16} />
                Try Again
              </button>
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#cfe0d2] bg-white px-5 py-2.5 text-sm font-semibold text-[#064B32] transition hover:bg-[#edf5ec]"
              >
                <Home size={16} />
                Back to Home
              </Link>
            </div>
          </section>
        </main>
      </body>
    </html>
  );
}
