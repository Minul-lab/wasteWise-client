"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  Loader2,
  MapPin,
  Recycle,
  RefreshCw,
  Truck,
  UserRound,
  XCircle,
} from "lucide-react";
import { fetchWithAuth } from "@/lib/api-client";
import { requestNotificationsRefresh } from "@/lib/notification-events";
import UploadedImage from "@/components/upload/UploadedImage";
import { useToast } from "@/components/ui/toast";

const CANCELLABLE_STATUSES = new Set(["REQUESTED", "APPROVED", "SCHEDULED"]);

const NORMAL_WORKFLOW = [
  { key: "REQUESTED", label: "Requested" },
  { key: "APPROVED", label: "Approved" },
  { key: "SCHEDULED", label: "Scheduled" },
  { key: "COLLECTED", label: "Collected" },
  { key: "AWAITING_PAYMENT", label: "Awaiting Payment" },
  { key: "PAID", label: "Paid" },
  { key: "COMPLETED", label: "Completed" },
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

function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatWeight(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return "Pending";
  return `${value.toLocaleString("en-US", { maximumFractionDigits: 2 })} kg`;
}

function DetailsSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading request details">
      <div className="h-28 animate-pulse rounded-2xl border border-[#dce8df] bg-white" />
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="h-44 animate-pulse rounded-2xl border border-[#dce8df] bg-white" />
        <div className="h-44 animate-pulse rounded-2xl border border-[#dce8df] bg-white" />
      </div>
      <div className="h-56 animate-pulse rounded-2xl border border-[#dce8df] bg-white" />
    </div>
  );
}

