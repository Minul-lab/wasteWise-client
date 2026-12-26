"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  ClipboardList,
  PackageCheck,
  Recycle,
  RefreshCw,
  Scale,
  Sparkles,
} from "lucide-react";
import { fetchWithAuth } from "@/lib/api-client";

const STAT_BAR_COLORS = {
  APPROVED: "bg-sky-500",
  SCHEDULED: "bg-indigo-500",
  AWAITING_PAYMENT: "bg-orange-500",
  PAID: "bg-emerald-500",
  COMPLETED: "bg-[#064B32]",
};

function formatWeight(value) {
  const safe = typeof value === "number" && Number.isFinite(value) ? value : 0;
  return `${safe.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} kg`;
}

function OverviewSkeleton() {
  return (
    <div
      className="space-y-6"
      aria-busy="true"
      aria-label="Loading operator dashboard"
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div
            key={idx}
            className="h-28 animate-pulse rounded-2xl border border-[#dce8df] bg-white"
          />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-64 animate-pulse rounded-3xl border border-[#dce8df] bg-white" />
        <div className="h-64 animate-pulse rounded-3xl border border-[#dce8df] bg-white" />
      </div>
    </div>
  );
}

export default function OperatorOverview() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadOverview() {
      setLoading(true);
      setError("");

      try {
        const response = await fetchWithAuth(
          "/api/pickup-requests/operator-overview",
        );
        if (!active) return;
        setData(response?.data || null);
      } catch (err) {
        if (!active) return;
        if (err?.status === 401) {
          router.replace("/login");
          return;
        }
        setError(err?.message || "Could not load your operator overview.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOverview();

    return () => {
      active = false;
    };
  }, [retryCount, router]);

  const summary = data?.summary || {
    totalAssigned: 0,
    newAssigned: 0,
    scheduledPickups: 0,
    collectedRequests: 0,
    completedRequests: 0,
    totalCollectedWeightKg: 0,
  };
  const collectionStats = Array.isArray(data?.collectionStats)
    ? data.collectionStats
    : [];
  const categoryDistribution = Array.isArray(data?.categoryDistribution)
    ? data.categoryDistribution
    : [];

  const maxStatCount = Math.max(
    1,
    ...collectionStats.map((entry) => entry.count || 0),
  );
  const maxCategoryWeight = Math.max(
    1,
    ...categoryDistribution.map((entry) => entry.totalWeightKg || 0),
  );

  const cards = [
    {
      label: "Total Assigned",
      value: summary.totalAssigned,
      icon: ClipboardList,
      tone: "bg-[#e3f5e0] text-[#064B32]",
    },
    {
      label: "New Assigned",
      value: summary.newAssigned,
      icon: Sparkles,
      tone: "bg-sky-50 text-sky-700",
    },
    {
      label: "Scheduled Pickups",
      value: summary.scheduledPickups,
      icon: CalendarCheck2,
      tone: "bg-indigo-50 text-indigo-700",
    },
    {
      label: "Collected Requests",
      value: summary.collectedRequests,
      icon: PackageCheck,
      tone: "bg-teal-50 text-teal-700",
    },
    {
      label: "Completed Requests",
      value: summary.completedRequests,
      icon: CheckCircle2,
      tone: "bg-emerald-50 text-emerald-700",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[#34744a] uppercase">
            Operator Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#14251C] sm:text-3xl">
            Operations Overview
          </h1>
          <p className="mt-1.5 text-sm text-[#53665a]">
            Live summary of pickups assigned to your account and collected waste.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setRetryCount((c) => c + 1)}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full border border-[#cfe0d2] bg-white px-4 py-2 text-sm font-semibold text-[#064B32] transition hover:bg-[#edf5ec] disabled:opacity-60"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
          <Link
            href="/operator/requests"
            className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#0b6241]"
          >
            Assigned Requests
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      {loading && <OverviewSkeleton />}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-3xl border border-red-200 bg-red-50 p-6 text-center"
        >
          <AlertCircle className="mx-auto text-red-600" size={28} />
          <h2 className="mt-3 text-base font-bold text-red-800">
            Could not load dashboard overview
          </h2>
          <p className="mt-1 text-sm text-red-700">{error}</p>
          <button
            type="button"
            onClick={() => setRetryCount((c) => c + 1)}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#064B32] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b6241]"
          >
            <RefreshCw size={15} />
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {cards.map(({ label, value, icon: Icon, tone }) => (
              <div
                key={label}
                className="rounded-2xl border border-[#dce8df] bg-white p-5 shadow-sm"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}
                >
                  <Icon size={20} />
                </div>
                <p className="mt-4 text-2xl font-bold text-[#14251C]">
                  {value}
                </p>
                <p className="mt-0.5 text-xs font-medium text-[#53665a]">
                  {label}
                </p>
              </div>
            ))}
          </div>

          <section className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-[#cfe0d2] bg-[#064B32] p-6 text-white sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-[#39D900]">
                <Scale size={24} />
              </div>
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] text-[#b9e6b2] uppercase">
                  Total Collected Waste Weight
                </p>
                <p className="mt-1 text-3xl font-bold">
                  {formatWeight(summary.totalCollectedWeightKg)}
                </p>
              </div>
            </div>
            <Link
              href="/operator/recycling"
              className="inline-flex items-center gap-2 rounded-full bg-[#39D900] px-5 py-2.5 text-sm font-bold text-[#14251C] transition hover:bg-[#52e31e]"
            >
              <Recycle size={16} />
              Manage Recycling
            </Link>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-3xl border border-[#dce8df] bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-[#14251C]">
                Collection Statistics
              </h2>
              <p className="mt-1 text-xs text-[#53665a]">
                Assigned requests broken down by workflow stage.
              </p>

              {summary.totalAssigned === 0 ? (
                <p className="mt-8 rounded-2xl bg-[#F7FAF7] px-4 py-8 text-center text-sm text-[#53665a]">
                  No pickup requests assigned to you yet.
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {collectionStats.map((entry) => {
                    const widthPct = Math.round(
                      ((entry.count || 0) / maxStatCount) * 100,
                    );
                    return (
                      <div key={entry.key}>
                        <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                          <span className="text-[#354c3e]">{entry.label}</span>
                          <span className="text-[#14251C]">{entry.count}</span>
                        </div>
                        <div className="h-3 w-full overflow-hidden rounded-full bg-[#edf3ee]">
                          <div
                            className={`h-full rounded-full transition-all ${STAT_BAR_COLORS[entry.key] || "bg-[#064B32]"}`}
                            style={{ width: `${entry.count > 0 ? Math.max(widthPct, 4) : 0}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="rounded-3xl border border-[#dce8df] bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-[#14251C]">
                Waste Category Distribution
              </h2>
              <p className="mt-1 text-xs text-[#53665a]">
                Actual collected weight per waste category.
              </p>

              {categoryDistribution.length === 0 ? (
                <p className="mt-8 rounded-2xl bg-[#F7FAF7] px-4 py-8 text-center text-sm text-[#53665a]">
                  Collected category weights will appear here after you record pickups.
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {categoryDistribution.map((entry) => {
                    const widthPct = Math.round(
                      ((entry.totalWeightKg || 0) / maxCategoryWeight) * 100,
                    );
                    return (
                      <div key={entry.categoryName}>
                        <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                          <span className="text-[#354c3e]">
                            {entry.categoryName}
                          </span>
                          <span className="text-[#064B32]">
                            {formatWeight(entry.totalWeightKg)}
                          </span>
                        </div>
                        <div className="h-3 w-full overflow-hidden rounded-full bg-[#edf3ee]">
                          <div
                            className="h-full rounded-full bg-[#39D900] transition-all"
                            style={{
                              width: `${entry.totalWeightKg > 0 ? Math.max(widthPct, 4) : 0}%`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
