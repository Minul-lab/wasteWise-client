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

const EMPTY_AREA = {
  name: "",
  city: "",
  district: "",
  description: "",
  isActive: true,
};

export default function AdminAreasView() {
  const router = useRouter();
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_AREA);
  const [saving, setSaving] = useState(false);

  const [detailsArea, setDetailsArea] = useState(null);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function loadAreas() {
      setLoading(true);
      setError("");
      try {
        const data = await fetchWithAuth("/api/service-areas/admin/all");
        if (!active) return;
        setAreas(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!active) return;
        if (err?.status === 401) {
          router.replace("/login");
          return;
        }
        setError(err?.message || "Could not load service areas.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAreas();
    return () => {
      active = false;
    };
  }, [retryCount, router]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_AREA);
    setActionError("");
    setFormOpen(true);
  };

  const openEdit = (area) => {
    setEditingId(area._id);
    setForm({
      name: area.name || "",
      city: area.city || "",
      district: area.district || "",
      description: area.description || "",
      isActive: area.isActive !== false,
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
        city: form.city.trim(),
        district: form.district.trim(),
        description: form.description.trim(),
        isActive: Boolean(form.isActive),
      };

      if (editingId) {
        await fetchWithAuth(`/api/service-areas/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setActionSuccess("Service area updated successfully.");
      } else {
        await fetchWithAuth("/api/service-areas", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setActionSuccess("Service area created successfully.");
      }

      setFormOpen(false);
      setRetryCount((c) => c + 1);
    } catch (err) {
      setActionError(err?.message || "Could not save service area.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (area) => {
    setActionError("");
    setActionSuccess("");
    try {
      await fetchWithAuth(`/api/service-areas/${area._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: area.isActive === false }),
      });
      setActionSuccess(
        `Area "${area.name}" ${area.isActive === false ? "activated" : "deactivated"}.`,
      );
      setRetryCount((c) => c + 1);
    } catch (err) {
      setActionError(err?.message || "Could not update service area.");
    }
  };

  const handleDelete = async (area) => {
    setActionError("");
    setActionSuccess("");
    try {
      await fetchWithAuth(`/api/service-areas/${area._id}/permanent`, {
        method: "DELETE",
      });
      setActionSuccess(`Area "${area.name}" permanently deleted.`);
      setRetryCount((c) => c + 1);
    } catch (err) {
      setActionError(err?.message || "Could not delete service area.");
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
            Manage Collection Areas
          </h1>
          <p className="mt-1.5 text-sm text-[#53665a]">
            Customers can only select active service areas for new pickup requests.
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
            Add Area
          </button>
        </div>
      </div>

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

      {loading && (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-20 animate-pulse rounded-2xl border border-[#dce8df] bg-white" />
          ))}
        </div>
      )}

      {!loading && error && (
        <div role="alert" className="rounded-3xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-sm font-semibold text-red-800">{error}</p>
        </div>
      )}

      {!loading && !error && (
        <div className="overflow-hidden rounded-3xl border border-[#dce8df] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-[#e5ede6] bg-[#f4f9f3] text-xs font-bold tracking-wider text-[#42584a] uppercase">
                <tr>
                  <th className="px-5 py-3.5">Area Name</th>
                  <th className="px-5 py-3.5">City / District</th>
                  <th className="px-5 py-3.5">Requests</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf3ee]">
                {areas.map((area) => (
                  <tr key={area._id} className="hover:bg-[#f9fcf9]">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#14251C]">{area.name}</p>
                      <p className="max-w-xs truncate text-xs text-[#66806d]">
                        {area.description || "No description"}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-[#42584a]">
                      {area.city}, {area.district}
                    </td>
                    <td className="px-5 py-4 text-[#42584a]">
                      {area.usageCount || 0}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          area.isActive !== false
                            ? "bg-[#e3f5e0] text-[#064B32] border-[#b7deb1]"
                            : "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        {area.isActive !== false ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailsArea(area)}
                          className="rounded-lg border border-[#cfe0d2] p-1.5 text-[#064B32] hover:bg-[#edf5ec]"
                          title="View details"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(area)}
                          className="rounded-lg border border-[#cfe0d2] p-1.5 text-[#064B32] hover:bg-[#edf5ec]"
                          title="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleActive(area)}
                          className="rounded-lg border border-[#cfe0d2] p-1.5 text-[#354c3e] hover:bg-[#edf5ec]"
                          title={area.isActive !== false ? "Deactivate" : "Activate"}
                        >
                          <Power size={15} />
                        </button>
                        {(!area.usageCount || area.usageCount === 0) && (
                          <button
                            type="button"
                            onClick={() => handleDelete(area)}
                            className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                            title="Delete permanently"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {areas.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-sm text-[#53665a]">
                      No service areas configured yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button type="button" onClick={() => setFormOpen(false)} className="fixed inset-0 bg-black/40" aria-label="Close modal" />
          <div className="relative z-10 w-full max-w-lg rounded-3xl border border-[#dce8df] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e5ede6] pb-3">
              <h2 className="text-lg font-bold text-[#14251C]">
                {editingId ? "Edit Service Area" : "Create Service Area"}
              </h2>
              <button type="button" onClick={() => setFormOpen(false)} className="rounded-lg p-1 text-[#53665a]">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#14251C]">Area Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full rounded-xl border border-[#cfe0d2] px-3.5 py-2.5 text-sm outline-none focus:border-[#064B32]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#14251C]">City</label>
                  <input
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                    className="w-full rounded-xl border border-[#cfe0d2] px-3.5 py-2.5 text-sm outline-none focus:border-[#064B32]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#14251C]">District</label>
                  <input
                    type="text"
                    required
                    value={form.district}
                    onChange={(e) => setForm((f) => ({ ...f, district: e.target.value }))}
                    className="w-full rounded-xl border border-[#cfe0d2] px-3.5 py-2.5 text-sm outline-none focus:border-[#064B32]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#14251C]">Short Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="w-full rounded-xl border border-[#cfe0d2] px-3.5 py-2.5 text-sm outline-none focus:border-[#064B32]"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm font-medium text-[#14251C]">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                />
                Active
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setFormOpen(false)} className="rounded-full border border-[#cfe0d2] px-4 py-2 text-sm font-semibold text-[#42584a]">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-5 py-2 text-sm font-semibold text-white">
                  {saving && <Loader2 size={14} className="animate-spin" />}
                  {editingId ? "Save Changes" : "Create Area"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {detailsArea && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button type="button" onClick={() => setDetailsArea(null)} className="fixed inset-0 bg-black/40" aria-label="Close details" />
          <div className="relative z-10 w-full max-w-md rounded-3xl border border-[#dce8df] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e5ede6] pb-3">
              <h2 className="text-lg font-bold text-[#14251C]">{detailsArea.name}</h2>
              <button type="button" onClick={() => setDetailsArea(null)} className="rounded-lg p-1 text-[#53665a]">
                <X size={18} />
              </button>
            </div>
            <div className="mt-4 space-y-2.5 text-sm text-[#42584a]">
              <p><strong>City:</strong> {detailsArea.city}</p>
              <p><strong>District:</strong> {detailsArea.district}</p>
              <p><strong>Status:</strong> {detailsArea.isActive !== false ? "Active" : "Inactive"}</p>
              <p><strong>Collection Requests:</strong> {detailsArea.usageCount || 0}</p>
              <p><strong>Description:</strong> {detailsArea.description || "—"}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
