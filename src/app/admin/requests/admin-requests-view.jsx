"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  PackageOpen,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { fetchWithAuth } from "@/lib/api-client";

const REQUEST_STATUSES = [
  "",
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

const PAYMENT_STATUSES = ["", "UNPAID", "PENDING", "PAID", "FAILED"];

const STATUS_BADGES = {
  REQUESTED: "bg-amber-50 text-amber-800 border-amber-200",
  APPROVED: "bg-sky-50 text-sky-800 border-sky-200",
  SCHEDULED: "bg-indigo-50 text-indigo-800 border-indigo-200",
  COLLECTED: "bg-teal-50 text-teal-800 border-teal-200",
  AWAITING_PAYMENT: "bg-orange-50 text-orange-800 border-orange-200",
  PAID: "bg-emerald-50 text-emerald-800 border-emerald-200",
  COMPLETED: "bg-[#e3f5e0] text-[#064B32] border-[#b7deb1]",
  REJECTED: "bg-red-50 text-red-700 border-red-200",
  CANCELLED: "bg-slate-100 text-slate-700 border-slate-200",
};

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

function formatCurrency(amount) {
  const safe = typeof amount === "number" && Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(safe);
}

function getEstimatedWeight(items) {
  if (!Array.isArray(items)) return "0 kg";
  const sum = items.reduce(
    (total, item) => total + (Number(item?.estimatedWeightKg) || 0),
    0,
  );
  return `${Math.round(sum * 100) / 100} kg`;
}

export default function AdminRequestsView() {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "10");
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (status) params.set("status", status);
      if (paymentStatus) params.set("paymentStatus", paymentStatus);

      try {
        const res = await fetchWithAuth(
          `/api/pickup-requests?${params.toString()}`,
        );
        if (!active) return;

        if (Array.isArray(res)) {
          setItems(res);
          setTotal(res.length);
          setTotalPages(1);
        } else {
          setItems(Array.isArray(res?.items) ? res.items : []);
          setTotal(res?.total || 0);
          setTotalPages(res?.totalPages || 1);
        }
      } catch (err) {
        if (!active) return;
        if (err?.status === 401) {
          router.replace("/login");
          return;
        }
        setError(err?.message || "Could not load collection requests.");
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [page, debouncedSearch, status, paymentStatus, retryCount, router]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[#34744a] uppercase">
            Admin Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#14251C] sm:text-3xl">
            Manage Collection Requests
          </h1>
          <p className="mt-1.5 text-sm text-[#53665a]">
            Review customer requests, assign active operators, or reject invalid pickups.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRetryCount((c) => c + 1)}
          disabled={loading}
          className="inline-flex items-center gap-2 self-start rounded-full border border-[#cfe0d2] bg-white px-4 py-2 text-sm font-semibold text-[#064B32] sm:self-auto"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <section className="grid gap-3 rounded-2xl border border-[#dce8df] bg-white p-4 shadow-sm md:grid-cols-[1fr_200px_190px]">
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#66806d]" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by request number or customer name..."
            className="w-full rounded-xl border border-[#cfe0d2] py-2.5 pr-9 pl-10 text-sm outline-none focus:border-[#064B32]"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput("")}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-[#66806d]"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          aria-label="Filter by request status"
          className="rounded-xl border border-[#cfe0d2] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#064B32]"
        >
          {REQUEST_STATUSES.map((s) => (
            <option key={s || "ALL"} value={s}>
              {s ? s.replace(/_/g, " ") : "All request statuses"}
            </option>
          ))}
        </select>

        <select
          value={paymentStatus}
          onChange={(e) => {
            setPage(1);
            setPaymentStatus(e.target.value);
          }}
          aria-label="Filter by payment status"
          className="rounded-xl border border-[#cfe0d2] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#064B32]"
        >
          {PAYMENT_STATUSES.map((p) => (
            <option key={p || "ALL"} value={p}>
              {p || "All payment statuses"}
            </option>
          ))}
        </select>
      </section>

      {loading && (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-20 animate-pulse rounded-2xl border border-[#dce8df] bg-white" />
          ))}
        </div>
      )}

      {!loading && error && (
        <div role="alert" className="rounded-3xl border border-red-200 bg-red-50 p-6 text-center">
          <AlertCircle className="mx-auto text-red-600" size={28} />
          <p className="mt-2 text-sm font-semibold text-red-800">{error}</p>
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="rounded-3xl border border-dashed border-[#c7dbc9] bg-white px-6 py-14 text-center">
          <PackageOpen className="mx-auto text-[#064B32]" size={28} />
          <h2 className="mt-3 text-base font-bold text-[#14251C]">No matching requests</h2>
          <p className="mt-1 text-sm text-[#53665a]">Try adjusting your search or filter criteria.</p>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <>
          <div className="hidden overflow-hidden rounded-3xl border border-[#dce8df] bg-white shadow-sm lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="border-b border-[#e5ede6] bg-[#f4f9f3] text-xs font-bold tracking-wider text-[#42584a] uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Request</th>
                    <th className="px-5 py-3.5">Customer</th>
                    <th className="px-5 py-3.5">Operator</th>
                    <th className="px-5 py-3.5">Pickup Date</th>
                    <th className="px-5 py-3.5">Est. Weight</th>
                    <th className="px-5 py-3.5">Fee</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Payment</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf3ee]">
                  {items.map((req) => (
                    <tr key={req._id} className="hover:bg-[#f9fcf9]">
                      <td className="px-5 py-4 font-semibold text-[#064B32]">{req.requestNumber}</td>
                      <td className="px-5 py-4 text-[#14251C]">{req.customer?.name || "Customer"}</td>
                      <td className="px-5 py-4 text-[#42584a]">{req.assignedOperator?.name || "Unassigned"}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-[#42584a]">
                        {formatDate(req.confirmedPickupDate || req.preferredPickupDate)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-[#14251C]">{getEstimatedWeight(req.items)}</td>
                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-[#14251C]">
                        {formatCurrency(req.finalFee ?? req.estimatedFee)}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGES[req.status] || "bg-slate-100 text-slate-700 border-slate-200"}`}>
                          {req.status?.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs font-semibold text-[#42584a]">{req.paymentStatus}</td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/admin/requests/${req._id}`}
                          className="inline-flex items-center gap-1 rounded-full border border-[#cfe0d2] px-3.5 py-1.5 text-xs font-semibold text-[#064B32] hover:bg-[#edf5ec]"
                        >
                          Manage
                          <ArrowRight size={13} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-4 lg:hidden">
            {items.map((req) => (
              <article key={req._id} className="rounded-2xl border border-[#dce8df] bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[#064B32]">{req.requestNumber}</p>
                    <p className="text-xs text-[#14251C]">{req.customer?.name || "Customer"}</p>
                  </div>
                  <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGES[req.status] || ""}`}>
                    {req.status?.replace(/_/g, " ")}
                  </span>
                </div>
                <div className="mt-3 space-y-1 text-xs text-[#42584a]">
                  <p>Operator: {req.assignedOperator?.name || "Unassigned"}</p>
                  <p>Payment: {req.paymentStatus} · {formatCurrency(req.finalFee ?? req.estimatedFee)}</p>
                </div>
                <Link
                  href={`/admin/requests/${req._id}`}
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#064B32] px-4 py-2 text-xs font-semibold text-white"
                >
                  View & Manage
                </Link>
              </article>
            ))}
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-[#dce8df] bg-white px-4 py-3 text-xs text-[#42584a]">
            <span>
              Showing page <strong>{page}</strong> of <strong>{totalPages}</strong> ({total} total)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-full border border-[#cfe0d2] px-3 py-1.5 font-semibold text-[#064B32] disabled:opacity-45"
              >
                <ChevronLeft size={14} />
                Prev
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-full border border-[#cfe0d2] px-3 py-1.5 font-semibold text-[#064B32] disabled:opacity-45"
              >
                Next
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
