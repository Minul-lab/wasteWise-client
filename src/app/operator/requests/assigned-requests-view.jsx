"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpDown,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  PackageOpen,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { fetchWithAuth } from "@/lib/api-client";

const PAGE_SIZE = 10;

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "APPROVED", label: "New Assigned (Approved)" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "COLLECTED", label: "Collected" },
  { value: "AWAITING_PAYMENT", label: "Awaiting Payment" },
  { value: "PAID", label: "Paid (Ready to Recycle)" },
  { value: "COMPLETED", label: "Completed" },
];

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

function getEstimatedWeight(items) {
  if (!Array.isArray(items) || items.length === 0) return "0 kg";
  const total = items.reduce(
    (sum, item) =>
      sum +
      (typeof item?.estimatedWeightKg === "number" &&
      Number.isFinite(item.estimatedWeightKg)
        ? item.estimatedWeightKg
        : 0),
    0,
  );
  return `${Math.round(total * 100) / 100} kg`;
}

function getCategories(items) {
  if (!Array.isArray(items) || items.length === 0) return "—";
  return items.map((item) => item?.categoryName).filter(Boolean).join(", ") || "—";
}

function RequestsSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading requests">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div
          key={idx}
          className="h-20 animate-pulse rounded-2xl border border-[#dce8df] bg-white"
        />
      ))}
    </div>
  );
}

