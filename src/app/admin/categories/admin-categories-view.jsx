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
import ImageUploadField from "@/components/upload/ImageUploadField";

const EMPTY_FORM = {
  name: "",
  description: "",
  image: "",
  pricePerKg: "",
  isActive: true,
};

export default function AdminCategoriesView() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);

  const [detailsCategory, setDetailsCategory] = useState(null);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function loadCategories() {
      setLoading(true);
      setError("");
      try {
        const data = await fetchWithAuth("/api/v1/categories/admin/all");
        if (!active) return;
        setCategories(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!active) return;
        if (err?.status === 401) {
          router.replace("/login");
          return;
        }
        setError(err?.message || "Could not load categories.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCategories();
    return () => {
      active = false;
    };
  }, [retryCount, router]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setImageUploading(false);
    setActionError("");
    setFormOpen(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat._id);
    setForm({
      name: cat.name || "",
      description: cat.description || "",
      image: cat.image || "",
      pricePerKg: String(cat.pricePerKg ?? ""),
      isActive: cat.isActive !== false,
    });
    setImageUploading(false);
    setActionError("");
    setFormOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setActionError("");
    setActionSuccess("");

    const trimmedName = form.name.trim();
    const trimmedImage = form.image.trim();
    const price = Number(form.pricePerKg);

    if (!trimmedName) {
      setActionError("Category name is required.");
      return;
    }
    if (form.pricePerKg === "" || !Number.isFinite(price) || price < 0) {
      setActionError("Price per kg must be a valid non-negative number.");
      return;
    }
    if (!editingId && !trimmedImage) {
      setActionError("Category image is required.");
      return;
    }
    if (trimmedImage && !/^https?:\/\/|^\/[^/]/i.test(trimmedImage)) {
      setActionError("Image must be an http(s) URL or relative path starting with '/'.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: trimmedName,
        description: form.description.trim(),
        pricePerKg: price,
        isActive: Boolean(form.isActive),
      };

      // Legacy categories may not have an image yet; let them save other edits
      // without clearing the missing image. Any present image is validated.
      if (trimmedImage) {
        payload.image = trimmedImage;
      }

      if (editingId) {
        await fetchWithAuth(`/api/v1/categories/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setActionSuccess("Category updated successfully.");
      } else {
        await fetchWithAuth("/api/v1/categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setActionSuccess("Category created successfully.");
      }

      setFormOpen(false);
      setRetryCount((c) => c + 1);
    } catch (err) {
      setActionError(err?.message || "Could not save category.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (cat) => {
    setActionError("");
    setActionSuccess("");
    try {
      await fetchWithAuth(`/api/v1/categories/${cat._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: cat.isActive === false }),
      });
      setActionSuccess(
        `Category "${cat.name}" ${cat.isActive === false ? "activated" : "deactivated"}.`,
      );
      setRetryCount((c) => c + 1);
    } catch (err) {
      setActionError(err?.message || "Could not update category status.");
    }
  };

  const handlePermanentDelete = async (cat) => {
    setActionError("");
    setActionSuccess("");
    try {
      await fetchWithAuth(`/api/v1/categories/${cat._id}/permanent`, {
        method: "DELETE",
      });
      setActionSuccess(`Category "${cat.name}" permanently deleted.`);
      setRetryCount((c) => c + 1);
    } catch (err) {
      setActionError(err?.message || "Could not delete category.");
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
            Manage Waste Categories
          </h1>
          <p className="mt-1.5 text-sm text-[#53665a]">
            Inactive categories are hidden from new customer requests while preserving historical snapshots.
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
            Add Category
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
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Price / kg</th>
                  <th className="px-5 py-3.5">Requests</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf3ee]">
                {categories.map((cat) => (
                  <tr key={cat._id} className="hover:bg-[#f9fcf9]">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#14251C]">{cat.name}</p>
                      <p className="max-w-xs truncate text-xs text-[#66806d]">
                        {cat.description || "No description"}
                      </p>
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#064B32]">
                      ${Number(cat.pricePerKg || 0).toFixed(2)}
                    </td>
                    <td className="px-5 py-4 text-[#42584a]">
                      {cat.usageCount || 0}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          cat.isActive !== false
                            ? "bg-[#e3f5e0] text-[#064B32] border-[#b7deb1]"
                            : "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        {cat.isActive !== false ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailsCategory(cat)}
                          className="rounded-lg border border-[#cfe0d2] p-1.5 text-[#064B32] hover:bg-[#edf5ec]"
                          title="View details"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(cat)}
                          className="rounded-lg border border-[#cfe0d2] p-1.5 text-[#064B32] hover:bg-[#edf5ec]"
                          title="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleActive(cat)}
                          className="rounded-lg border border-[#cfe0d2] p-1.5 text-[#354c3e] hover:bg-[#edf5ec]"
                          title={cat.isActive !== false ? "Deactivate" : "Activate"}
                        >
                          <Power size={15} />
                        </button>
                        {(!cat.usageCount || cat.usageCount === 0) && (
                          <button
                            type="button"
                            onClick={() => handlePermanentDelete(cat)}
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
                {categories.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-sm text-[#53665a]">
                      No waste categories yet.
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
                {editingId ? "Edit Category" : "Create Category"}
              </h2>
              <button type="button" onClick={() => setFormOpen(false)} className="rounded-lg p-1 text-[#53665a]">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#14251C]">Category Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full rounded-xl border border-[#cfe0d2] px-3.5 py-2.5 text-sm outline-none focus:border-[#064B32]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#14251C]">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="w-full rounded-xl border border-[#cfe0d2] px-3.5 py-2.5 text-sm outline-none focus:border-[#064B32]"
                />
              </div>
              <ImageUploadField
                id="category-image"
                label="Category image"
                description="JPEG, PNG, or WebP up to 5 MB. Required for new categories; existing categories without an image can add one later."
                folder="categories"
                value={form.image}
                onChange={(url) => {
                  setForm((f) => ({ ...f, image: url }));
                  setActionError("");
                }}
                required={!editingId}
                canRemove={false}
                disabled={saving}
                onUploadingChange={setImageUploading}
              />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#14251C]">Price per kg (USD)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={form.pricePerKg}
                    onChange={(e) => setForm((f) => ({ ...f, pricePerKg: e.target.value }))}
                    className="w-full rounded-xl border border-[#cfe0d2] px-3.5 py-2.5 text-sm outline-none focus:border-[#064B32]"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-sm font-medium text-[#14251C]">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                    />
                    Active
                  </label>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setFormOpen(false)} className="rounded-full border border-[#cfe0d2] px-4 py-2 text-sm font-semibold text-[#42584a]">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || imageUploading}
                  className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-5 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {(saving || imageUploading) && <Loader2 size={14} className="animate-spin" />}
                  {imageUploading
                    ? "Uploading image..."
                    : saving
                      ? editingId
                        ? "Saving..."
                        : "Creating..."
                      : editingId
                        ? "Save Changes"
                        : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {detailsCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button type="button" onClick={() => setDetailsCategory(null)} className="fixed inset-0 bg-black/40" aria-label="Close details" />
          <div className="relative z-10 w-full max-w-md rounded-3xl border border-[#dce8df] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e5ede6] pb-3">
              <h2 className="text-lg font-bold text-[#14251C]">{detailsCategory.name}</h2>
              <button type="button" onClick={() => setDetailsCategory(null)} className="rounded-lg p-1 text-[#53665a]">
                <X size={18} />
              </button>
            </div>
            <div className="mt-4 space-y-2.5 text-sm text-[#42584a]">
              <p><strong>Price/kg:</strong> ${Number(detailsCategory.pricePerKg || 0).toFixed(2)}</p>
              <p><strong>Status:</strong> {detailsCategory.isActive !== false ? "Active" : "Inactive"}</p>
              <p><strong>Collection Records:</strong> {detailsCategory.usageCount || 0}</p>
              <p><strong>Description:</strong> {detailsCategory.description || "—"}</p>
              <p className="break-all"><strong>Image URL:</strong> {detailsCategory.image || "—"}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
