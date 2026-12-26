"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock3,
  DollarSign,
  PackageOpen,
  PlusCircle,
  RefreshCw,
  Scale,
} from "lucide-react";
import { fetchWithAuth } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";

const REQUEST_STATUS_META = {
  REQUESTED: {
    label: "Requested",
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    bar: "bg-amber-500",
  },
  APPROVED: {
    label: "Approved",
    badge: "bg-sky-50 text-sky-800 border-sky-200",
    bar: "bg-sky-500",
  },
  SCHEDULED: {
    label: "Scheduled",
    badge: "bg-indigo-50 text-indigo-800 border-indigo-200",
    bar: "bg-indigo-500",
  },
  COLLECTED: {
    label: "Collected",
    badge: "bg-teal-50 text-teal-800 border-teal-200",
    bar: "bg-teal-500",
  },
  AWAITING_PAYMENT: {
    label: "Awaiting Payment",
    badge: "bg-orange-50 text-orange-800 border-orange-200",
    bar: "bg-orange-500",
  },
  PAID: {
    label: "Paid",
    badge: "bg-emerald-50 text-emerald-800 border-emerald-200",
    bar: "bg-emerald-500",
  },
  COMPLETED: {
    label: "Completed",
    badge: "bg-[#e3f5e0] text-[#064B32] border-[#b7deb1]",
    bar: "bg-[#064B32]",
  },
  REJECTED: {
    label: "Rejected",
    badge: "bg-red-50 text-red-700 border-red-200",
    bar: "bg-red-500",
  },
  CANCELLED: {
    label: "Cancelled",
    badge: "bg-slate-100 text-slate-700 border-slate-200",
    bar: "bg-slate-400",
  },
};

const STATUS_DISPLAY_ORDER = [
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
];

const PAYMENT_STATUS_BADGES = {
  UNPAID: "bg-slate-100 text-slate-700 border-slate-200",
  PENDING: "bg-amber-50 text-amber-800 border-amber-200",
  PAID: "bg-[#e3f5e0] text-[#064B32] border-[#b7deb1]",
  FAILED: "bg-red-50 text-red-700 border-red-200",
};

function formatCurrency(amount, currency = "usd") {
  const safeAmount =
    typeof amount === "number" && Number.isFinite(amount) ? amount : 0;

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: String(currency || "usd").toUpperCase(),
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safeAmount);
  } catch {
    return `$${safeAmount.toFixed(2)}`;
  }
}

function formatWeight(weight) {
  const safeWeight =
    typeof weight === "number" && Number.isFinite(weight) ? weight : 0;
  return `${safeWeight.toLocaleString("en-US", { maximumFractionDigits: 2 })} kg`;
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function SummarySkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-32 animate-pulse rounded-2xl border border-[#dce8df] bg-white p-5"
          >
            <div className="h-4 w-28 rounded bg-[#e8f0e7]" />
            <div className="mt-4 h-8 w-20 rounded bg-[#dde9dc]" />
            <div className="mt-3 h-3 w-36 rounded bg-[#edf3ec]" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="h-72 animate-pulse rounded-2xl border border-[#dce8df] bg-white" />
        <div className="h-72 animate-pulse rounded-2xl border border-[#dce8df] bg-white" />
      </div>
    </div>
  );
}

