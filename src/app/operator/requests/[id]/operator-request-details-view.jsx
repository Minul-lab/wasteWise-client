"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Loader2,
  MapPin,
  Phone,
  Recycle,
  RefreshCw,
  Scale,
  UserRound,
} from "lucide-react";
import { fetchWithAuth } from "@/lib/api-client";
import ImageUploadField from "@/components/upload/ImageUploadField";
import UploadedImage from "@/components/upload/UploadedImage";
import { useToast } from "@/components/ui/toast";

const TIME_SLOTS = [
  "08:00 AM - 10:00 AM",
  "10:00 AM - 12:00 PM",
  "12:00 PM - 02:00 PM",
  "02:00 PM - 04:00 PM",
  "04:00 PM - 06:00 PM",
];

const STATUS_BADGES = {
  APPROVED: "bg-sky-50 text-sky-800 border-sky-200",
  SCHEDULED: "bg-indigo-50 text-indigo-800 border-indigo-200",
  COLLECTED: "bg-teal-50 text-teal-800 border-teal-200",
  AWAITING_PAYMENT: "bg-orange-50 text-orange-800 border-orange-200",
  PAID: "bg-emerald-50 text-emerald-800 border-emerald-200",
  COMPLETED: "bg-[#e3f5e0] text-[#064B32] border-[#b7deb1]",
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

function toDateInputValue(value) {
  if (!value) return new Date().toISOString().slice(0, 10);
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }
  return date.toISOString().slice(0, 10);
}

function formatCurrency(amount) {
  const safe = typeof amount === "number" && Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(safe);
}

