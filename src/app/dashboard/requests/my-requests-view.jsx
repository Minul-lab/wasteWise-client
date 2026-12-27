"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpDown,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  PackageOpen,
  PlusCircle,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { fetchWithAuth } from "@/lib/api-client";

const PAGE_SIZE = 10;

const REQUEST_STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "REQUESTED", label: "Requested" },
  { value: "APPROVED", label: "Approved" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "COLLECTED", label: "Collected" },
  { value: "AWAITING_PAYMENT", label: "Awaiting Payment" },
  { value: "PAID", label: "Paid" },
  { value: "COMPLETED", label: "Completed" },
  { value: "REJECTED", label: "Rejected" },
  { value: "CANCELLED", label: "Cancelled" },
];

const STATUS_BADGES = {
  REQUESTED: {
    label: "Requested",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  APPROVED: {
    label: "Approved",
    className: "bg-sky-50 text-sky-800 border-sky-200",
  },
  SCHEDULED: {
    label: "Scheduled",
    className: "bg-indigo-50 text-indigo-800 border-indigo-200",
  },
  COLLECTED: {
    label: "Collected",
    className: "bg-teal-50 text-teal-800 border-teal-200",
  },
  AWAITING_PAYMENT: {
    label: "Awaiting Payment",
    className: "bg-orange-50 text-orange-800 border-orange-200",
  },
  PAID: {
    label: "Paid",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-[#e3f5e0] text-[#064B32] border-[#b7deb1]",
  },
  REJECTED: {
    label: "Rejected",
    className: "bg-red-50 text-red-700 border-red-200",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-slate-100 text-slate-700 border-slate-200",
  },
};

const PAYMENT_BADGES = {
  UNPAID: "bg-slate-100 text-slate-700 border-slate-200",
  PENDING: "bg-amber-50 text-amber-800 border-amber-200",
  PAID: "bg-[#e3f5e0] text-[#064B32] border-[#b7deb1]",
  FAILED: "bg-red-50 text-red-700 border-red-200",
};

function formatCurrency(amount) {
  const safe = typeof amount === "number" && Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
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

function getCategoryNames(request) {
  if (!Array.isArray(request?.items) || request.items.length === 0) {
    return "—";
  }
  const names = request.items.map((item) => item?.categoryName).filter(Boolean);
  return names.length ? names.join(", ") : "—";
}

function RequestsSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading requests">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div
          key={idx}
          className="h-24 animate-pulse rounded-2xl border border-[#dce8df] bg-white"
        />
      ))}
    </div>
  );
}

