"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CreditCard,
  Eye,
  ReceiptText,
  RefreshCw,
  X,
} from "lucide-react";
import { fetchWithAuth } from "@/lib/api-client";

const TRANSACTION_STATUS_BADGES = {
  PAID: {
    label: "Paid",
    className: "bg-[#e3f5e0] text-[#064B32] border-[#b7deb1]",
  },
  PENDING: {
    label: "Pending",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  FAILED: {
    label: "Failed",
    className: "bg-red-50 text-red-700 border-red-200",
  },
  EXPIRED: {
    label: "Expired",
    className: "bg-slate-100 text-slate-700 border-slate-200",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-slate-100 text-slate-700 border-slate-200",
  },
};

function getStatusBadge(status) {
  const key = String(status || "").toUpperCase();
  return (
    TRANSACTION_STATUS_BADGES[key] || {
      label: key || "Unknown",
      className: "bg-slate-100 text-slate-700 border-slate-200",
    }
  );
}

function getTransactionId(tx) {
  return (
    tx?.stripePaymentIntentId ||
    tx?.stripeCheckoutSessionId ||
    tx?._id ||
    "—"
  );
}

function formatAmount(amountMinor, currency = "usd") {
  const normalizedCurrency = String(currency || "usd").toUpperCase();
  const safeMinor =
    typeof amountMinor === "number" && Number.isFinite(amountMinor)
      ? amountMinor
      : 0;

  try {
    const formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: normalizedCurrency,
    });
    const digits = formatter.resolvedOptions().maximumFractionDigits ?? 2;
    const divisor = 10 ** digits;
    return `${formatter.format(safeMinor / divisor)} ${normalizedCurrency}`;
  } catch {
    return `${(safeMinor / 100).toFixed(2)} ${normalizedCurrency}`;
  }
}

function formatDate(value, includeTime = false) {
  if (!value) return "—";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "—";

  const options = includeTime
    ? {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }
    : {
        month: "short",
        day: "numeric",
        year: "numeric",
      };

  return new Intl.DateTimeFormat("en-US", options).format(date);
}

function getPickupId(tx) {
  if (!tx?.pickupRequest) return null;
  if (typeof tx.pickupRequest === "string") return tx.pickupRequest;
  return tx.pickupRequest._id || null;
}

function getRequestNumber(tx) {
  if (tx?.pickupRequest && typeof tx.pickupRequest === "object") {
    return tx.pickupRequest.requestNumber || "—";
  }
  return "—";
}

function PaymentsSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading payments">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div
          key={idx}
          className="h-20 animate-pulse rounded-2xl border border-[#dce8df] bg-white"
        />
      ))}
    </div>
  );
}

