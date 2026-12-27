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

const EMPTY_CREATE = { name: "", email: "", phone: "", password: "" };

export default function AdminOperatorsView() {
  const router = useRouter();
  const { toast } = useToast();
  const [operators, setOperators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState(EMPTY_CREATE);
  const [creating, setCreating] = useState(false);

  const [editingOp, setEditingOp] = useState(null);
  const [editForm, setEditForm] = useState({ name: "", phone: "", isActive: true });
  const [savingEdit, setSavingEdit] = useState(false);

  const [detailsData, setDetailsData] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function loadOperators() {
      setLoading(true);
      setError("");
      try {
        const res = await fetchWithAuth("/api/admin/operators");
        if (!active) return;
        setOperators(Array.isArray(res?.data) ? res.data : []);
      } catch (err) {
        if (!active) return;
        if (err?.status === 401) {
          router.replace("/login");
          return;
        }
        setError(err?.message || "Could not load operators.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOperators();
    return () => {
      active = false;
    };
  }, [retryCount, router]);

  const handleCreate = async (event) => {
    event.preventDefault();
    setActionError("");
    setActionSuccess("");
    setCreating(true);

    try {
      const response = await fetch("/api/admin/operators", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(createForm),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        const message = payload?.message || "Could not create operator.";
        setActionError(message);
        toast.error(message);
        return;
      }
      setCreateOpen(false);
      setCreateForm(EMPTY_CREATE);
      const successMessage = "Operator account created successfully.";
      setActionSuccess(successMessage);
      toast.success(successMessage, { title: "Operator created" });
      setRetryCount((c) => c + 1);
    } catch (err) {
      const message = err?.message || "Could not create operator.";
      setActionError(message);
      toast.error(message);
    } finally {
      setCreating(false);
    }
  };

  const openEdit = (op) => {
    setEditingOp(op);
    setEditForm({
      name: op.name || "",
      phone: op.phone || "",
      isActive: op.isActive !== false,
    });
    setActionError("");
  };

  const handleEditSubmit = async (event) => {
    event.preventDefault();
    setActionError("");
    setActionSuccess("");
    setSavingEdit(true);

    try {
      await fetchWithAuth(`/api/admin/operators/${editingOp._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: editForm.name.trim(),
          phone: editForm.phone.trim(),
          isActive: Boolean(editForm.isActive),
        }),
      });
      setEditingOp(null);
      const successMessage = "Operator updated successfully.";
      setActionSuccess(successMessage);
      toast.success(successMessage, { title: "Operator updated" });
      setRetryCount((c) => c + 1);
    } catch (err) {
      const message = err?.message || "Could not update operator.";
      setActionError(message);
      toast.error(message);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleActive = async (op) => {
    setActionError("");
    setActionSuccess("");
    try {
      await fetchWithAuth(`/api/admin/operators/${op._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: op.isActive === false }),
      });
      const successMessage = `Operator "${op.name}" ${op.isActive === false ? "activated" : "deactivated"}.`;
      setActionSuccess(successMessage);
      toast.success(successMessage, {
        title: op.isActive === false ? "Operator activated" : "Operator deactivated",
      });
      setRetryCount((c) => c + 1);
    } catch (err) {
      const message = err?.message || "Could not update operator status.";
      setActionError(message);
      toast.error(message);
    }
  };

  const handleDelete = async (op) => {
    setActionError("");
    setActionSuccess("");
    try {
      await fetchWithAuth(`/api/admin/operators/${op._id}`, {
        method: "DELETE",
      });
      const successMessage = `Operator "${op.name}" permanently deleted.`;
      setActionSuccess(successMessage);
      toast.success(successMessage, { title: "Operator deleted" });
      setRetryCount((c) => c + 1);
    } catch (err) {
      const message = err?.message || "Could not delete operator.";
      setActionError(message);
      toast.error(message);
    }
  };

  const openDetails = async (op) => {
    setLoadingDetails(true);
    setDetailsData({ operator: op, stats: null, assignedRequests: [] });
    try {
      const res = await fetchWithAuth(`/api/admin/operators/${op._id}`);
      if (res?.data) {
        setDetailsData(res.data);
      }
    } catch (err) {
      const message = err?.message || "Could not load operator details.";
      setActionError(message);
      toast.error(message);
      setDetailsData(null);
    } finally {
      setLoadingDetails(false);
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
            Manage Operators
          </h1>
          <p className="mt-1.5 text-sm text-[#53665a]">
            Create operator accounts, inspect assigned pickups, and manage account status.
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
            onClick={() => {
              setActionError("");
              setCreateOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#0b6241]"
          >
            <PlusCircle size={16} />
            Create Operator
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
          {Array.from({ length: 3 }).map((_, idx) => (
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
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-[#e5ede6] bg-[#f4f9f3] text-xs font-bold tracking-wider text-[#42584a] uppercase">
                <tr>
                  <th className="px-5 py-3.5">Operator</th>
                  <th className="px-5 py-3.5">Phone</th>
                  <th className="px-5 py-3.5">Assigned</th>
                  <th className="px-5 py-3.5">Completed</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf3ee]">
                {operators.map((op) => (
                  <tr key={op._id} className="hover:bg-[#f9fcf9]">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#14251C]">{op.name}</p>
                      <p className="text-xs text-[#66806d]">{op.email}</p>
                    </td>
                    <td className="px-5 py-4 text-[#42584a]">{op.phone || "—"}</td>
                    <td className="px-5 py-4 text-[#14251C]">{op.stats?.assignedCount || 0}</td>
                    <td className="px-5 py-4 text-[#064B32]">{op.stats?.completedCount || 0}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          op.isActive !== false
                            ? "bg-[#e3f5e0] text-[#064B32] border-[#b7deb1]"
                            : "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        {op.isActive !== false ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openDetails(op)}
                          className="rounded-lg border border-[#cfe0d2] p-1.5 text-[#064B32] hover:bg-[#edf5ec]"
                          title="View details"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(op)}
                          className="rounded-lg border border-[#cfe0d2] p-1.5 text-[#064B32] hover:bg-[#edf5ec]"
                          title="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleActive(op)}
                          className="rounded-lg border border-[#cfe0d2] p-1.5 text-[#354c3e] hover:bg-[#edf5ec]"
                          title={op.isActive !== false ? "Deactivate" : "Activate"}
                        >
                          <Power size={15} />
                        </button>
                        {(!op.stats?.assignedCount || op.stats.assignedCount === 0) && (
                          <button
                            type="button"
                            onClick={() => handleDelete(op)}
                            className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                            title="Delete unused operator"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {operators.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-sm text-[#53665a]">
                      No operator accounts created yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button type="button" onClick={() => setCreateOpen(false)} className="fixed inset-0 bg-black/40" aria-label="Close modal" />
          <div className="relative z-10 w-full max-w-md rounded-3xl border border-[#dce8df] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e5ede6] pb-3">
              <h2 className="text-lg font-bold text-[#14251C]">Create Operator Account</h2>
              <button type="button" onClick={() => setCreateOpen(false)} className="rounded-lg p-1 text-[#53665a]">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#14251C]">Full Name</label>
                <input
                  type="text"
                  required
                  value={createForm.name}
                  onChange={(e) => setCreateForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full rounded-xl border border-[#cfe0d2] px-3.5 py-2.5 text-sm outline-none focus:border-[#064B32]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#14251C]">Email</label>
                <input
                  type="email"
                  required
                  value={createForm.email}
                  onChange={(e) => setCreateForm((f) => ({ ...f, email: e.target.value }))}
                  className="w-full rounded-xl border border-[#cfe0d2] px-3.5 py-2.5 text-sm outline-none focus:border-[#064B32]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#14251C]">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={createForm.phone}
                  onChange={(e) => setCreateForm((f) => ({ ...f, phone: e.target.value }))}
                  className="w-full rounded-xl border border-[#cfe0d2] px-3.5 py-2.5 text-sm outline-none focus:border-[#064B32]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#14251C]">Temporary Password (min 8 chars)</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={createForm.password}
                  onChange={(e) => setCreateForm((f) => ({ ...f, password: e.target.value }))}
                  className="w-full rounded-xl border border-[#cfe0d2] px-3.5 py-2.5 text-sm outline-none focus:border-[#064B32]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setCreateOpen(false)} className="rounded-full border border-[#cfe0d2] px-4 py-2 text-sm font-semibold text-[#42584a]">
                  Cancel
                </button>
                <button type="submit" disabled={creating} className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-5 py-2 text-sm font-semibold text-white">
                  {creating && <Loader2 size={14} className="animate-spin" />}
                  Create Operator
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingOp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button type="button" onClick={() => setEditingOp(null)} className="fixed inset-0 bg-black/40" aria-label="Close modal" />
          <div className="relative z-10 w-full max-w-md rounded-3xl border border-[#dce8df] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e5ede6] pb-3">
              <h2 className="text-lg font-bold text-[#14251C]">Edit Operator</h2>
              <button type="button" onClick={() => setEditingOp(null)} className="rounded-lg p-1 text-[#53665a]">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#14251C]">Full Name</label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full rounded-xl border border-[#cfe0d2] px-3.5 py-2.5 text-sm outline-none focus:border-[#064B32]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#14251C]">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={editForm.phone}
                  onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                  className="w-full rounded-xl border border-[#cfe0d2] px-3.5 py-2.5 text-sm outline-none focus:border-[#064B32]"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm font-medium text-[#14251C]">
                <input
                  type="checkbox"
                  checked={editForm.isActive}
                  onChange={(e) => setEditForm((f) => ({ ...f, isActive: e.target.checked }))}
                />
                Active Account
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditingOp(null)} className="rounded-full border border-[#cfe0d2] px-4 py-2 text-sm font-semibold text-[#42584a]">
                  Cancel
                </button>
                <button type="submit" disabled={savingEdit} className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-5 py-2 text-sm font-semibold text-white">
                  {savingEdit && <Loader2 size={14} className="animate-spin" />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {detailsData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button type="button" onClick={() => setDetailsData(null)} className="fixed inset-0 bg-black/40" aria-label="Close details" />
          <div className="relative z-10 max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#dce8df] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e5ede6] pb-3">
              <div>
                <h2 className="text-lg font-bold text-[#14251C]">{detailsData.operator?.name}</h2>
                <p className="text-xs text-[#53665a]">{detailsData.operator?.email} · {detailsData.operator?.phone || "No phone"}</p>
              </div>
              <button type="button" onClick={() => setDetailsData(null)} className="rounded-lg p-1 text-[#53665a]">
                <X size={18} />
              </button>
            </div>
            {loadingDetails ? (
              <p className="py-8 text-center text-sm text-[#53665a]">Loading operator statistics...</p>
            ) : (
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-2xl bg-[#F7FAF7] p-3">
                    <p className="text-xs text-[#53665a]">Assigned</p>
                    <p className="text-lg font-bold text-[#14251C]">{detailsData.stats?.assignedCount || 0}</p>
                  </div>
                  <div className="rounded-2xl bg-[#F7FAF7] p-3">
                    <p className="text-xs text-[#53665a]">Completed</p>
                    <p className="text-lg font-bold text-[#064B32]">{detailsData.stats?.completedCount || 0}</p>
                  </div>
                  <div className="rounded-2xl bg-[#F7FAF7] p-3">
                    <p className="text-xs text-[#53665a]">Collected</p>
                    <p className="text-lg font-bold text-[#064B32]">{detailsData.stats?.totalCollectedWeightKg || 0} kg</p>
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#14251C]">Assigned Collection Requests</h3>
                  {detailsData.assignedRequests?.length ? (
                    <ul className="mt-2 divide-y divide-[#edf3ee] rounded-2xl border border-[#e5ede6]">
                      {detailsData.assignedRequests.map((r) => (
                        <li key={r._id} className="flex items-center justify-between px-4 py-2.5 text-xs">
                          <span className="font-semibold text-[#064B32]">{r.requestNumber}</span>
                          <span className="text-[#42584a]">{r.status}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-xs text-[#53665a]">No assigned requests yet.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
