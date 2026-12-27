"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MapPin,
  RefreshCw,
  Trash2,
  UserCheck,
  XCircle,
} from "lucide-react";
import { fetchWithAuth } from "@/lib/api-client";
import UploadedImage from "@/components/upload/UploadedImage";
import { useToast } from "@/components/ui/toast";

function formatDate(value, includeTime = false) {
  if (!value) return "—";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "—";
  return new Intl.DateTimeFormat(
    "en-US",
    includeTime
      ? { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }
      : { month: "short", day: "numeric", year: "numeric" },
  ).format(date);
}

function formatCurrency(amount) {
  const safe = typeof amount === "number" && Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(safe);
}

export default function AdminRequestDetailsView({ requestId }) {
  const router = useRouter();
  const { toast } = useToast();
  const [request, setRequest] = useState(null);
  const [operators, setOperators] = useState([]);
  const [recyclingRecords, setRecyclingRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [selectedOperatorId, setSelectedOperatorId] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const [reqData, opsRes, recRes] = await Promise.all([
          fetchWithAuth(`/api/pickup-requests/${requestId}`),
          fetchWithAuth("/api/admin/operators"),
          fetchWithAuth(`/api/recycling/pickup/${requestId}`).catch(() => ({ data: [] })),
        ]);
        if (!active) return;

        setRequest(reqData);
        const activeOps = (Array.isArray(opsRes?.data) ? opsRes.data : []).filter(
          (op) => op.isActive !== false,
        );
        setOperators(activeOps);
        setSelectedOperatorId(
          reqData?.assignedOperatorId || activeOps[0]?._id || "",
        );
        setRecyclingRecords(Array.isArray(recRes?.data) ? recRes.data : []);
      } catch (err) {
        if (!active) return;
        if (err?.status === 401) {
          router.replace("/login");
          return;
        }
        setError(err?.message || "Could not load pickup request.");
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [requestId, retryCount, router]);

  const handleApprove = async (event) => {
    event.preventDefault();
    setActionError("");
    setActionSuccess("");
    if (!selectedOperatorId) {
      const message = "Select an active operator first.";
      setActionError(message);
      toast.error(message);
      return;
    }
    setSubmitting(true);
    try {
      const updated = await fetchWithAuth(
        `/api/pickup-requests/${requestId}/approve`,
        {
          method: "PATCH",
          body: JSON.stringify({ operatorId: selectedOperatorId }),
        },
      );
      setRequest((prev) => ({ ...prev, ...updated }));
      const successMessage =
        "Request approved and operator assigned. Customer and Operator notified.";
      setActionSuccess(successMessage);
      toast.success(successMessage, { title: "Request approved" });
      setRetryCount((c) => c + 1);
    } catch (err) {
      const message = err?.message || "Could not approve request.";
      setActionError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReassign = async (event) => {
    event.preventDefault();
    setActionError("");
    setActionSuccess("");
    if (!selectedOperatorId) {
      const message = "Select an active operator.";
      setActionError(message);
      toast.error(message);
      return;
    }
    setSubmitting(true);
    try {
      const updated = await fetchWithAuth(
        `/api/pickup-requests/${requestId}/assign-operator`,
        {
          method: "PATCH",
          body: JSON.stringify({ operatorId: selectedOperatorId }),
        },
      );
      setRequest((prev) => ({ ...prev, ...updated }));
      const successMessage =
        "Operator reassigned successfully. The customer and newly assigned operator were notified.";
      setActionSuccess(successMessage);
      toast.success(successMessage, { title: "Operator reassigned" });
      setRetryCount((c) => c + 1);
    } catch (err) {
      const message = err?.message || "Could not reassign operator.";
      setActionError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async (event) => {
    event.preventDefault();
    setActionError("");
    setActionSuccess("");
    if (!rejectionReason.trim()) {
      const message = "Enter a rejection reason.";
      setActionError(message);
      toast.error(message);
      return;
    }
    setSubmitting(true);
    try {
      const updated = await fetchWithAuth(
        `/api/pickup-requests/${requestId}/reject`,
        {
          method: "PATCH",
          body: JSON.stringify({ reason: rejectionReason.trim() }),
        },
      );
      setRequest((prev) => ({ ...prev, ...updated }));
      const successMessage = "Request rejected and customer notified.";
      setActionSuccess(successMessage);
      toast.success(successMessage, { title: "Request rejected" });
      setRetryCount((c) => c + 1);
    } catch (err) {
      const message = err?.message || "Could not reject request.";
      setActionError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setActionError("");
    setActionSuccess("");
    setSubmitting(true);
    try {
      await fetchWithAuth(`/api/pickup-requests/${requestId}`, {
        method: "DELETE",
      });
      toast.success("The pickup request was permanently deleted.", {
        title: "Request deleted",
      });
      router.replace("/admin/requests");
    } catch (err) {
      const message = err?.message || "Could not delete request.";
      setActionError(message);
      toast.error(message);
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4" aria-busy="true">
        <div className="h-12 w-48 animate-pulse rounded-xl bg-white" />
        <div className="h-64 animate-pulse rounded-3xl border border-[#dce8df] bg-white" />
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
        <AlertCircle className="mx-auto text-red-600" size={32} />
        <p className="mt-3 text-sm font-semibold text-red-800">{error || "Request not found."}</p>
        <div className="mt-4 flex justify-center gap-3">
          <Link href="/admin/requests" className="rounded-full border border-[#cfe0d2] bg-white px-4 py-2 text-sm font-semibold text-[#064B32]">
            Back to Requests
          </Link>
          <button type="button" onClick={() => setRetryCount((c) => c + 1)} className="rounded-full bg-[#064B32] px-4 py-2 text-sm font-semibold text-white">
            <RefreshCw size={14} className="inline mr-1" /> Retry
          </button>
        </div>
      </div>
    );
  }

  const canReject = ["REQUESTED", "APPROVED", "SCHEDULED"].includes(request.status);
  const canReassign = ["APPROVED", "SCHEDULED"].includes(request.status);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/requests" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#064B32] hover:underline">
          <ArrowLeft size={16} /> Back to Requests
        </Link>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-[#cfe0d2] bg-white px-3 py-1 text-xs font-semibold text-[#064B32]">
            {request.status?.replace(/_/g, " ")}
          </span>
          <span className="rounded-full border border-[#dce8df] bg-[#f4f9f3] px-3 py-1 text-xs font-semibold text-[#42584a]">
            Payment: {request.paymentStatus}
          </span>
        </div>
      </div>

      <h1 className="text-2xl font-bold text-[#14251C] sm:text-3xl">{request.requestNumber}</h1>

      {actionSuccess && (
        <div role="status" className="flex items-center gap-2 rounded-2xl border border-[#b9d8be] bg-[#f1f7ef] px-4 py-3 text-sm text-[#064B32]">
          <CheckCircle2 size={17} className="shrink-0 text-[#278443]" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {actionError && (
        <div role="alert" className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={17} className="shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      <section className="grid gap-5 rounded-3xl border border-[#dce8df] bg-white p-6 shadow-sm sm:grid-cols-2">
        <div className="space-y-2 text-sm text-[#42584a]">
          <h2 className="text-xs font-bold tracking-wider text-[#34744a] uppercase">Customer & Location</h2>
          <p className="font-semibold text-[#14251C]">{request.customer?.name || "Customer"}</p>
          {request.customer?.email && <p>{request.customer.email}</p>}
          {request.customer?.phone && <p>{request.customer.phone}</p>}
          <p className="flex items-start gap-1.5 pt-1">
            <MapPin size={15} className="mt-0.5 shrink-0 text-[#66806d]" />
            <span>
              {request.pickupAddress}
              {request.serviceAreaSnapshot && (
                <span className="block text-xs text-[#66806d]">
                  {request.serviceAreaSnapshot.name}, {request.serviceAreaSnapshot.city}, {request.serviceAreaSnapshot.district}
                </span>
              )}
            </span>
          </p>
        </div>

        <div className="space-y-2 text-sm text-[#42584a]">
          <h2 className="text-xs font-bold tracking-wider text-[#34744a] uppercase">Schedule & Operator</h2>
          <p><strong>Preferred:</strong> {formatDate(request.preferredPickupDate)} ({request.preferredTimeSlot})</p>
          {request.confirmedPickupDate && (
            <p><strong>Confirmed:</strong> {formatDate(request.confirmedPickupDate)} ({request.confirmedTimeSlot})</p>
          )}
          <p><strong>Assigned Operator:</strong> {request.assignedOperator?.name || "Unassigned"}</p>
          {request.additionalInstructions && <p><strong>Instructions:</strong> {request.additionalInstructions}</p>}
          {request.rejectionReason && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
              <strong>Rejection Reason:</strong> {request.rejectionReason}
            </p>
          )}
        </div>
      </section>

      <section className="rounded-3xl border border-[#dce8df] bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-[#14251C]">Categories, Weights & Fees</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[500px] text-left text-sm">
            <thead className="border-b border-[#e5ede6] text-xs font-bold text-[#42584a] uppercase">
              <tr>
                <th className="py-2 pr-4">Category</th>
                <th className="py-2 pr-4">Est. Weight</th>
                <th className="py-2 pr-4">Actual Weight</th>
                <th className="py-2 text-right">Saved Rate/kg</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3ee]">
              {(request.items || []).map((item) => (
                <tr key={String(item.category)}>
                  <td className="py-2.5 pr-4 font-semibold text-[#14251C]">{item.categoryName}</td>
                  <td className="py-2.5 pr-4 text-[#42584a]">{item.estimatedWeightKg} kg</td>
                  <td className="py-2.5 pr-4 text-[#064B32]">
                    {typeof item.actualWeightKg === "number" ? `${item.actualWeightKg} kg` : "—"}
                  </td>
                  <td className="py-2.5 text-right text-[#42584a]">{formatCurrency(item.unitPrice)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-wrap justify-between gap-4 border-t border-[#e5ede6] pt-3 text-sm">
          <span>Estimated Fee: <strong>{formatCurrency(request.estimatedFee)}</strong></span>
          {typeof request.finalFee === "number" && (
            <span>Final Fee: <strong className="text-[#064B32]">{formatCurrency(request.finalFee)}</strong></span>
          )}
        </div>
      </section>

      {(request.wasteImageUrl || request.collectionProofImageUrl || request.collectionNotes) && (
        <section className="rounded-3xl border border-[#dce8df] bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-[#14251C]">Photos & Collection Proof</h2>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {request.wasteImageUrl && (
              <div>
                <p className="mb-1.5 text-xs font-medium text-[#66806d]">Customer Waste Photo</p>
                <UploadedImage
                  src={request.wasteImageUrl}
                  alt="Customer waste photo"
                  className="h-52 w-full rounded-xl border border-[#dce8df] object-cover"
                />
              </div>
            )}
            {request.collectionProofImageUrl && (
              <div>
                <p className="mb-1.5 text-xs font-medium text-[#66806d]">Collection Proof</p>
                <UploadedImage
                  src={request.collectionProofImageUrl}
                  alt="Collection proof"
                  className="h-52 w-full rounded-xl border border-[#dce8df] object-cover"
                />
              </div>
            )}
          </div>
          {request.collectionNotes && (
            <p className="mt-3 text-sm text-[#42584a]">
              <strong>Collection notes:</strong> {request.collectionNotes}
            </p>
          )}
        </section>
      )}

      {recyclingRecords.length > 0 && (
        <section className="rounded-3xl border border-[#dce8df] bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-[#14251C]">Recycling Summary</h2>
          <div className="mt-3 space-y-2 text-xs text-[#42584a]">
            {recyclingRecords.map((rec) => (
              <div key={rec._id} className="flex flex-wrap justify-between gap-2 rounded-xl bg-[#F7FAF7] px-4 py-2.5">
                <span>Recyclable: <strong>{rec.recyclableWeightKg} kg</strong> · Non-recyclable: <strong>{rec.nonRecyclableWeightKg} kg</strong></span>
                <span className="font-semibold text-[#064B32]">{rec.status}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {request.status === "REQUESTED" && (
        <section className="rounded-3xl border border-[#cfe0d2] bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#14251C]">
            <UserCheck size={18} className="text-[#064B32]" /> Approve & Assign Operator
          </h2>
          <form onSubmit={handleApprove} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="mb-1 block text-xs font-semibold text-[#14251C]">Select Active Operator</label>
              <select
                value={selectedOperatorId}
                onChange={(e) => setSelectedOperatorId(e.target.value)}
                className="w-full rounded-xl border border-[#cfe0d2] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#064B32]"
              >
                {operators.length === 0 && <option value="">No active operators available</option>}
                {operators.map((op) => (
                  <option key={op._id} value={op._id}>
                    {op.name} ({op.email})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={submitting || operators.length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#064B32] px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {submitting && <Loader2 size={14} className="animate-spin" />}
              Approve & Assign
            </button>
          </form>
        </section>
      )}

      {canReassign && (
        <section className="rounded-3xl border border-[#dce8df] bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-[#14251C]">Reassign Operator</h2>
          <form onSubmit={handleReassign} className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <select
                value={selectedOperatorId}
                onChange={(e) => setSelectedOperatorId(e.target.value)}
                className="w-full rounded-xl border border-[#cfe0d2] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#064B32]"
              >
                {operators.map((op) => (
                  <option key={op._id} value={op._id}>
                    {op.name} ({op.email})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={submitting || operators.length === 0}
              className="rounded-full border border-[#064B32] px-5 py-2.5 text-sm font-semibold text-[#064B32] hover:bg-[#edf5ec] disabled:opacity-60"
            >
              Reassign Operator
            </button>
          </form>
        </section>
      )}

      {canReject && (
        <section className="rounded-3xl border border-red-200 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-bold text-red-700">
            <XCircle size={18} /> Reject Request
          </h2>
          <form onSubmit={handleReject} className="mt-3 space-y-3">
            <textarea
              rows={2}
              required
              placeholder="Enter rejection reason..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full rounded-xl border border-red-200 px-3.5 py-2.5 text-sm outline-none focus:border-red-400"
            />
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            >
              Reject Request
            </button>
          </form>
        </section>
      )}

      <section className="flex items-center justify-between rounded-3xl border border-[#dce8df] bg-white p-5">
        <div className="text-xs text-[#53665a]">
          <p><strong>Created:</strong> {formatDate(request.createdAt, true)}</p>
          {request.collectedAt && <p><strong>Collected:</strong> {formatDate(request.collectedAt, true)}</p>}
        </div>
        <button
          type="button"
          onClick={handleDelete}
          disabled={submitting}
          className="inline-flex items-center gap-1.5 rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
        >
          <Trash2 size={14} /> Delete Unused Request
        </button>
      </section>
    </div>
  );
}