function TransactionDetailsModal({ transaction, onClose }) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const badge = getStatusBadge(transaction.status);
  const pickupId = getPickupId(transaction);
  const requestNumber = getRequestNumber(transaction);
  const pickupStatus =
    transaction?.pickupRequest && typeof transaction.pickupRequest === "object"
      ? transaction.pickupRequest.status
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="transaction-details-title"
    >
      <button
        type="button"
        aria-label="Close transaction details"
        onClick={onClose}
        className="fixed inset-0 bg-black/40"
      />
      <div className="relative z-10 w-full max-w-lg rounded-3xl border border-[#dce8df] bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#e5ede6] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e3f5e0] text-[#064B32]">
              <ReceiptText size={20} />
            </div>
            <div>
              <h2
                id="transaction-details-title"
                className="text-lg font-bold text-[#14251C]"
              >
                Transaction Details
              </h2>
              <p className="text-xs text-[#53665a]">
                Provider: Stripe Checkout
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-[#53665a] transition hover:bg-[#edf5ec] hover:text-[#064B32]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-5 space-y-3 text-sm">
          <div className="flex items-center justify-between rounded-2xl bg-[#F7FAF7] px-4 py-3">
            <span className="text-[#53665a]">Status</span>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
            >
              {badge.label}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4 border-b border-[#edf3ee] pb-2.5">
            <span className="text-[#53665a]">Amount</span>
            <span className="font-bold text-[#064B32]">
              {formatAmount(transaction.amountMinor, transaction.currency)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4 border-b border-[#edf3ee] pb-2.5">
            <span className="text-[#53665a]">Payment Provider</span>
            <span className="font-medium text-[#14251C]">Stripe</span>
          </div>

          <div className="flex items-center justify-between gap-4 border-b border-[#edf3ee] pb-2.5">
            <span className="text-[#53665a]">Request Number</span>
            <span className="font-medium text-[#14251C]">{requestNumber}</span>
          </div>

          {pickupStatus && (
            <div className="flex items-center justify-between gap-4 border-b border-[#edf3ee] pb-2.5">
              <span className="text-[#53665a]">Request Status</span>
              <span className="font-medium text-[#14251C]">{pickupStatus}</span>
            </div>
          )}

          <div className="border-b border-[#edf3ee] pb-2.5">
            <p className="text-xs text-[#53665a]">Transaction ID</p>
            <p className="mt-0.5 break-all font-mono text-xs text-[#14251C]">
              {getTransactionId(transaction)}
            </p>
          </div>

          {transaction.stripePaymentIntentId && (
            <div className="border-b border-[#edf3ee] pb-2.5">
              <p className="text-xs text-[#53665a]">Stripe Payment Intent ID</p>
              <p className="mt-0.5 break-all font-mono text-xs text-[#14251C]">
                {transaction.stripePaymentIntentId}
              </p>
            </div>
          )}

          {transaction.stripeCheckoutSessionId && (
            <div className="border-b border-[#edf3ee] pb-2.5">
              <p className="text-xs text-[#53665a]">Stripe Checkout Session ID</p>
              <p className="mt-0.5 break-all font-mono text-xs text-[#14251C]">
                {transaction.stripeCheckoutSessionId}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
            <div>
              <p className="text-xs text-[#53665a]">Created</p>
              <p className="mt-0.5 font-medium text-[#14251C]">
                {formatDate(transaction.createdAt, true)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#53665a]">Last Updated</p>
              <p className="mt-0.5 font-medium text-[#14251C]">
                {formatDate(transaction.updatedAt, true)}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-[#e5ede6] pt-4">
          {pickupId && (
            <Link
              href={`/dashboard/requests/${pickupId}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#cfe0d2] bg-white px-4 py-2 text-sm font-semibold text-[#064B32] transition hover:bg-[#f1f7ef]"
            >
              View Pickup Request
              <ArrowRight size={15} />
            </Link>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-full bg-[#064B32] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#0b6241]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PaymentHistoryView() {
  const router = useRouter();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadPayments() {
      setLoading(true);
      setError("");

      try {
        const response = await fetchWithAuth("/api/payments/my");
        if (!active) return;
        setTransactions(Array.isArray(response?.data) ? response.data : []);
      } catch (err) {
        if (!active) return;
        if (err?.status === 401) {
          router.replace("/login");
          return;
        }
        setError(err?.message || "Unable to load payment history right now.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPayments();

    return () => {
      active = false;
    };
  }, [retryCount, router]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[#34744a] uppercase">
            Customer Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#14251C] sm:text-3xl">
            Payment History
          </h1>
          <p className="mt-1.5 text-sm text-[#53665a]">
            Track all Stripe payment transactions for your waste collection requests.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRetryCount((count) => count + 1)}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 self-start rounded-full border border-[#cfe0d2] bg-white px-4 py-2 text-sm font-semibold text-[#064B32] transition hover:bg-[#edf5ec] disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {loading && <PaymentsSkeleton />}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-3xl border border-red-200 bg-red-50 p-6 text-center"
        >
          <AlertCircle className="mx-auto text-red-600" size={28} />
          <h2 className="mt-3 text-base font-bold text-red-800">
            Could not load payment history
          </h2>
          <p className="mt-1 text-sm text-red-700">{error}</p>
          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#064B32] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b6241]"
          >
            <RefreshCw size={15} />
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && transactions.length === 0 && (
        <div className="rounded-3xl border border-dashed border-[#c7dbc9] bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#edf5ec] text-[#064B32]">
            <CreditCard size={24} />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#14251C]">
            No payment transactions yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#53665a]">
            Once you complete or start a payment for an awaiting pickup request, your transactions will appear here.
          </p>
          <Link
            href="/dashboard/requests"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#064B32] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b6241]"
          >
            View My Requests
            <ArrowRight size={15} />
          </Link>
        </div>
      )}

      {!loading && !error && transactions.length > 0 && (
        <>
          <div className="hidden overflow-hidden rounded-3xl border border-[#dce8df] bg-white shadow-sm md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-[#e5ede6] bg-[#f4f9f3] text-xs font-bold tracking-wider text-[#42584a] uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Transaction ID</th>
                    <th className="px-5 py-3.5">Request</th>
                    <th className="px-5 py-3.5">Amount</th>
                    <th className="px-5 py-3.5">Provider</th>
                    <th className="px-5 py-3.5">Date</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf3ee]">
                  {transactions.map((tx) => {
                    const badge = getStatusBadge(tx.status);
                    const pickupId = getPickupId(tx);
                    const requestNumber = getRequestNumber(tx);
                    const txId = getTransactionId(tx);

                    return (
                      <tr
                        key={tx._id}
                        className="transition hover:bg-[#f9fcf9]"
                      >
                        <td className="max-w-[200px] truncate px-5 py-4 font-mono text-xs text-[#14251C]" title={txId}>
                          {txId}
                        </td>
                        <td className="px-5 py-4 font-semibold">
                          {pickupId ? (
                            <Link
                              href={`/dashboard/requests/${pickupId}`}
                              className="text-[#064B32] hover:underline"
                            >
                              {requestNumber}
                            </Link>
                          ) : (
                            <span className="text-[#53665a]">{requestNumber}</span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 font-semibold text-[#14251C]">
                          {formatAmount(tx.amountMinor, tx.currency)}
                        </td>
                        <td className="px-5 py-4 text-[#42584a]">Stripe</td>
                        <td className="whitespace-nowrap px-5 py-4 text-[#42584a]">
                          {formatDate(tx.createdAt)}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedTransaction(tx)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#cfe0d2] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#064B32] transition hover:bg-[#edf5ec]"
                          >
                            <Eye size={14} />
                            View Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-4 md:hidden">
            {transactions.map((tx) => {
              const badge = getStatusBadge(tx.status);
              const pickupId = getPickupId(tx);
              const requestNumber = getRequestNumber(tx);
              const txId = getTransactionId(tx);

              return (
                <article
                  key={tx._id}
                  className="rounded-2xl border border-[#dce8df] bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#53665a]">
                        {formatDate(tx.createdAt)} · Stripe
                      </p>
                      <p className="mt-1 text-base font-bold text-[#064B32]">
                        {formatAmount(tx.amountMinor, tx.currency)}
                      </p>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <div className="mt-3 space-y-2 border-t border-[#edf3ee] pt-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#53665a]">Request</span>
                      {pickupId ? (
                        <Link
                          href={`/dashboard/requests/${pickupId}`}
                          className="font-semibold text-[#064B32] hover:underline"
                        >
                          {requestNumber}
                        </Link>
                      ) : (
                        <span className="font-medium text-[#14251C]">
                          {requestNumber}
                        </span>
                      )}
                    </div>
                    <div>
                      <span className="text-[#53665a]">Transaction ID</span>
                      <p className="mt-0.5 break-all font-mono text-[11px] text-[#14251C]">
                        {txId}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedTransaction(tx)}
                    className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#cfe0d2] bg-[#f7faf7] px-4 py-2 text-xs font-semibold text-[#064B32] transition hover:bg-[#edf5ec]"
                  >
                    <Eye size={14} />
                    View Details
                  </button>
                </article>
              );
            })}
          </div>
        </>
      )}

      {selectedTransaction && (
        <TransactionDetailsModal
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
        />
      )}
    </div>
  );
}
