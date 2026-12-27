"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Loader2,
  Pencil,
  PlusCircle,
  Power,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { fetchWithAuth } from "@/lib/api-client";
import { useToast } from "@/components/ui/toast";

const EMPTY_CENTER = {
  name: "",
  address: "",
  city: "",
  district: "",
  phone: "",
  description: "",
  isActive: true,
};

export default function AdminRecyclingCentersView() {
  const router = useRouter();
  const { toast } = useToast();
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_CENTER);
  const [saving, setSaving] = useState(false);

  const [detailsCenter, setDetailsCenter] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function loadCenters() {
      setLoading(true);
      setError("");
      try {
        const data = await fetchWithAuth("/api/recycling-centers/admin/all");
        if (!active) return;
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : [];
        setCenters(list);
      } catch (err) {
        if (!active) return;
        if (err?.status === 401) {
          router.replace("/login");
          return;
        }
        setError(err?.message || "Could not load recycling centers.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCenters();
    return () => {
      active = false;
    };
  }, [retryCount, router]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_CENTER);
    setActionError("");
    setFormOpen(true);
  };

  const openEdit = (center) => {
    setEditingId(center._id);
    setForm({
      name: center.name || "",
      address: center.address || "",
      city: center.city || "",
      district: center.district || "",
      phone: center.phone || "",
      description: center.description || "",
      isActive: center.isActive !== false,
    });
    setActionError("");
    setFormOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setActionError("");
    setActionSuccess("");
    setSaving(true);

    try {
      const payload = {
        name: form.name.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        district: form.district.trim(),
        phone: form.phone.trim(),
        description: form.description.trim(),
        isActive: Boolean(form.isActive),
      };

      if (editingId) {
        await fetchWithAuth(`/api/recycling-centers/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        const message = "Recycling center updated successfully.";
        setActionSuccess(message);
        toast.success(message, { title: "Recycling center updated" });
      } else {
        await fetchWithAuth("/api/recycling-centers", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        const message = "Recycling center created successfully.";
        setActionSuccess(message);
        toast.success(message, { title: "Recycling center created" });
      }

      setFormOpen(false);
      setRetryCount((c) => c + 1);
    } catch (err) {
      const message = err?.message || "Could not save recycling center.";
      setActionError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (center) => {
    setActionError("");
    setActionSuccess("");
    try {
      await fetchWithAuth(`/api/recycling-centers/${center._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: center.isActive === false }),
      });
      const message = `Recycling center "${center.name}" ${
        center.isActive === false ? "activated" : "deactivated"
      }.`;
      setActionSuccess(message);
      toast.success(message, {
        title:
          center.isActive === false
            ? "Recycling center activated"
            : "Recycling center deactivated",
      });
      setRetryCount((c) => c + 1);
    } catch (err) {
      const message = err?.message || "Could not update recycling center.";
      setActionError(message);
      toast.error(message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setActionError("");
    setActionSuccess("");
    setDeleting(true);
    try {
      await fetchWithAuth(
        `/api/recycling-centers/${deleteTarget._id}/permanent`,
        { method: "DELETE" },
      );
      const message = `Recycling center "${deleteTarget.name}" permanently deleted.`;
      setActionSuccess(message);
      toast.success(message, { title: "Recycling center deleted" });
      setDeleteTarget(null);
      setRetryCount((c) => c + 1);
    } catch (err) {
      const message = err?.message || "Could not delete recycling center.";
      setActionError(message);
      toast.error(message);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[#34744a] uppercase">
            Admin Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#14251C] sm:text-3xl">
            Manage Recycling Centers
          </h1>
          <p className="mt-1.5 text-sm text-[#53665a]">
            Operators choose from active recycling centers when recording sorted
            recycling weights.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setRetryCount((c) => c + 1)}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full border border-[#cfe0d2] bg-white px-4 py-2 text-sm font-semibold text-[#064B32]"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#0b6241]"
          >
            <PlusCircle size={16} />
            Add Center
          </button>
        </div>
      </div>

      {actionSuccess && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-[#b9d8be] bg-[#f1f7ef] px-4 py-3 text-sm text-[#064B32]"
        >
          <CheckCircle2 size={17} className="shrink-0 text-[#278443]" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle size={17} className="shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {loading && (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-20 animate-pulse rounded-2xl border border-[#dce8df] bg-white"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-3xl border border-red-200 bg-red-50 p-6 text-center"
        >
          <p className="text-sm font-semibold text-red-800">{error}</p>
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
        <div className="overflow-hidden rounded-3xl border border-[#dce8df] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="border-b border-[#e5ede6] bg-[#f4f9f3] text-xs font-bold tracking-wider text-[#42584a] uppercase">
                <tr>
                  <th className="px-5 py-3.5">Center Name</th>
                  <th className="px-5 py-3.5">Location</th>
                  <th className="px-5 py-3.5">Contact</th>
                  <th className="px-5 py-3.5">Records</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf3ee]">
                {centers.map((center) => (
                  <tr key={center._id} className="hover:bg-[#f9fcf9]">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#14251C]">
                        {center.name}
                      </p>
                      <p className="max-w-xs truncate text-xs text-[#66806d]">
                        {center.address || "No address"}
                      </p>
                      {center.description && (
                        <p className="max-w-xs truncate text-xs text-[#66806d]">
                          {center.description}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4 text-[#42584a]">
                      {center.city}, {center.district}
                    </td>
                    <td className="px-5 py-4 text-[#42584a]">
                      {center.phone || "—"}
                    </td>
                    <td className="px-5 py-4 text-[#42584a]">
                      {center.usageCount || 0}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          center.isActive !== false
                            ? "bg-[#e3f5e0] text-[#064B32] border-[#b7deb1]"
                            : "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        {center.isActive !== false ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailsCenter(center)}
                          className="rounded-lg border border-[#cfe0d2] p-1.5 text-[#064B32] hover:bg-[#edf5ec]"
                          title="View details"
                          aria-label={`View details for ${center.name}`}
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(center)}
                          className="rounded-lg border border-[#cfe0d2] p-1.5 text-[#064B32] hover:bg-[#edf5ec]"
                          title="Edit"
                          aria-label={`Edit ${center.name}`}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleActive(center)}
                          className="rounded-lg border border-[#cfe0d2] p-1.5 text-[#354c3e] hover:bg-[#edf5ec]"
                          title={
                            center.isActive !== false ? "Deactivate" : "Activate"
                          }
                          aria-label={`${
                            center.isActive !== false ? "Deactivate" : "Activate"
                          } ${center.name}`}
                        >
                          <Power size={15} />
                        </button>
                        {(!center.usageCount || center.usageCount === 0) && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(center)}
                            className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                            title="Delete permanently"
                            aria-label={`Delete ${center.name} permanently`}
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {centers.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-10 text-center text-sm text-[#53665a]"
                    >
                      No recycling centers configured yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={
            editingId ? "Edit recycling center" : "Create recycling center"
          }
        >
          <button
            type="button"
            onClick={() => setFormOpen(false)}
            className="fixed inset-0 bg-black/40"
            aria-label="Close modal"
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#dce8df] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e5ede6] pb-3">
              <h2 className="text-lg font-bold text-[#14251C]">
                {editingId
                  ? "Edit Recycling Center"
                  : "Create Recycling Center"}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-lg p-1 text-[#53665a]"
                aria-label="Close form"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="center-name"
                  className="mb-1 block text-xs font-semibold text-[#14251C]"
                >
                  Center Name
                </label>
                <input
                  id="center-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, name: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#cfe0d2] px-3.5 py-2.5 text-sm outline-none focus:border-[#064B32]"
                />
              </div>
              <div>
                <label
                  htmlFor="center-address"
                  className="mb-1 block text-xs font-semibold text-[#14251C]"
                >
                  Address
                </label>
                <input
                  id="center-address"
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, address: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#cfe0d2] px-3.5 py-2.5 text-sm outline-none focus:border-[#064B32]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="center-city"
                    className="mb-1 block text-xs font-semibold text-[#14251C]"
                  >
                    City
                  </label>
                  <input
                    id="center-city"
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, city: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#cfe0d2] px-3.5 py-2.5 text-sm outline-none focus:border-[#064B32]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="center-district"
                    className="mb-1 block text-xs font-semibold text-[#14251C]"
                  >
                    District
                  </label>
                  <input
                    id="center-district"
                    type="text"
                    required
                    value={form.district}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, district: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#cfe0d2] px-3.5 py-2.5 text-sm outline-none focus:border-[#064B32]"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="center-phone"
                  className="mb-1 block text-xs font-semibold text-[#14251C]"
                >
                  Contact Phone (optional)
                </label>
                <input
                  id="center-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, phone: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#cfe0d2] px-3.5 py-2.5 text-sm outline-none focus:border-[#064B32]"
                />
              </div>
              <div>
                <label
                  htmlFor="center-description"
                  className="mb-1 block text-xs font-semibold text-[#14251C]"
                >
                  Short Description (optional)
                </label>
                <textarea
                  id="center-description"
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, description: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#cfe0d2] px-3.5 py-2.5 text-sm outline-none focus:border-[#064B32]"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm font-medium text-[#14251C]">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, isActive: e.target.checked }))
                  }
                />
                Active (visible in the operator recycling dropdown)
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-full border border-[#cfe0d2] px-4 py-2 text-sm font-semibold text-[#42584a]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-5 py-2 text-sm font-semibold text-white disabled:opacity-65"
                >
                  {saving && <Loader2 size={14} className="animate-spin" />}
                  {editingId ? "Save Changes" : "Create Center"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {detailsCenter && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Recycling center details"
        >
          <button
            type="button"
            onClick={() => setDetailsCenter(null)}
            className="fixed inset-0 bg-black/40"
            aria-label="Close details"
          />
          <div className="relative z-10 w-full max-w-md rounded-3xl border border-[#dce8df] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e5ede6] pb-3">
              <h2 className="text-lg font-bold text-[#14251C]">
                {detailsCenter.name}
              </h2>
              <button
                type="button"
                onClick={() => setDetailsCenter(null)}
                className="rounded-lg p-1 text-[#53665a]"
                aria-label="Close details"
              >
                <X size={18} />
              </button>
            </div>
            <div className="mt-4 space-y-2.5 text-sm text-[#42584a]">
              <p>
                <strong>Address:</strong> {detailsCenter.address || "—"}
              </p>
              <p>
                <strong>City:</strong> {detailsCenter.city}
              </p>
              <p>
                <strong>District:</strong> {detailsCenter.district}
              </p>
              <p>
                <strong>Phone:</strong> {detailsCenter.phone || "—"}
              </p>
              <p>
                <strong>Status:</strong>{" "}
                {detailsCenter.isActive !== false ? "Active" : "Inactive"}
              </p>
              <p>
                <strong>Recycling Records:</strong>{" "}
                {detailsCenter.usageCount || 0}
              </p>
              <p>
                <strong>Description:</strong>{" "}
                {detailsCenter.description || "—"}
              </p>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Delete recycling center"
        >
          <button
            type="button"
            onClick={() => setDeleteTarget(null)}
            className="fixed inset-0 bg-black/40"
            aria-label="Cancel delete"
          />
          <div className="relative z-10 w-full max-w-md rounded-3xl border border-[#dce8df] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e5ede6] pb-3">
              <h2 className="text-lg font-bold text-[#14251C]">
                Delete Recycling Center
              </h2>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg p-1 text-[#53665a]"
                aria-label="Cancel delete"
              >
                <X size={18} />
              </button>
            </div>
            <p className="mt-4 text-sm text-[#42584a]">
              Permanently delete{" "}
              <strong className="text-[#14251C]">{deleteTarget.name}</strong>?
              This action cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-full border border-[#cfe0d2] px-4 py-2 text-sm font-semibold text-[#42584a]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-65"
              >
                {deleting && <Loader2 size={14} className="animate-spin" />}
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
