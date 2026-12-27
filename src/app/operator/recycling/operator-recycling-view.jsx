"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Recycle,
  RefreshCw,
} from "lucide-react";
import { fetchWithAuth } from "@/lib/api-client";
import { useToast } from "@/components/ui/toast";

const PAGE_SIZE = 5;

function CategoryRecyclingCard({
  pickup,
  item,
  existingRecord,
  centers = [],
  onSaved,
}) {
  const { toast } = useToast();
  const actual = Number(item.actualWeightKg ?? 0);
  const [recyclable, setRecyclable] = useState(
    existingRecord ? String(existingRecord.recyclableWeightKg) : String(actual),
  );
  const [nonRecyclable, setNonRecyclable] = useState(
    existingRecord ? String(existingRecord.nonRecyclableWeightKg) : "0",
  );
  const [recyclingCenterId, setRecyclingCenterId] = useState(
    existingRecord?.recyclingCenterId
      ? String(existingRecord.recyclingCenterId)
      : "",
  );
  const [notes, setNotes] = useState(existingRecord?.notes || "");
  const existingCenterName =
    existingRecord?.recyclingCenter ||
    centers.find(
      (center) =>
        String(center._id) === String(existingRecord?.recyclingCenterId),
    )?.name ||
    "";
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleCreate = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const recVal = Number(recyclable);
    const nonRecVal = Number(nonRecyclable);

    if (
      recyclable === "" ||
      nonRecyclable === "" ||
      !Number.isFinite(recVal) ||
      !Number.isFinite(nonRecVal) ||
      recVal < 0 ||
      nonRecVal < 0
    ) {
      const message =
        "Enter valid non-negative recyclable and non-recyclable weights.";
      setError(message);
      toast.error(message);
      return;
    }

    if (Math.abs(recVal + nonRecVal - actual) > 1e-6) {
      const message = `Recyclable (${recVal} kg) + Non-recyclable (${nonRecVal} kg) must equal ${actual} kg.`;
      setError(message);
      toast.error(message);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        category: item.category,
        actualWeightKg: actual,
        recyclableWeightKg: recVal,
        nonRecyclableWeightKg: nonRecVal,
        notes: notes.trim(),
      };
      if (recyclingCenterId) {
        payload.recyclingCenterId = recyclingCenterId;
      }
      const res = await fetchWithAuth(`/api/recycling/pickup/${pickup._id}`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      const successMessage = "Recycling record saved as PENDING.";
      setSuccess(successMessage);
      toast.success(successMessage, { title: "Recycling record saved" });
      onSaved(res?.data, null);
    } catch (err) {
      const message = err?.message || "Could not save recycling record.";
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkProcessed = async () => {
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const res = await fetchWithAuth(
        `/api/recycling/${existingRecord._id}/process`,
        {
          method: "PATCH",
          body: JSON.stringify({
            notes: notes.trim(),
          }),
        },
      );
      const completed = res?.data?.pickup;
      const successMessage =
        completed?.status === "COMPLETED"
          ? "Category processed. All categories done — pickup marked COMPLETED! The customer has been notified."
          : "Category marked as PROCESSED.";
      setSuccess(successMessage);
      toast.success(successMessage, {
        title:
          completed?.status === "COMPLETED"
            ? "Pickup completed"
            : "Category processed",
      });
      onSaved(res?.data?.record, completed || null);
    } catch (err) {
      const message = err?.message || "Could not process recycling record.";
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const isProcessed = existingRecord?.status === "PROCESSED";

  return (
    <div className="rounded-2xl border border-[#e5ede6] bg-[#F7FAF7] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-[#14251C]">
            {item.categoryName}
          </h3>
          <p className="text-xs text-[#53665a]">
            Actual collected weight: <strong>{actual} kg</strong>
          </p>
        </div>
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
            isProcessed
              ? "bg-[#e3f5e0] text-[#064B32] border-[#b7deb1]"
              : existingRecord
                ? "bg-amber-50 text-amber-800 border-amber-200"
                : "bg-slate-100 text-slate-700 border-slate-200"
          }`}
        >
          {existingRecord ? existingRecord.status : "NOT RECORDED"}
        </span>
      </div>

      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="mt-3 rounded-xl bg-[#e3f5e0] px-3 py-2 text-xs text-[#064B32]">
          {success}
        </p>
      )}

      {!existingRecord ? (
        <form onSubmit={handleCreate} className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#354c3e]">
              Recyclable Weight (kg)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              disabled={submitting}
              value={recyclable}
              onChange={(event) => setRecyclable(event.target.value)}
              className="w-full rounded-xl border border-[#cfe0d2] bg-white px-3 py-2 text-xs text-[#14251C] outline-none focus:border-[#064B32]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#354c3e]">
              Non-recyclable Weight (kg)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              disabled={submitting}
              value={nonRecyclable}
              onChange={(event) => setNonRecyclable(event.target.value)}
              className="w-full rounded-xl border border-[#cfe0d2] bg-white px-3 py-2 text-xs text-[#14251C] outline-none focus:border-[#064B32]"
            />
          </div>
          <div>
            <label
              htmlFor={`recycling-center-${pickup._id}-${item.category}`}
              className="mb-1 block text-xs font-medium text-[#354c3e]"
            >
              Recycling Center (optional)
            </label>
            <select
              id={`recycling-center-${pickup._id}-${item.category}`}
              disabled={submitting}
              value={recyclingCenterId}
              onChange={(event) => setRecyclingCenterId(event.target.value)}
              className="w-full rounded-xl border border-[#cfe0d2] bg-white px-3 py-2 text-xs text-[#14251C] outline-none focus:border-[#064B32] disabled:opacity-60"
            >
              <option value="">No recycling center selected</option>
              {centers.map((center) => (
                <option key={center._id} value={center._id}>
                  {center.name} — {center.city}
                </option>
              ))}
            </select>
            {centers.length === 0 && (
              <p className="mt-1 text-[11px] text-[#66806d]">
                No active recycling centers are available yet.
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#354c3e]">
              Processing Notes (optional)
            </label>
            <input
              type="text"
              disabled={submitting}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Sorting notes"
              className="w-full rounded-xl border border-[#cfe0d2] bg-white px-3 py-2 text-xs text-[#14251C] outline-none focus:border-[#064B32]"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#064B32] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0b6241] disabled:opacity-65"
            >
              {submitting && <Loader2 size={13} className="animate-spin" />}
              Save Recycling Split
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-3 space-y-3 text-xs text-[#42584a]">
          <div className="flex flex-wrap gap-4">
            <span>
              Recyclable: <strong>{existingRecord.recyclableWeightKg} kg</strong>
            </span>
            <span>
              Non-recyclable:{" "}
              <strong>{existingRecord.nonRecyclableWeightKg} kg</strong>
            </span>
            {existingCenterName && (
              <span>
                Center: <strong>{existingCenterName}</strong>
              </span>
            )}
          </div>
          {existingRecord.notes && <p>Notes: {existingRecord.notes}</p>}

          {!isProcessed && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleMarkProcessed}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#39D900] px-4 py-2 text-xs font-bold text-[#14251C] transition hover:bg-[#52e31e] disabled:opacity-65"
              >
                {submitting ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <CheckCircle2 size={13} />
                )}
                Mark as PROCESSED
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function OperatorRecyclingView() {
  const router = useRouter();
  const [pickups, setPickups] = useState([]);
  const [centers, setCenters] = useState([]);
  const [recordsByPickup, setRecordsByPickup] = useState({});
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();
        params.set("statuses", "PAID,COMPLETED");
        params.set("sort", "desc");
        params.set("page", String(page));
        params.set("limit", String(PAGE_SIZE));

        const [assignedList, centerList] = await Promise.all([
          fetchWithAuth(
            `/api/pickup-requests/assigned?${params.toString()}`,
          ),
          fetchWithAuth("/api/recycling-centers"),
        ]);
        if (!active) return;

        const activeCenters = Array.isArray(centerList)
          ? centerList
          : Array.isArray(centerList?.data)
            ? centerList.data
            : [];
        setCenters(activeCenters);

        const isLegacyArray = Array.isArray(assignedList);
        const combined = isLegacyArray
          ? assignedList
          : Array.isArray(assignedList?.items)
            ? assignedList.items
            : [];
        const nextTotalPages = isLegacyArray
          ? 1
          : Math.max(1, Number(assignedList?.totalPages) || 1);

        if (!isLegacyArray && page > nextTotalPages) {
          setPage(nextTotalPages);
          return;
        }

        setPickups(combined);
        setTotal(
          isLegacyArray
            ? combined.length
            : Number(assignedList?.total) || combined.length,
        );
        setTotalPages(nextTotalPages);

        const entries = await Promise.all(
          combined.map(async (pickup) => {
            try {
              const res = await fetchWithAuth(
                `/api/recycling/pickup/${pickup._id}`,
              );
              return [pickup._id, Array.isArray(res?.data) ? res.data : []];
            } catch {
              return [pickup._id, []];
            }
          }),
        );

        if (!active) return;
        setRecordsByPickup(Object.fromEntries(entries));
      } catch (err) {
        if (!active) return;
        if (err?.status === 401) {
          router.replace("/login");
          return;
        }
        setError(err?.message || "Could not load recycling queue.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [page, retryCount, router]);

  const handleRecordSaved = (pickupId, savedRecord, completedPickup) => {
    if (savedRecord) {
      setRecordsByPickup((prev) => {
        const list = prev[pickupId] || [];
        const idx = list.findIndex((r) => r._id === savedRecord._id);
        const nextList =
          idx >= 0
            ? list.map((r, i) => (i === idx ? savedRecord : r))
            : [...list, savedRecord];
        return { ...prev, [pickupId]: nextList };
      });
    }

    if (completedPickup?.status === "COMPLETED") {
      setPickups((prev) =>
        prev.map((p) =>
          p._id === pickupId ? { ...p, status: "COMPLETED" } : p,
        ),
      );
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[#34744a] uppercase">
            Operator Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#14251C] sm:text-3xl">
            Waste Sorting & Recycling
          </h1>
          <p className="mt-1.5 text-sm text-[#53665a]">
            Split actual collected weights into recyclable and non-recyclable amounts for paid pickups.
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

      {loading && (
        <div className="space-y-4" aria-busy="true">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div
              key={idx}
              className="h-48 animate-pulse rounded-3xl border border-[#dce8df] bg-white"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-3xl border border-red-200 bg-red-50 p-6 text-center"
        >
          <AlertCircle className="mx-auto text-red-600" size={28} />
          <h2 className="mt-3 text-base font-bold text-red-800">
            Could not load recycling queue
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

      {!loading && !error && pickups.length === 0 && (
        <div className="rounded-3xl border border-dashed border-[#c7dbc9] bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#edf5ec] text-[#064B32]">
            <Recycle size={24} />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#14251C]">
            No paid pickups ready for recycling
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#53665a]">
            Once a customer pays for a collected request, it will appear here for sorting and processing.
          </p>
        </div>
      )}

      {!loading && !error && pickups.length > 0 && (
        <div className="space-y-6">
          {pickups.map((pickup) => {
            const pickupRecords = recordsByPickup[pickup._id] || [];

            return (
              <section
                key={pickup._id}
                className="rounded-3xl border border-[#dce8df] bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5ede6] pb-4">
                  <div>
                    <h2 className="text-base font-bold text-[#064B32]">
                      {pickup.requestNumber}
                    </h2>
                    <p className="text-xs text-[#53665a]">
                      {pickup.customer?.name || "Customer"} ·{" "}
                      {pickup.pickupAddress}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
                      pickup.status === "COMPLETED"
                        ? "bg-[#e3f5e0] text-[#064B32] border-[#b7deb1]"
                        : "bg-emerald-50 text-emerald-800 border-emerald-200"
                    }`}
                  >
                    {pickup.status}
                  </span>
                </div>

                <div className="mt-4 space-y-4">
                  {(pickup.items || []).map((item) => {
                    const existingRecord = pickupRecords.find(
                      (r) =>
                        String(r.category).toLowerCase() ===
                        String(item.category).toLowerCase(),
                    );
                    return (
                      <CategoryRecyclingCard
                        key={`${pickup._id}-${String(item.category)}`}
                        pickup={pickup}
                        item={item}
                        existingRecord={existingRecord}
                        centers={centers}
                        onSaved={(record, completedPickup) =>
                          handleRecordSaved(pickup._id, record, completedPickup)
                        }
                      />
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {!loading && !error && pickups.length > 0 && (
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
      )}
    </div>
  );
}