export default function CustomerOverview() {
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const [overview, setOverview] = useState(null);
  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadOverview() {
      setStatus("loading");
      setErrorMessage("");

      try {
        const response = await fetchWithAuth(
          "/api/pickup-requests/customer-overview",
        );

        if (!active) return;

        setOverview(response?.data || null);
        setStatus("ready");
      } catch (error) {
        if (!active) return;

        if (error?.status === 401) {
          router.replace("/login");
          return;
        }

        setErrorMessage(
          error?.message || "Unable to load your dashboard overview right now.",
        );
        setStatus("error");
      }
    }

    loadOverview();

    return () => {
      active = false;
    };
  }, [attempt, router]);

  const summary = overview?.summary || {
    totalRequests: 0,
    pendingRequests: 0,
    scheduledPickups: 0,
    completedCollections: 0,
    totalWasteCollectedKg: 0,
    totalAmountPaid: 0,
    currency: "usd",
  };

  const statusOverview = overview?.statusOverview || {};
  const recentRequests = Array.isArray(overview?.recentRequests)
    ? overview.recentRequests
    : [];

  const cards = [
    {
      title: "Total Requests",
      value: summary.totalRequests.toLocaleString("en-US"),
      hint: "All pickup requests you submitted",
      icon: ClipboardList,
      accent: "bg-[#e3f2e1] text-[#064B32]",
    },
    {
      title: "Pending Requests",
      value: summary.pendingRequests.toLocaleString("en-US"),
      hint: "Requested and approved awaiting schedule",
      icon: Clock3,
      accent: "bg-amber-50 text-amber-700",
    },
    {
      title: "Scheduled Pickups",
      value: summary.scheduledPickups.toLocaleString("en-US"),
      hint: "Confirmed pickups ready for collection",
      icon: CalendarClock,
      accent: "bg-indigo-50 text-indigo-700",
    },
    {
      title: "Completed Collections",
      value: summary.completedCollections.toLocaleString("en-US"),
      hint: "Fully processed and completed pickups",
      icon: CheckCircle2,
      accent: "bg-[#dff5d8] text-[#1d6e35]",
    },
    {
      title: "Total Waste Collected",
      value: formatWeight(summary.totalWasteCollectedKg),
      hint: "Actual weight recorded by operators",
      icon: Scale,
      accent: "bg-teal-50 text-teal-700",
    },
    {
      title: "Total Amount Paid",
      value: formatCurrency(summary.totalAmountPaid, summary.currency),
      hint: "Verified paid transactions only",
      icon: DollarSign,
      accent: "bg-emerald-50 text-emerald-700",
    },
  ];

  const displayName = session?.user?.name?.split(" ")[0] || "Customer";

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[#34744a] uppercase">
            Customer Dashboard
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#064B32] sm:text-4xl">
            Welcome back, {displayName}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#53665a]">
            Track your waste collection activity, actual collected weights, and
            verified payment totals in one place.
          </p>
        </div>

        <Link
          href="/dashboard/request-pickup"
          className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b6241]"
        >
          <PlusCircle size={17} />
          Request Pickup
        </Link>
      </div>

      {status === "loading" && <SummarySkeleton />}

      {status === "error" && (
        <div
          role="alert"
          className="flex flex-col items-start gap-4 rounded-2xl border border-red-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertCircle size={20} className="mt-0.5 shrink-0 text-red-600" />
            <div>
              <h2 className="text-base font-semibold text-red-800">
                Could not load dashboard overview
              </h2>
              <p className="mt-1 text-sm text-red-700">{errorMessage}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAttempt((prev) => prev + 1)}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      )}

      {status === "ready" && (
        <>
          <section
            aria-label="Summary metrics"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            {cards.map(({ title, value, hint, icon: Icon, accent }) => (
              <article
                key={title}
                className="flex h-full flex-col justify-between rounded-2xl border border-[#dce8df] bg-white p-5 shadow-sm transition hover:border-[#b9d4be]"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium text-[#42584a]">{title}</p>
                  <span
                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accent}`}
                  >
                    <Icon size={20} aria-hidden="true" />
                  </span>
                </div>

                <p className="mt-4 text-3xl font-bold tracking-tight text-[#14251C]">
                  {value}
                </p>

                <p className="mt-2 text-xs text-[#66806d]">{hint}</p>
              </article>
            ))}
          </section>

          <div className="grid gap-6 xl:grid-cols-[1.55fr_1fr]">
            <section
              aria-labelledby="recent-requests-heading"
              className="min-w-0 rounded-2xl border border-[#dce8df] bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2
                    id="recent-requests-heading"
                    className="text-lg font-bold text-[#064B32]"
                  >
                    Recent collection requests
                  </h2>
                  <p className="mt-0.5 text-xs text-[#53665a]">
                    Your 5 most recent waste pickup requests
                  </p>
                </div>

                <Link
                  href="/dashboard/requests"
                  className="text-xs font-semibold text-[#064B32] hover:underline"
                >
                  View all requests
                </Link>
              </div>

              {recentRequests.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#c9dacd] bg-[#f7faf7] px-5 py-12 text-center">
                  <span className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e3f2e1] text-[#064B32]">
                    <PackageOpen size={24} />
                  </span>
                  <h3 className="text-base font-semibold text-[#064B32]">
                    No collection requests yet
                  </h3>
                  <p className="mt-1.5 max-w-sm text-sm text-[#53665a]">
                    Once you submit a waste pickup request, it will appear here
                    along with its status, weight, and fee details.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#e3ebe4] text-xs font-semibold tracking-wide text-[#53665a] uppercase">
                        <th className="pb-3 pr-4">Request</th>
                        <th className="pb-3 pr-4">Categories</th>
                        <th className="pb-3 pr-4">Weight</th>
                        <th className="pb-3 pr-4">Fee</th>
                        <th className="pb-3 pr-4">Status</th>
                        <th className="pb-3">Payment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#edf3ec]">
                      {recentRequests.map((request) => {
                        const reqMeta = REQUEST_STATUS_META[request.status] || {
                          label: request.status,
                          badge: "bg-slate-100 text-slate-700 border-slate-200",
                        };
                        const payBadge =
                          PAYMENT_STATUS_BADGES[request.paymentStatus] ||
                          "bg-slate-100 text-slate-700 border-slate-200";
                        const hasActualWeight =
                          typeof request.totalActualWeightKg === "number";
                        const hasFinalFee =
                          typeof request.finalFee === "number";

                        return (
                          <tr key={request._id} className="align-top">
                            <td className="py-3.5 pr-4">
                              <p className="font-semibold text-[#14251C]">
                                {request.requestNumber}
                              </p>
                              <p className="mt-0.5 text-xs text-[#66806d]">
                                {formatDate(
                                  request.confirmedPickupDate ||
                                    request.preferredPickupDate ||
                                    request.createdAt,
                                )}
                              </p>
                            </td>
                            <td className="py-3.5 pr-4 text-[#354c3e]">
                              <p className="max-w-[180px] truncate">
                                {request.categories?.length
                                  ? request.categories.join(", ")
                                  : "—"}
                              </p>
                              {request.serviceAreaSnapshot?.name && (
                                <p className="mt-0.5 text-xs text-[#66806d]">
                                  {request.serviceAreaSnapshot.name}
                                </p>
                              )}
                            </td>
                            <td className="py-3.5 pr-4 whitespace-nowrap">
                              <p className="font-medium text-[#14251C]">
                                {formatWeight(
                                  hasActualWeight
                                    ? request.totalActualWeightKg
                                    : request.totalEstimatedWeightKg,
                                )}
                              </p>
                              <p className="text-[11px] text-[#66806d]">
                                {hasActualWeight ? "Actual" : "Estimated"}
                              </p>
                            </td>
                            <td className="py-3.5 pr-4 whitespace-nowrap">
                              <p className="font-medium text-[#14251C]">
                                {formatCurrency(
                                  hasFinalFee
                                    ? request.finalFee
                                    : request.estimatedFee,
                                  summary.currency,
                                )}
                              </p>
                              <p className="text-[11px] text-[#66806d]">
                                {hasFinalFee ? "Final" : "Estimated"}
                              </p>
                            </td>
                            <td className="py-3.5 pr-4 whitespace-nowrap">
                              <span
                                className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${reqMeta.badge}`}
                              >
                                {reqMeta.label}
                              </span>
                            </td>
                            <td className="py-3.5 whitespace-nowrap">
                              <span
                                className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${payBadge}`}
                              >
                                {request.paymentStatus}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section
              aria-labelledby="status-overview-heading"
              className="rounded-2xl border border-[#dce8df] bg-white p-5 shadow-sm sm:p-6"
            >
              <h2
                id="status-overview-heading"
                className="text-lg font-bold text-[#064B32]"
              >
                Request status overview
              </h2>
              <p className="mt-0.5 text-xs text-[#53665a]">
                Breakdown across every workflow status
              </p>

              <ul className="mt-5 space-y-3.5">
                {STATUS_DISPLAY_ORDER.map((statusKey) => {
                  const meta = REQUEST_STATUS_META[statusKey];
                  const count = Number(statusOverview[statusKey] || 0);
                  const percentage =
                    summary.totalRequests > 0
                      ? Math.round((count / summary.totalRequests) * 100)
                      : 0;

                  return (
                    <li key={statusKey}>
                      <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
                        <span className="font-medium text-[#354c3e]">
                          {meta.label}
                        </span>
                        <span className="tabular-nums text-xs font-semibold text-[#14251C]">
                          {count}{" "}
                          <span className="font-normal text-[#66806d]">
                            ({percentage}%)
                          </span>
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#edf3ec]">
                        <div
                          className={`h-full rounded-full transition-all ${meta.bar}`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