export default function RequestDetailsView({ requestId }) {
  const router = useRouter();
  const { toast } = useToast();

  const [request, setRequest] = useState(null);
  const [recyclingRecords, setRecyclingRecords] = useState([]);
  const [viewState, setViewState] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [notFound, setNotFound] = useState(false);

  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [paying, setPaying] = useState(false);
  const payLockRef = useRef(false);
  const [actionSuccess, setActionSuccess] = useState("");
  const [actionError, setActionError] = useState("");
  const [proofImageFailed, setProofImageFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const reloadDetails = () => {
    setViewState("loading");
    setErrorMessage("");
    setNotFound(false);
    setAttempt((prev) => prev + 1);
  };

  useEffect(() => {
    let active = true;

    async function fetchDetails() {
      try {
        const [requestData, recyclingRes] = await Promise.all([
          fetchWithAuth(`/api/pickup-requests/${encodeURIComponent(requestId)}`),
          fetchWithAuth(
            `/api/recycling/pickup/${encodeURIComponent(requestId)}`,
          ).catch(() => ({ data: [] })),
        ]);

        if (!active) return;

        setRequest(requestData);
        setRecyclingRecords(
          Array.isArray(recyclingRes?.data) ? recyclingRes.data : [],
        );
        setProofImageFailed(false);
        setErrorMessage("");
        setNotFound(false);
        setViewState("ready");
      } catch (error) {
        if (!active) return;

        if (error?.status === 401) {
          router.replace("/login");
          return;
        }

        if (error?.status === 404) {
          setNotFound(true);
          setViewState("error");
          return;
        }

        setErrorMessage(
          error?.message || "Could not load pickup request details.",
        );
        setViewState("error");
      }
    }

    fetchDetails();

    return () => {
      active = false;
    };
  }, [requestId, attempt, router]);

  const handlePayNow = async () => {
    if (payLockRef.current || paying) return;

    payLockRef.current = true;
    setPaying(true);
    setActionError("");
    setActionSuccess("");

    try {
      const response = await fetchWithAuth(
        `/api/payments/checkout/${encodeURIComponent(requestId)}`,
        { method: "POST" },
      );

      const checkoutUrl = response?.data?.checkoutUrl;
      if (!checkoutUrl) {
        throw new Error("Stripe Checkout URL was not returned by the server.");
      }

      window.location.assign(checkoutUrl);
    } catch (error) {
      if (error?.status === 401) {
        router.replace("/login");
        return;
      }

      payLockRef.current = false;
      setPaying(false);
      const message =
        error?.message || "Could not start Stripe Checkout. Please try again.";
      setActionError(message);
      toast.error(message);
    }
  };

  const handleConfirmCancel = async () => {
    if (cancelling) return;

    setCancelling(true);
    setActionError("");
    setActionSuccess("");

    try {
      await fetchWithAuth(
        `/api/pickup-requests/${encodeURIComponent(requestId)}/cancel`,
        { method: "PATCH" },
      );

      setShowCancelModal(false);
      setActionSuccess("Your pickup request has been cancelled.");
      // The server creates a REQUEST_CANCELLED notification for the customer
      // (and the assigned operator); refresh the bell so its toast appears now.
      requestNotificationsRefresh();
      reloadDetails();
    } catch (error) {
      if (error?.status === 401) {
        router.replace("/login");
        return;
      }

      setShowCancelModal(false);
      const message =
        error?.message || "Could not cancel this pickup request.";
      setActionError(message);
      toast.error(message);
    } finally {
      setCancelling(false);
    }
  };

  if (viewState === "loading") {
    return (
      <div className="mx-auto max-w-6xl space-y-6">
        <Link
          href="/dashboard/requests"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#064B32] hover:underline"
        >
          <ArrowLeft size={16} /> Back to My Requests
        </Link>
        <DetailsSkeleton />
      </div>
    );
  }

  if (viewState === "error") {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          href="/dashboard/requests"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#064B32] hover:underline"
        >
          <ArrowLeft size={16} /> Back to My Requests
        </Link>

        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-white p-7 text-center shadow-sm"
        >
          <AlertCircle size={28} className="mx-auto mb-3 text-red-600" />
          <h1 className="text-xl font-bold text-[#064B32]">
            {notFound ? "Pickup request not found" : "Could not load request"}
          </h1>
          <p className="mt-2 text-sm text-[#53665a]">
            {notFound
              ? "This request does not exist or you do not have permission to view it."
              : errorMessage}
          </p>
          {!notFound && (
            <button
              type="button"
              onClick={reloadDetails}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#064B32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0b6241]"
            >
              <RefreshCw size={15} /> Retry
            </button>
          )}
        </div>
      </div>
    );
  }

  const statusMeta = STATUS_BADGES[request.status] || {
    label: request.status,
    className: "bg-slate-100 text-slate-700 border-slate-200",
  };
  const payBadge =
    PAYMENT_BADGES[request.paymentStatus] ||
    "bg-slate-100 text-slate-700 border-slate-200";
  const canCancel = CANCELLABLE_STATUSES.has(request.status);
  const canPay =
    request.status === "AWAITING_PAYMENT" && request.paymentStatus !== "PAID";
  const items = Array.isArray(request.items) ? request.items : [];
  const categoryNameById = new Map(
    items.map((item) => [String(item.category), item.categoryName]),
  );

  const isTerminalAlternative =
    request.status === "CANCELLED" || request.status === "REJECTED";
  const currentStepIndex = NORMAL_WORKFLOW.findIndex(
    (step) => step.key === request.status,
  );

  const getStepTimestamp = (stepKey) => {
    if (stepKey === "REQUESTED") return formatDate(request.createdAt);
    if (stepKey === "SCHEDULED" && request.confirmedPickupDate) {
      return formatDate(request.confirmedPickupDate);
    }
    if (
      (stepKey === "COLLECTED" || stepKey === "AWAITING_PAYMENT") &&
      request.collectedAt
    ) {
      return formatDate(request.collectedAt);
    }
    return null;
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/requests"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#064B32] hover:underline"
        >
          <ArrowLeft size={16} /> Back to My Requests
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {canPay && (
            <button
              type="button"
              onClick={handlePayNow}
              disabled={paying}
              className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#0b6241] disabled:cursor-not-allowed disabled:opacity-65"
            >
              {paying ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <CreditCard size={16} />
              )}
              {paying
                ? "Redirecting to Stripe..."
                : `Pay Now (${formatCurrency(request.finalFee)})`}
            </button>
          )}

          {canCancel && (
            <button
              type="button"
              onClick={() => setShowCancelModal(true)}
              className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
            >
              <XCircle size={16} />
              Cancel Request
            </button>
          )}
        </div>
      </div>

      {actionSuccess && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-[#b9d8be] bg-[#f1f9f0] px-4 py-3 text-sm text-[#064B32]"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#278443]" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Header Summary Card */}
      <section className="rounded-2xl border border-[#dce8df] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.16em] text-[#34744a] uppercase">
              Pickup Request Details
            </p>
            <h1 className="mt-1 font-mono text-2xl font-bold text-[#064B32] sm:text-3xl">
              {request.requestNumber}
            </h1>
            <p className="mt-1.5 text-sm text-[#53665a]">
              Requested on {formatDateTime(request.createdAt)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.className}`}
            >
              {statusMeta.label}
            </span>
            <span
              className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${payBadge}`}
            >
              Payment: {request.paymentStatus}
            </span>
          </div>
        </div>

        {request.status === "REJECTED" && request.rejectionReason && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <strong className="font-semibold">Rejection reason:</strong>{" "}
            {request.rejectionReason}
          </div>
        )}
      </section>

      {/* Progress Timeline (using only real status & timestamp data) */}
      <section
        aria-labelledby="timeline-heading"
        className="rounded-2xl border border-[#dce8df] bg-white p-6 shadow-sm"
      >
        <h2
          id="timeline-heading"
          className="text-base font-bold text-[#064B32]"
        >
          Request status timeline
        </h2>

        {isTerminalAlternative ? (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-[#dce8df] bg-[#f7faf7] p-4 text-sm text-[#354c3e]">
            <span
              className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.className}`}
            >
              {statusMeta.label}
            </span>
            <span>
              Created {formatDate(request.createdAt)} · Last updated{" "}
              {formatDateTime(request.updatedAt)}
            </span>
          </div>
        ) : (
          <ol className="mt-5 grid gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {NORMAL_WORKFLOW.map((step, index) => {
              const isReached =
                currentStepIndex >= 0 && index <= currentStepIndex;
              const isCurrent = step.key === request.status;
              const timestamp = isReached ? getStepTimestamp(step.key) : null;

              return (
                <li
                  key={step.key}
                  className={`rounded-xl border p-3 text-center ${
                    isCurrent
                      ? "border-[#064B32] bg-[#e3f5e0] text-[#064B32]"
                      : isReached
                        ? "border-[#b9d8be] bg-[#f4f9f3] text-[#286441]"
                        : "border-[#e6eee5] bg-[#fafcfa] text-[#84998b]"
                  }`}
                >
                  <p className="text-xs font-bold">{step.label}</p>
                  <p className="mt-1 text-[11px]">
                    {timestamp || (isCurrent ? "Current" : "—")}
                  </p>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      {/* Info Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Address & Service Area */}
        <section className="rounded-2xl border border-[#dce8df] bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#064B32]">
            <MapPin size={18} className="text-[#278443]" />
            Pickup information
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-xs font-medium text-[#66806d]">Service Area</dt>
              <dd className="mt-0.5 font-semibold text-[#14251C]">
                {request.serviceAreaSnapshot
                  ? `${request.serviceAreaSnapshot.name} — ${request.serviceAreaSnapshot.city}, ${request.serviceAreaSnapshot.district}`
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#66806d]">
                Pickup Address
              </dt>
              <dd className="mt-0.5 text-[#14251C]">
                {request.pickupAddress || "—"}
              </dd>
            </div>
            {request.additionalInstructions && (
              <div>
                <dt className="text-xs font-medium text-[#66806d]">
                  Additional Instructions
                </dt>
                <dd className="mt-0.5 text-[#354c3e]">
                  {request.additionalInstructions}
                </dd>
              </div>
            )}
            {request.wasteImageUrl && (
              <div>
                <dt className="text-xs font-medium text-[#66806d]">
                  Waste Photo
                </dt>
                <dd className="mt-1.5">
                  <UploadedImage
                    src={request.wasteImageUrl}
                    alt="Waste photo"
                    className="max-h-56 w-full rounded-xl border border-[#dce8df] object-cover"
                  />
                </dd>
              </div>
            )}
          </dl>
        </section>

        {/* Schedule & Operator */}
        <section className="rounded-2xl border border-[#dce8df] bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#064B32]">
            <CalendarDays size={18} className="text-[#278443]" />
            Schedule &amp; operator
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-[#66806d]">
                  Preferred Schedule
                </dt>
                <dd className="mt-0.5 font-medium text-[#14251C]">
                  {formatDate(request.preferredPickupDate)}
                </dd>
                <dd className="flex items-center gap-1 text-xs text-[#66806d]">
                  <Clock3 size={12} /> {request.preferredTimeSlot || "—"}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium text-[#66806d]">
                  Confirmed Schedule
                </dt>
                {request.confirmedPickupDate ? (
                  <>
                    <dd className="mt-0.5 font-semibold text-[#064B32]">
                      {formatDate(request.confirmedPickupDate)}
                    </dd>
                    <dd className="flex items-center gap-1 text-xs text-[#42584a]">
                      <Clock3 size={12} /> {request.confirmedTimeSlot || "—"}
                    </dd>
                  </>
                ) : (
                  <dd className="mt-0.5 text-[#66806d]">Not confirmed yet</dd>
                )}
              </div>
            </div>

            <div className="border-t border-[#edf3ec] pt-3">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-[#66806d]">
                <UserRound size={13} /> Assigned Operator
              </dt>
              {request.assignedOperator ? (
                <dd className="mt-0.5 font-semibold text-[#14251C]">
                  {request.assignedOperator.name}
                  {request.assignedOperator.phone
                    ? ` · ${request.assignedOperator.phone}`
                    : ""}
                </dd>
              ) : (
                <dd className="mt-0.5 text-[#66806d]">Not assigned yet</dd>
              )}
            </div>
          </dl>
        </section>
      </div>

      {/* Waste Items & Fees */}
      <section className="overflow-hidden rounded-2xl border border-[#dce8df] bg-white shadow-sm">
        <div className="border-b border-[#e3ebe4] px-6 py-4">
          <h2 className="text-base font-bold text-[#064B32]">
            Waste categories &amp; fees
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="bg-[#f4f9f3] text-xs font-semibold tracking-wide text-[#42584a] uppercase">
              <tr>
                <th className="px-6 py-3">Category</th>
                <th className="px-6 py-3">Est. Weight</th>
                <th className="px-6 py-3">Actual Weight</th>
                <th className="px-6 py-3 text-right">Unit Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3ec]">
              {items.map((item) => (
                <tr key={String(item.category)}>
                  <td className="px-6 py-3.5">
                    <p className="font-semibold text-[#14251C]">
                      {item.categoryName}
                    </p>
                    {item.description && (
                      <p className="mt-0.5 text-xs text-[#66806d]">
                        {item.description}
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-3.5">
                    {formatWeight(item.estimatedWeightKg)}
                  </td>
                  <td className="px-6 py-3.5 font-medium text-[#14251C]">
                    {formatWeight(item.actualWeightKg)}
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    {formatCurrency(item.unitPrice)} / kg
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-6 border-t border-[#e3ebe4] bg-[#f7faf7] px-6 py-4 text-sm">
          <div>
            <span className="text-[#53665a]">Estimated Fee: </span>
            <span className="font-bold text-[#14251C]">
              {formatCurrency(request.estimatedFee)}
            </span>
          </div>
          <div>
            <span className="text-[#53665a]">Final Fee: </span>
            <span className="text-base font-bold text-[#064B32]">
              {typeof request.finalFee === "number"
                ? formatCurrency(request.finalFee)
                : "Pending collection"}
            </span>
          </div>
        </div>
      </section>

      {/* Collection & Recycling */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#dce8df] bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#064B32]">
            <Truck size={18} className="text-[#278443]" />
            Collection information
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-xs font-medium text-[#66806d]">Collected At</dt>
              <dd className="mt-0.5 text-[#14251C]">
                {request.collectedAt
                  ? formatDateTime(request.collectedAt)
                  : "Not collected yet"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#66806d]">
                Collection Notes
              </dt>
              <dd className="mt-0.5 text-[#354c3e]">
                {request.collectionNotes || "No collection notes recorded."}
              </dd>
            </div>
            {request.collectionProofImageUrl && (
              <div>
                <dt className="mb-1.5 text-xs font-medium text-[#66806d]">
                  Collection Proof
                </dt>
                {!proofImageFailed ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={request.collectionProofImageUrl}
                    alt="Collection proof"
                    className="max-h-56 w-full rounded-xl border border-[#dce8df] object-cover"
                    onError={() => setProofImageFailed(true)}
                  />
                ) : (
                  <a
                    href={request.collectionProofImageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-[#064B32] underline"
                  >
                    Open collection proof link
                  </a>
                )}
              </div>
            )}
          </dl>
        </section>

        <section className="rounded-2xl border border-[#dce8df] bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#064B32]">
            <Recycle size={18} className="text-[#278443]" />
            Recycling summary
          </h2>
          {recyclingRecords.length === 0 ? (
            <p className="mt-4 text-sm text-[#53665a]">
              No recycling records have been logged for this request yet.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {recyclingRecords.map((record) => (
                <div
                  key={String(record._id)}
                  className="rounded-xl border border-[#dce8df] bg-[#f9fcf9] p-4 text-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-[#064B32]">
                      {categoryNameById.get(String(record.category)) ||
                        "Category"}
                    </p>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        record.status === "PROCESSED"
                          ? "bg-[#e3f5e0] text-[#064B32]"
                          : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {record.status}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#42584a]">
                    Actual: {formatWeight(record.actualWeightKg)} · Recyclable:{" "}
                    {formatWeight(record.recyclableWeightKg)} · Non-recyclable:{" "}
                    {formatWeight(record.nonRecyclableWeightKg)}
                  </p>
                  {record.recyclingCenter && (
                    <p className="mt-1 text-xs text-[#66806d]">
                      Center: {record.recyclingCenter}
                    </p>
                  )}
                  {record.notes && (
                    <p className="mt-1 text-xs text-[#53665a]">
                      {record.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Cancel Confirmation Modal */}
      {showCancelModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-dialog-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#dce8df] bg-white p-6 shadow-xl">
            <h3
              id="cancel-dialog-title"
              className="text-lg font-bold text-[#064B32]"
            >
              Cancel pickup request?
            </h3>
            <p className="mt-2 text-sm text-[#53665a]">
              Are you sure you want to cancel request{" "}
              <span className="font-mono font-semibold text-[#14251C]">
                {request.requestNumber}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                disabled={cancelling}
                className="rounded-full border border-[#c9dacd] bg-white px-4 py-2 text-sm font-semibold text-[#064B32] hover:bg-[#f1f7ef] disabled:opacity-60"
              >
                Keep request
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                disabled={cancelling}
                className="inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {cancelling && <Loader2 size={15} className="animate-spin" />}
                {cancelling ? "Cancelling..." : "Yes, cancel request"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
