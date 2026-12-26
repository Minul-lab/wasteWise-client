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
  Clock3,
  DollarSign,
  Recycle,
  RefreshCw,
  Scale,
  Truck,
  Users,
} from "lucide-react";
import { fetchWithAuth } from "@/lib/api-client";

function formatCurrency(amount) {
  const safe = typeof amount === "number" && Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(safe);
}

function formatWeight(kg) {
  const safe = typeof kg === "number" && Number.isFinite(kg) ? kg : 0;
  return `${safe.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} kg`;
}

function OverviewSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 9 }).map((_, idx) => (
          <div
            key={idx}
            className="h-28 animate-pulse rounded-2xl border border-[#dce8df] bg-white"
          />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-64 animate-pulse rounded-3xl border border-[#dce8df] bg-white"
          />
        ))}
      </div>
    </div>
  );
}

export default function AdminOverview() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const res = await fetchWithAuth("/api/admin/overview");
        if (!active) return;
        setData(res?.data || null);
      } catch (err) {
        if (!active) return;
        if (err?.status === 401) {
          router.replace("/login");
          return;
        }
        setError(err?.message || "Could not load admin overview.");
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [retryCount, router]);

  const summary = data?.summary || {
    totalCustomers: 0,
    totalOperators: 0,
    totalRequests: 0,
    pendingRequests: 0,
    scheduledPickups: 0,
    completedRequests: 0,
    totalWasteCollectedKg: 0,
    totalRecycledWasteKg: 0,
    totalRevenue: 0,
  };

  const charts = data?.charts || {
    monthlyRequests: [],
    monthlyRevenue: [],
    categoryDistribution: [],
    recycledVsNonRecycled: { recycledKg: 0, nonRecycledKg: 0 },
    statusDistribution: [],
  };

  const cards = [
    { label: "Total Customers", value: summary.totalCustomers, icon: Users, tone: "bg-sky-50 text-sky-700" },
    { label: "Total Operators", value: summary.totalOperators, icon: Truck, tone: "bg-indigo-50 text-indigo-700" },
    { label: "Total Requests", value: summary.totalRequests, icon: ClipboardList, tone: "bg-[#e3f5e0] text-[#064B32]" },
    { label: "Pending Requests", value: summary.pendingRequests, icon: Clock3, tone: "bg-amber-50 text-amber-700" },
    { label: "Scheduled Pickups", value: summary.scheduledPickups, icon: CalendarCheck2, tone: "bg-teal-50 text-teal-700" },
    { label: "Completed Requests", value: summary.completedRequests, icon: CheckCircle2, tone: "bg-emerald-50 text-emerald-700" },
    { label: "Total Waste Collected", value: formatWeight(summary.totalWasteCollectedKg), icon: Scale, tone: "bg-[#edf5ec] text-[#064B32]" },
    { label: "Total Recycled Waste", value: formatWeight(summary.totalRecycledWasteKg), icon: Recycle, tone: "bg-[#dff3db] text-[#064B32]" },
    { label: "Total Revenue", value: formatCurrency(summary.totalRevenue), icon: DollarSign, tone: "bg-[#064B32] text-[#39D900]" },
  ];

  const maxMonthlyReq = Math.max(1, ...charts.monthlyRequests.map((m) => m.count || 0));
  const maxMonthlyRev = Math.max(1, ...charts.monthlyRevenue.map((m) => m.amount || 0));
  const maxCategoryKg = Math.max(1, ...charts.categoryDistribution.map((c) => c.totalWeightKg || 0));
  const maxStatusCount = Math.max(1, ...charts.statusDistribution.map((s) => s.count || 0));
  const totalProcessedKg =
    (charts.recycledVsNonRecycled.recycledKg || 0) +
    (charts.recycledVsNonRecycled.nonRecycledKg || 0);
  const recycledPct =
    totalProcessedKg > 0
      ? Math.round(((charts.recycledVsNonRecycled.recycledKg || 0) / totalProcessedKg) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[#34744a] uppercase">
            Admin Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#14251C] sm:text-3xl">
            Platform Overview
          </h1>
          <p className="mt-1.5 text-sm text-[#53665a]">
            Real-time metrics across users, pickups, recycling, and verified revenue.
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
            href="/admin/requests"
            className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#0b6241]"
          >
            Manage Requests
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
            Could not load admin overview
          </h2>
          <p className="mt-1 text-sm text-red-700">{error}</p>
          <button
            type="button"
            onClick={() => setRetryCount((c) => c + 1)}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#064B32] px-5 py-2.5 text-sm font-semibold text-white"
          >
            <RefreshCw size={15} />
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map(({ label, value, icon: Icon, tone }) => (
              <div
                key={label}
                className="rounded-2xl border border-[#dce8df] bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[#53665a]">{label}</p>
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}
                  >
                    <Icon size={18} />
                  </div>
                </div>
                <p className="mt-3 text-2xl font-bold text-[#14251C]">
                  {value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-3xl border border-[#dce8df] bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-[#14251C]">
                Monthly Collection Requests
              </h2>
              {charts.monthlyRequests.length === 0 ? (
                <p className="mt-6 rounded-2xl bg-[#F7FAF7] px-4 py-8 text-center text-sm text-[#53665a]">
                  No collection requests recorded yet.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {charts.monthlyRequests.map((entry) => (
                    <div key={entry.month}>
                      <div className="mb-1 flex justify-between text-xs font-semibold">
                        <span className="text-[#354c3e]">{entry.month}</span>
                        <span className="text-[#14251C]">{entry.count}</span>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-[#edf3ee]">
                        <div
                          className="h-full rounded-full bg-[#064B32]"
                          style={{
                            width: `${entry.count > 0 ? Math.max(Math.round((entry.count / maxMonthlyReq) * 100), 4) : 0}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-3xl border border-[#dce8df] bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-[#14251C]">
                Monthly Revenue
              </h2>
              {charts.monthlyRevenue.length === 0 ? (
                <p className="mt-6 rounded-2xl bg-[#F7FAF7] px-4 py-8 text-center text-sm text-[#53665a]">
                  No verified payments recorded yet.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {charts.monthlyRevenue.map((entry) => (
                    <div key={entry.month}>
                      <div className="mb-1 flex justify-between text-xs font-semibold">
                        <span className="text-[#354c3e]">{entry.month}</span>
                        <span className="text-[#064B32]">
                          {formatCurrency(entry.amount)}
                        </span>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-[#edf3ee]">
                        <div
                          className="h-full rounded-full bg-[#39D900]"
                          style={{
                            width: `${entry.amount > 0 ? Math.max(Math.round((entry.amount / maxMonthlyRev) * 100), 4) : 0}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-3xl border border-[#dce8df] bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-[#14251C]">
                Waste Category Distribution
              </h2>
              {charts.categoryDistribution.length === 0 ? (
                <p className="mt-6 rounded-2xl bg-[#F7FAF7] px-4 py-8 text-center text-sm text-[#53665a]">
                  No collected category weights yet.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {charts.categoryDistribution.map((entry) => (
                    <div key={entry.categoryName}>
                      <div className="mb-1 flex justify-between text-xs font-semibold">
                        <span className="text-[#354c3e]">{entry.categoryName}</span>
                        <span className="text-[#064B32]">
                          {formatWeight(entry.totalWeightKg)}
                        </span>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-[#edf3ee]">
                        <div
                          className="h-full rounded-full bg-teal-600"
                          style={{
                            width: `${entry.totalWeightKg > 0 ? Math.max(Math.round((entry.totalWeightKg / maxCategoryKg) * 100), 4) : 0}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-3xl border border-[#dce8df] bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-[#14251C]">
                Recycled vs Non-Recycled Waste
              </h2>
              {totalProcessedKg === 0 ? (
                <p className="mt-6 rounded-2xl bg-[#F7FAF7] px-4 py-8 text-center text-sm text-[#53665a]">
                  No recycling records processed yet.
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  <div className="flex h-6 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="bg-[#39D900]"
                      style={{ width: `${recycledPct}%` }}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="rounded-2xl bg-[#f1f7ef] p-4">
                      <p className="text-xs text-[#53665a]">Recycled ({recycledPct}%)</p>
                      <p className="mt-1 text-lg font-bold text-[#064B32]">
                        {formatWeight(charts.recycledVsNonRecycled.recycledKg)}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-slate-50 p-4">
                      <p className="text-xs text-[#53665a]">
                        Non-Recycled ({100 - recycledPct}%)
                      </p>
                      <p className="mt-1 text-lg font-bold text-[#14251C]">
                        {formatWeight(charts.recycledVsNonRecycled.nonRecycledKg)}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>

          <section className="rounded-3xl border border-[#dce8df] bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-[#14251C]">
              Collection Request Status Distribution
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {charts.statusDistribution.map((entry) => (
                <div
                  key={entry.status}
                  className="rounded-2xl border border-[#edf3ee] bg-[#F7FAF7] p-3.5"
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#42584a]">
                      {entry.status.replace(/_/g, " ")}
                    </span>
                    <span className="text-[#064B32]">{entry.count}</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#e3ebe4]">
                    <div
                      className="h-full rounded-full bg-[#064B32]"
                      style={{
                        width: `${entry.count > 0 ? Math.max(Math.round((entry.count / maxStatusCount) * 100), 6) : 0}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