export default function MyRequestsView() {
  const router = useRouter();

  const [requests, setRequests] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [viewState, setViewState] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [attempt, setAttempt] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortOrder, setSortOrder] = useState("desc");

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;

    async function loadRequests() {
      setViewState("loading");
      setErrorMessage("");

      try {
        const params = new URLSearchParams();
        if (debouncedSearch) params.set("search", debouncedSearch);
        if (statusFilter) params.set("status", statusFilter);
        params.set("sort", sortOrder);
        params.set("page", String(page));
        params.set("limit", String(PAGE_SIZE));

        const data = await fetchWithAuth(
          `/api/pickup-requests/my?${params.toString()}`,
        );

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
        setViewState("ready");
      } catch (error) {
        if (!active) return;

        if (error?.status === 401) {
          router.replace("/login");
          return;
        }

        setErrorMessage(
          error?.message || "Unable to load your pickup requests right now.",
        );
        setViewState("error");
      }
    }

    loadRequests();

    return () => {
      active = false;
    };
  }, [debouncedSearch, statusFilter, sortOrder, page, attempt, router]);

  const hasActiveFilters = Boolean(debouncedSearch || statusFilter);

  const resultLabel = useMemo(() => {
    return `${total} ${total === 1 ? "request" : "requests"}`;
  }, [total]);

  const handleResetFilters = () => {
    setPage(1);
    setSearchInput("");
    setDebouncedSearch("");
    setStatusFilter("");
    setSortOrder("desc");
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[#34744a] uppercase">
            Customer Portal
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#064B32] sm:text-4xl">
            My Collection Requests
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#53665a]">
            View, search, filter, and track every waste pickup request submitted
            from your account.
          </p>
        </div>

        <Link
          href="/dashboard/request-pickup"
          className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b6241]"
        >
          <PlusCircle size={17} />
          New Request
        </Link>
      </div>

      {/* Controls */}
      <div className="rounded-2xl border border-[#dce8df] bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-[1fr_200px_190px]">
          <div className="relative">
            <Search
              size={17}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#66806d]"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by request number (e.g. WR-...)"
              aria-label="Search by request number"
              className="w-full rounded-xl border border-[#cfe0d2] bg-white py-2.5 pr-9 pl-10 text-sm text-[#14251C] placeholder:text-[#84998b] outline-none transition focus:border-[#064B32] focus:ring-3 focus:ring-[#064B32]/10"
            />
            {searchInput && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearchInput("");
                  setDebouncedSearch("");
                  setPage(1);
                }}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-[#66806d] hover:bg-[#edf5ec] hover:text-[#064B32]"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <select
            value={statusFilter}
            onChange={(event) => {
              setPage(1);
              setStatusFilter(event.target.value);
            }}
            aria-label="Filter by request status"
            className="w-full rounded-xl border border-[#cfe0d2] bg-white px-3.5 py-2.5 text-sm text-[#14251C] outline-none transition focus:border-[#064B32] focus:ring-3 focus:ring-[#064B32]/10"
          >
            {REQUEST_STATUS_OPTIONS.map((option) => (
              <option key={option.value || "all"} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <div className="relative">
            <ArrowUpDown
              size={15}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#66806d]"
            />
            <select
              value={sortOrder}
              onChange={(event) => {
                setPage(1);
                setSortOrder(event.target.value);
              }}
              aria-label="Sort by request date"
              className="w-full rounded-xl border border-[#cfe0d2] bg-white py-2.5 pr-3.5 pl-9 text-sm text-[#14251C] outline-none transition focus:border-[#064B32] focus:ring-3 focus:ring-[#064B32]/10"
            >
              <option value="desc">Newest first</option>
              <option value="asc">Oldest first</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#53665a]">
          <span>
            {viewState === "ready" ? `Showing ${resultLabel}` : "Loading..."}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="font-semibold text-[#064B32] hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      {viewState === "loading" && <RequestsSkeleton />}

      {viewState === "error" && (
        <div
          role="alert"
          className="flex flex-col items-start gap-4 rounded-2xl border border-red-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertCircle size={20} className="mt-0.5 shrink-0 text-red-600" />
            <div>
              <h2 className="text-base font-semibold text-red-800">
                Could not load your requests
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

      {viewState === "ready" && requests.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#c9dacd] bg-white px-6 py-14 text-center">
          <span className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e3f2e1] text-[#064B32]">
            <PackageOpen size={24} />
          </span>
          <h2 className="text-lg font-semibold text-[#064B32]">
            {hasActiveFilters
              ? "No matching requests found"
              : "No collection requests yet"}
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-[#53665a]">
            {hasActiveFilters
              ? "Try changing your search query or clearing the status filter."
              : "Submit your first waste pickup request to start tracking collections here."}
          </p>
          <div className="mt-5">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={handleResetFilters}
                className="rounded-full border border-[#c9dacd] bg-white px-5 py-2.5 text-sm font-semibold text-[#064B32] hover:bg-[#f1f7ef]"
              >
                Reset filters
              </button>
            ) : (
              <Link
                href="/dashboard/request-pickup"
                className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0b6241]"
              >
                <PlusCircle size={16} />
                Request Waste Pickup
              </Link>
            )}
          </div>
        </div>
      )}

      {viewState === "ready" && requests.length > 0 && (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-[#dce8df] bg-white shadow-sm lg:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#e3ebe4] bg-[#f4f9f3] text-xs font-semibold tracking-wide text-[#42584a] uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Request</th>
                    <th className="px-5 py-3.5">Categories</th>
                    <th className="px-5 py-3.5">Pickup Schedule</th>
                    <th className="px-5 py-3.5">Fee</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf3ec]">
                  {requests.map((request) => {
                    const statusMeta = STATUS_BADGES[request.status] || {
                      label: request.status,
                      className: "bg-slate-100 text-slate-700 border-slate-200",
                    };
                    const payBadge =
                      PAYMENT_BADGES[request.paymentStatus] ||
                      "bg-slate-100 text-slate-700 border-slate-200";
                    const hasFinalFee =
                      typeof request.finalFee === "number" &&
                      Number.isFinite(request.finalFee);
                    const pickupDate =
                      request.confirmedPickupDate || request.preferredPickupDate;
                    const timeSlot =
                      request.confirmedTimeSlot || request.preferredTimeSlot;

                    return (
                      <tr
                        key={request._id}
                        className="align-top transition hover:bg-[#f9fcf9]"
                      >
                        <td className="px-5 py-4">
                          <p className="font-mono text-xs font-bold text-[#064B32]">
                            {request.requestNumber}
                          </p>
                          <p className="mt-1 text-xs text-[#66806d]">
                            Requested {formatDate(request.createdAt)}
                          </p>
                        </td>
                        <td className="max-w-[220px] px-5 py-4">
                          <p className="truncate font-medium text-[#14251C]">
                            {getCategoryNames(request)}
                          </p>
                          {request.serviceAreaSnapshot?.name && (
                            <p className="mt-0.5 text-xs text-[#66806d]">
                              {request.serviceAreaSnapshot.name}
                            </p>
                          )}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <p className="flex items-center gap-1.5 font-medium text-[#14251C]">
                            <CalendarDays size={14} className="text-[#278443]" />
                            {formatDate(pickupDate)}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#66806d]">
                            <Clock3 size={13} />
                            {timeSlot || "—"}
                          </p>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <p className="font-semibold text-[#14251C]">
                            {formatCurrency(
                              hasFinalFee
                                ? request.finalFee
                                : request.estimatedFee,
                            )}
                          </p>
                          <p className="text-[11px] text-[#66806d]">
                            {hasFinalFee ? "Final fee" : "Estimated"}
                          </p>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <div className="flex flex-col items-start gap-1.5">
                            <span
                              className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.className}`}
                            >
                              {statusMeta.label}
                            </span>
                            <span
                              className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${payBadge}`}
                            >
                              {request.paymentStatus}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <Link
                            href={`/dashboard/requests/${request._id}`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#c9dacd] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#064B32] transition hover:bg-[#edf5ec]"
                          >
                            View Details
                            <ArrowRight size={13} />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile / Tablet Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:hidden">
            {requests.map((request) => {
              const statusMeta = STATUS_BADGES[request.status] || {
                label: request.status,
                className: "bg-slate-100 text-slate-700 border-slate-200",
              };
              const hasFinalFee =
                typeof request.finalFee === "number" &&
                Number.isFinite(request.finalFee);
              const pickupDate =
                request.confirmedPickupDate || request.preferredPickupDate;
              const timeSlot =
                request.confirmedTimeSlot || request.preferredTimeSlot;

              return (
                <article
                  key={request._id}
                  className="flex flex-col justify-between rounded-2xl border border-[#dce8df] bg-white p-5 shadow-sm"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs font-bold text-[#064B32]">
                          {request.requestNumber}
                        </p>
                        <p className="mt-0.5 text-xs text-[#66806d]">
                          Requested {formatDate(request.createdAt)}
                        </p>
                      </div>
                      <span
                        className={`inline-flex shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.className}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>

                    <dl className="mt-4 space-y-2 text-sm">
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#66806d]">Categories</dt>
                        <dd className="text-right font-medium text-[#14251C]">
                          {getCategoryNames(request)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#66806d]">Pickup</dt>
                        <dd className="text-right text-[#14251C]">
                          {formatDate(pickupDate)}
                          {timeSlot ? ` · ${timeSlot}` : ""}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#66806d]">
                          {hasFinalFee ? "Final fee" : "Estimated fee"}
                        </dt>
                        <dd className="font-semibold text-[#064B32]">
                          {formatCurrency(
                            hasFinalFee
                              ? request.finalFee
                              : request.estimatedFee,
                          )}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <Link
                    href={`/dashboard/requests/${request._id}`}
                    className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#c9dacd] bg-white px-4 py-2 text-xs font-semibold text-[#064B32] transition hover:bg-[#edf5ec]"
                  >
                    View Details
                    <ArrowRight size={13} />
                  </Link>
                </article>
              );
            })}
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