export default function AssignedRequestsView() {
  const router = useRouter();
  const [requests, setRequests] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("desc");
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

    async function loadAssigned() {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (status) params.set("status", status);
      if (sort) params.set("sort", sort);
      params.set("page", String(page));
      params.set("limit", String(PAGE_SIZE));

      const query = params.toString();
      const path = `/api/pickup-requests/assigned?${query}`;

      try {
        const data = await fetchWithAuth(path);
        if (!active) return;

        const isLegacyArray = Array.isArray(data);
        const items = isLegacyArray
          ? data
          : Array.isArray(data?.items)
            ? data.items
            : null;

        if (!items) {
          throw new Error("Unexpected response format from the server.");
        }

        const nextTotalPages = isLegacyArray
          ? 1
          : Math.max(1, Number(data?.totalPages) || 1);

        if (!isLegacyArray && page > nextTotalPages) {
          setPage(nextTotalPages);
          return;
        }

        setRequests(items);
        setTotal(isLegacyArray ? items.length : Number(data?.total) || items.length);
        setTotalPages(nextTotalPages);
      } catch (err) {
        if (!active) return;
        if (err?.status === 401) {
          router.replace("/login");
          return;
        }
        setError(err?.message || "Could not load assigned pickup requests.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAssigned();

    return () => {
      active = false;
    };
  }, [debouncedSearch, status, sort, page, retryCount, router]);

  const hasFilters = Boolean(debouncedSearch || status);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[#34744a] uppercase">
            Operator Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#14251C] sm:text-3xl">
            My Assigned Requests
          </h1>
          <p className="mt-1.5 text-sm text-[#53665a]">
            Schedule pickups, record actual collected weights, and track progress.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRetryCount((c) => c + 1)}
          disabled={loading}
          className="inline-flex items-center gap-2 self-start rounded-full border border-[#cfe0d2] bg-white px-4 py-2 text-sm font-semibold text-[#064B32] transition hover:bg-[#edf5ec] disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <section className="grid gap-3 rounded-2xl border border-[#dce8df] bg-white p-4 shadow-sm md:grid-cols-[1fr_220px_170px]">
        <div className="relative">
          <Search
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#66806d]"
          />
          <input
            type="text"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by request number..."
            aria-label="Search by request number"
            className="w-full rounded-xl border border-[#cfe0d2] bg-white py-2.5 pr-9 pl-10 text-sm text-[#14251C] outline-none transition focus:border-[#064B32] focus:ring-3 focus:ring-[#064B32]/10"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-[#66806d] hover:bg-[#edf5ec]"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <select
          value={status}
          onChange={(event) => {
            setPage(1);
            setStatus(event.target.value);
          }}
          aria-label="Filter by request status"
          className="rounded-xl border border-[#cfe0d2] bg-white px-3.5 py-2.5 text-sm text-[#14251C] outline-none transition focus:border-[#064B32] focus:ring-3 focus:ring-[#064B32]/10"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => {
            setPage(1);
            setSort((prev) => (prev === "desc" ? "asc" : "desc"));
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#cfe0d2] bg-[#f7faf7] px-3.5 py-2.5 text-sm font-medium text-[#064B32] transition hover:bg-[#edf5ec]"
        >
          <ArrowUpDown size={15} />
          {sort === "desc" ? "Newest first" : "Oldest first"}
        </button>
      </section>

      {loading && <RequestsSkeleton />}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-3xl border border-red-200 bg-red-50 p-6 text-center"
        >
          <AlertCircle className="mx-auto text-red-600" size={28} />
          <h2 className="mt-3 text-base font-bold text-red-800">
            Could not load assigned requests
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

      {!loading && !error && requests.length === 0 && (
        <div className="rounded-3xl border border-dashed border-[#c7dbc9] bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#edf5ec] text-[#064B32]">
            <PackageOpen size={24} />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#14251C]">
            {hasFilters ? "No matching requests" : "No assigned requests yet"}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#53665a]">
            {hasFilters
              ? "Try clearing your search or changing the status filter."
              : "When an Admin assigns a pickup request to your account, it will appear here."}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setPage(1);
                setSearchInput("");
                setStatus("");
              }}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#064B32] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b6241]"
            >
              Reset Filters
            </button>
          )}
        </div>
      )}

      {!loading && !error && requests.length > 0 && (
        <>
          <div className="hidden overflow-hidden rounded-3xl border border-[#dce8df] bg-white shadow-sm lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead className="border-b border-[#e5ede6] bg-[#f4f9f3] text-xs font-bold tracking-wider text-[#42584a] uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Request</th>
                    <th className="px-5 py-3.5">Customer</th>
                    <th className="px-5 py-3.5">Pickup Address</th>
                    <th className="px-5 py-3.5">Preferred Date</th>
                    <th className="px-5 py-3.5">Categories</th>
                    <th className="px-5 py-3.5">Est. Weight</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf3ee]">
                  {requests.map((req) => (
                    <tr key={req._id} className="transition hover:bg-[#f9fcf9]">
                      <td className="px-5 py-4 font-semibold text-[#064B32]">
                        {req.requestNumber}
                      </td>
                      <td className="px-5 py-4 text-[#14251C]">
                        {req.customer?.name || "Customer"}
                      </td>
                      <td className="max-w-[210px] truncate px-5 py-4 text-[#42584a]" title={req.pickupAddress}>
                        {req.pickupAddress}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-[#42584a]">
                        {formatDate(req.preferredPickupDate)}
                      </td>
                      <td className="max-w-[160px] truncate px-5 py-4 text-[#42584a]" title={getCategories(req.items)}>
                        {getCategories(req.items)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-medium text-[#14251C]">
                        {getEstimatedWeight(req.items)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            STATUS_BADGES[req.status] ||
                            "bg-slate-100 text-slate-700 border-slate-200"
                          }`}
                        >
                          {req.status?.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/operator/requests/${req._id}`}
                          className="inline-flex items-center gap-1 rounded-full border border-[#cfe0d2] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#064B32] transition hover:bg-[#edf5ec]"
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
            {requests.map((req) => (
              <article
                key={req._id}
                className="rounded-2xl border border-[#dce8df] bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-[#064B32]">
                      {req.requestNumber}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-[#14251C]">
                      {req.customer?.name || "Customer"}
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      STATUS_BADGES[req.status] ||
                      "bg-slate-100 text-slate-700 border-slate-200"
                    }`}
                  >
                    {req.status?.replace(/_/g, " ")}
                  </span>
                </div>

                <div className="mt-3 space-y-1.5 border-t border-[#edf3ee] pt-3 text-xs text-[#42584a]">
                  <p>{req.pickupAddress}</p>
                  <p className="flex items-center gap-1.5">
                    <CalendarDays size={13} className="text-[#66806d]" />
                    Preferred: {formatDate(req.preferredPickupDate)}
                  </p>
                  <p>
                    <strong>Categories:</strong> {getCategories(req.items)} (
                    {getEstimatedWeight(req.items)})
                  </p>
                </div>

                <Link
                  href={`/operator/requests/${req._id}`}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#064B32] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0b6241]"
                >
                  Manage Request
                  <ArrowRight size={14} />
                </Link>
              </article>
            ))}
          </div>

          <div className="flex flex-col gap-3 rounded-2xl border border-[#dce8df] bg-white px-4 py-3 text-xs text-[#42584a] sm:flex-row sm:items-center sm:justify-between">
            <span>
              Showing page <strong>{page}</strong> of <strong>{totalPages}</strong> ({total} total)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-full border border-[#cfe0d2] px-3 py-1.5 font-semibold text-[#064B32] transition hover:bg-[#edf5ec] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ChevronLeft size={14} />
                Prev
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-full border border-[#cfe0d2] px-3 py-1.5 font-semibold text-[#064B32] transition hover:bg-[#edf5ec] disabled:cursor-not-allowed disabled:opacity-45"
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