export default function OperatorRequestDetailsView({ requestId }) {
  const router = useRouter();
  const { toast } = useToast();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // Schedule form state
  const [confirmedPickupDate, setConfirmedPickupDate] = useState("");
  const [confirmedTimeSlot, setConfirmedTimeSlot] = useState(TIME_SLOTS[0]);
  const [scheduling, setScheduling] = useState(false);

  // Collection form state
  const [actualWeights, setActualWeights] = useState({});
  const [collectionDate, setCollectionDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [collectionNotes, setCollectionNotes] = useState("");
  const [collectionProofImageUrl, setCollectionProofImageUrl] = useState("");
  const [collecting, setCollecting] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);

  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function loadRequest() {
      setLoading(true);
      setError("");

      try {
        const data = await fetchWithAuth(
          `/api/pickup-requests/assigned/${requestId}`,
        );
        if (!active) return;

        setRequest(data);
        setConfirmedPickupDate(toDateInputValue(data.preferredPickupDate));
        setConfirmedTimeSlot(
          TIME_SLOTS.includes(data.preferredTimeSlot)
            ? data.preferredTimeSlot
            : data.preferredTimeSlot || TIME_SLOTS[0],
        );

        const initialWeights = {};
        for (const item of data.items || []) {
          initialWeights[String(item.category)] =
            typeof item.actualWeightKg === "number"
              ? String(item.actualWeightKg)
              : String(item.estimatedWeightKg ?? "");
        }
        setActualWeights(initialWeights);
        setCollectionNotes(data.collectionNotes || "");
        setCollectionProofImageUrl(data.collectionProofImageUrl || "");
      } catch (err) {
        if (!active) return;
        if (err?.status === 401) {
          router.replace("/login");
          return;
        }
        setError(err?.message || "Could not load this assigned pickup request.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadRequest();

    return () => {
      active = false;
    };
  }, [requestId, retryCount, router]);

  const handleScheduleSubmit = async (event) => {
    event.preventDefault();
    setActionError("");
    setActionSuccess("");

    if (!confirmedPickupDate || !confirmedTimeSlot.trim()) {
      const message =
        "Please select both a confirmed pickup date and time slot.";
      setActionError(message);
      toast.error(message);
      return;
    }

    setScheduling(true);
    try {
      const updated = await fetchWithAuth(
        `/api/pickup-requests/${requestId}/schedule`,
        {
          method: "PATCH",
          body: JSON.stringify({
            confirmedPickupDate,
            confirmedTimeSlot: confirmedTimeSlot.trim(),
          }),
        },
      );
      setRequest((prev) => ({ ...prev, ...updated }));
      const successMessage =
        "Pickup schedule confirmed. Status updated to SCHEDULED.";
      setActionSuccess(successMessage);
      toast.success(successMessage, { title: "Pickup scheduled" });
    } catch (err) {
      const message = err?.message || "Could not save pickup schedule.";
      setActionError(message);
      toast.error(message);
    } finally {
      setScheduling(false);
    }
  };

  const handleCollectionSubmit = async (event) => {
    event.preventDefault();
    setActionError("");
    setActionSuccess("");

    const collectedItems = [];
    for (const item of request?.items || []) {
      const raw = actualWeights[String(item.category)];
      const parsed = Number(raw);
      if (raw === "" || raw === undefined || !Number.isFinite(parsed) || parsed < 0) {
        const message = `Enter a valid non-negative actual weight for ${item.categoryName}.`;
        setActionError(message);
        toast.error(message);
        return;
      }
      collectedItems.push({
        category: item.category,
        actualWeightKg: parsed,
      });
    }

    setCollecting(true);
    try {
      // Never send unitPrice or finalFee from the client; backend computes final fee authoritatively.
      const updated = await fetchWithAuth(
        `/api/pickup-requests/${requestId}/collect`,
        {
          method: "PATCH",
          body: JSON.stringify({
            collectedItems,
            collectionProofImageUrl: collectionProofImageUrl.trim(),
            collectionNotes: collectionNotes.trim(),
            collectedAt: collectionDate,
          }),
        },
      );
      setRequest((prev) => ({ ...prev, ...updated }));
      const successMessage = `Collection recorded. Final fee calculated as ${formatCurrency(updated.finalFee)}. Status is now AWAITING_PAYMENT. The customer has been notified that payment is due.`;
      setActionSuccess(successMessage);
      toast.success(successMessage, { title: "Collection recorded" });
    } catch (err) {
      const message = err?.message || "Could not record waste collection.";
      setActionError(message);
      toast.error(message);
    } finally {
      setCollecting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4" aria-busy="true">
        <div className="h-12 w-48 animate-pulse rounded-xl bg-white" />
        <div className="h-64 animate-pulse rounded-3xl border border-[#dce8df] bg-white" />
        <div className="h-64 animate-pulse rounded-3xl border border-[#dce8df] bg-white" />
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
        <AlertCircle className="mx-auto text-red-600" size={32} />
        <h1 className="mt-3 text-lg font-bold text-red-800">
          Pickup Request Unavailable
        </h1>
        <p className="mt-1 text-sm text-red-700">
          {error || "This request could not be found or is not assigned to you."}
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link
            href="/operator/requests"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#cfe0d2] bg-white px-5 py-2.5 text-sm font-semibold text-[#064B32]"
          >
            <ArrowLeft size={15} />
            Back to Assigned Requests
          </Link>
          <button
            type="button"
            onClick={() => setRetryCount((c) => c + 1)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#064B32] px-5 py-2.5 text-sm font-semibold text-white"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/operator/requests"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#064B32] hover:underline"
        >
          <ArrowLeft size={16} />
          Back to Assigned Requests
        </Link>
        <span
          className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
            STATUS_BADGES[request.status] ||
            "bg-slate-100 text-slate-700 border-slate-200"
          }`}
        >
          {request.status?.replace(/_/g, " ")}
        </span>
      </div>

      <div>
        <p className="text-xs font-bold tracking-[0.16em] text-[#34744a] uppercase">
          Assigned Request
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#14251C] sm:text-3xl">
          {request.requestNumber}
        </h1>
      </div>

      {actionSuccess && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-2xl border border-[#b9d8be] bg-[#f1f7ef] px-4 py-3 text-sm text-[#064B32]"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#278443]" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      <section className="grid gap-5 rounded-3xl border border-[#dce8df] bg-white p-6 shadow-sm sm:grid-cols-2">
        <div className="space-y-3">
          <h2 className="text-sm font-bold tracking-wider text-[#42584a] uppercase">
            Customer & Pickup Location
          </h2>
          <p className="flex items-center gap-2 text-sm text-[#14251C]">
            <UserRound size={16} className="text-[#66806d]" />
            {request.customer?.name || "Customer"}
          </p>
          {request.customer?.phone && (
            <p className="flex items-center gap-2 text-sm text-[#42584a]">
              <Phone size={16} className="text-[#66806d]" />
              {request.customer.phone}
            </p>
          )}
          <p className="flex items-start gap-2 text-sm text-[#42584a]">
            <MapPin size={16} className="mt-0.5 shrink-0 text-[#66806d]" />
            <span>
              {request.pickupAddress}
              {request.serviceAreaSnapshot && (
                <span className="block text-xs text-[#66806d]">
                  {request.serviceAreaSnapshot.name},{" "}
                  {request.serviceAreaSnapshot.city},{" "}
                  {request.serviceAreaSnapshot.district}
                </span>
              )}
            </span>
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-bold tracking-wider text-[#42584a] uppercase">
            Schedule & Instructions
          </h2>
          <p className="flex items-center gap-2 text-sm text-[#14251C]">
            <CalendarDays size={16} className="text-[#66806d]" />
            Preferred: {formatDate(request.preferredPickupDate)} (
            {request.preferredTimeSlot})
          </p>
          {request.confirmedPickupDate && (
            <p className="text-sm font-semibold text-[#064B32]">
              Confirmed: {formatDate(request.confirmedPickupDate)} (
              {request.confirmedTimeSlot})
            </p>
          )}
          {request.additionalInstructions && (
            <p className="rounded-xl bg-[#F7FAF7] px-3 py-2 text-xs text-[#42584a]">
              <strong>Instructions:</strong> {request.additionalInstructions}
            </p>
          )}
        </div>
      </section>

      <section className="rounded-3xl border border-[#dce8df] bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-[#14251C]">
          Waste Categories & Weights
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="border-b border-[#e5ede6] text-xs font-bold tracking-wider text-[#42584a] uppercase">
              <tr>
                <th className="py-2.5 pr-4">Category</th>
                <th className="py-2.5 pr-4">Est. Weight</th>
                <th className="py-2.5 pr-4">Actual Weight</th>
                <th className="py-2.5 text-right">Saved Rate/kg</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3ee]">
              {(request.items || []).map((item) => (
                <tr key={String(item.category)}>
                  <td className="py-3 pr-4">
                    <p className="font-semibold text-[#14251C]">
                      {item.categoryName}
                    </p>
                    {item.description && (
                      <p className="text-xs text-[#66806d]">{item.description}</p>
                    )}
                  </td>
                  <td className="py-3 pr-4 text-[#42584a]">
                    {item.estimatedWeightKg} kg
                  </td>
                  <td className="py-3 pr-4 font-semibold text-[#064B32]">
                    {typeof item.actualWeightKg === "number"
                      ? `${item.actualWeightKg} kg`
                      : "Pending"}
                  </td>
                  <td className="py-3 text-right text-[#42584a]">
                    {formatCurrency(item.unitPrice)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {request.wasteImageUrl && (
          <div className="mt-4 border-t border-[#e5ede6] pt-4">
            <p className="mb-2 text-xs font-medium text-[#66806d]">
              Customer Waste Photo
            </p>
            <UploadedImage
              src={request.wasteImageUrl}
              alt="Customer waste photo"
              className="h-52 w-full rounded-xl border border-[#dce8df] object-cover"
            />
          </div>
        )}

        {request.collectionProofImageUrl && (
          <div className="mt-4 border-t border-[#e5ede6] pt-4">
            <p className="mb-2 text-xs font-medium text-[#66806d]">
              Collection Proof
            </p>
            <UploadedImage
              src={request.collectionProofImageUrl}
              alt="Collection proof"
              className="h-52 w-full rounded-xl border border-[#dce8df] object-cover"
            />
          </div>
        )}

        <div className="mt-4 flex flex-wrap justify-between gap-4 border-t border-[#e5ede6] pt-4 text-sm">
          <span className="text-[#53665a]">
            Estimated Fee:{" "}
            <strong className="text-[#14251C]">
              {formatCurrency(request.estimatedFee)}
            </strong>
          </span>
          {typeof request.finalFee === "number" && (
            <span className="text-[#53665a]">
              Authoritative Final Fee:{" "}
              <strong className="text-[#064B32]">
                {formatCurrency(request.finalFee)}
              </strong>
            </span>
          )}
        </div>
      </section>

      {request.status === "APPROVED" && (
        <section className="rounded-3xl border border-[#cfe0d2] bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-[#14251C]">
            Step 1: Confirm Pickup Schedule
          </h2>
          <p className="mt-1 text-xs text-[#53665a]">
            Confirm the date and time slot to move this request to SCHEDULED.
          </p>

          <form
            onSubmit={handleScheduleSubmit}
            className="mt-5 grid gap-4 sm:grid-cols-2"
          >
            <div>
              <label
                htmlFor="confirmed-date"
                className="mb-1.5 block text-sm font-medium text-[#14251C]"
              >
                Confirmed Pickup Date
              </label>
              <input
                id="confirmed-date"
                type="date"
                required
                disabled={scheduling}
                value={confirmedPickupDate}
                onChange={(event) => setConfirmedPickupDate(event.target.value)}
                className="w-full rounded-xl border border-[#cfe0d2] bg-white px-4 py-2.5 text-sm text-[#14251C] outline-none focus:border-[#064B32] focus:ring-3 focus:ring-[#064B32]/10"
              />
            </div>

            <div>
              <label
                htmlFor="confirmed-slot"
                className="mb-1.5 block text-sm font-medium text-[#14251C]"
              >
                Confirmed Time Slot
              </label>
              <select
                id="confirmed-slot"
                required
                disabled={scheduling}
                value={confirmedTimeSlot}
                onChange={(event) => setConfirmedTimeSlot(event.target.value)}
                className="w-full rounded-xl border border-[#cfe0d2] bg-white px-4 py-2.5 text-sm text-[#14251C] outline-none focus:border-[#064B32] focus:ring-3 focus:ring-[#064B32]/10"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={scheduling}
                className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b6241] disabled:opacity-65"
              >
                {scheduling && <Loader2 size={15} className="animate-spin" />}
                {scheduling ? "Saving Schedule..." : "Confirm Pickup Schedule"}
              </button>
            </div>
          </form>
        </section>
      )}

      {request.status === "SCHEDULED" && (
        <section className="rounded-3xl border border-[#cfe0d2] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Scale size={19} className="text-[#064B32]" />
            <h2 className="text-base font-bold text-[#14251C]">
              Step 2: Record Waste Collection & Calculate Final Fee
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#53665a]">
            Enter the actual collected weight (kg) for every category. The backend calculates the final fee from the saved unit price snapshots and moves the request to AWAITING_PAYMENT.
          </p>

          <form onSubmit={handleCollectionSubmit} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              {(request.items || []).map((item) => (
                <div
                  key={String(item.category)}
                  className="rounded-2xl border border-[#e5ede6] bg-[#F7FAF7] p-4"
                >
                  <label
                    htmlFor={`weight-${String(item.category)}`}
                    className="block text-sm font-semibold text-[#14251C]"
                  >
                    {item.categoryName} (kg)
                  </label>
                  <p className="mt-0.5 text-xs text-[#66806d]">
                    Estimated: {item.estimatedWeightKg} kg · Saved rate:{" "}
                    {formatCurrency(item.unitPrice)}/kg
                  </p>
                  <input
                    id={`weight-${String(item.category)}`}
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    disabled={collecting}
                    value={actualWeights[String(item.category)] ?? ""}
                    onChange={(event) =>
                      setActualWeights((prev) => ({
                        ...prev,
                        [String(item.category)]: event.target.value,
                      }))
                    }
                    className="mt-2.5 w-full rounded-xl border border-[#cfe0d2] bg-white px-3.5 py-2 text-sm text-[#14251C] outline-none focus:border-[#064B32] focus:ring-3 focus:ring-[#064B32]/10"
                  />
                </div>
              ))}
            </div>

            <div>
              <label
                htmlFor="collection-date"
                className="mb-1.5 block text-sm font-medium text-[#14251C]"
              >
                Collection Date
              </label>
              <input
                id="collection-date"
                type="date"
                required
                disabled={collecting}
                value={collectionDate}
                onChange={(event) => setCollectionDate(event.target.value)}
                className="w-full max-w-xs rounded-xl border border-[#cfe0d2] bg-white px-4 py-2.5 text-sm text-[#14251C] outline-none focus:border-[#064B32] focus:ring-3 focus:ring-[#064B32]/10"
              />
            </div>

            <div>
              <label
                htmlFor="collection-notes"
                className="mb-1.5 block text-sm font-medium text-[#14251C]"
              >
                Collection Notes (optional)
              </label>
              <textarea
                id="collection-notes"
                rows={3}
                disabled={collecting}
                value={collectionNotes}
                onChange={(event) => setCollectionNotes(event.target.value)}
                placeholder="Any notes about the collected waste..."
                className="w-full rounded-xl border border-[#cfe0d2] bg-white px-4 py-2.5 text-sm text-[#14251C] outline-none focus:border-[#064B32] focus:ring-3 focus:ring-[#064B32]/10"
              />
            </div>

            <ImageUploadField
              id="collection-proof-image"
              label="Collection proof image (optional)"
              description="Attach a photo of the collected waste as proof. JPEG, PNG, or WebP up to 5 MB."
              folder="collection-proofs"
              value={collectionProofImageUrl}
              onChange={(url) => {
                setCollectionProofImageUrl(url);
                setActionError("");
              }}
              disabled={collecting}
              onUploadingChange={setImageUploading}
            />

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={collecting || imageUploading}
                className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b6241] disabled:cursor-not-allowed disabled:opacity-65"
              >
                {(collecting || imageUploading) && <Loader2 size={15} className="animate-spin" />}
                {imageUploading
                  ? "Uploading proof image..."
                  : collecting
                    ? "Recording Collection..."
                    : "Submit Collection & Final Fee"}
              </button>
            </div>
          </form>
        </section>
      )}

      {request.status === "PAID" && (
        <section className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-[#b7deb1] bg-[#e3f5e0] p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-[#064B32]">
              Payment Verified — Ready for Recycling
            </h2>
            <p className="mt-1 text-sm text-[#354c3e]">
              Record recyclable and non-recyclable weights for each category to complete this request.
            </p>
          </div>
          <Link
            href="/operator/recycling"
            className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b6241]"
          >
            <Recycle size={16} />
            Open Recycling
            <ArrowRight size={15} />
          </Link>
        </section>
      )}
    </div>
  );
}
