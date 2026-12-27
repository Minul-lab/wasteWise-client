"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Layers3,
  Loader2,
  MapPin,
  RefreshCw,
  Scale,
  Trash2,
} from "lucide-react";
import { fetchWithAuth } from "@/lib/api-client";
import { publicApiUrl } from "@/lib/public-api";
import { requestNotificationsRefresh } from "@/lib/notification-events";
import ImageUploadField from "@/components/upload/ImageUploadField";
import UploadedImage from "@/components/upload/UploadedImage";
import { useToast } from "@/components/ui/toast";

const STEPS = [
  { id: 1, label: "Categories", icon: Layers3 },
  { id: 2, label: "Quantities", icon: Scale },
  { id: 3, label: "Pickup Info", icon: MapPin },
  { id: 4, label: "Review", icon: ClipboardCheck },
  { id: 5, label: "Confirmed", icon: CheckCircle2 },
];

const TIME_SLOTS = [
  "Morning (8:00 AM - 12:00 PM)",
  "Afternoon (12:00 PM - 4:00 PM)",
  "Evening (4:00 PM - 7:00 PM)",
];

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
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function getTodayDateInput() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function RequestPickupForm() {
  const router = useRouter();
  const submitLockRef = useRef(false);
  const { toast } = useToast();

  const [step, setStep] = useState(1);

  // Active categories from backend
  const [categories, setCategories] = useState([]);
  const [categoriesState, setCategoriesState] = useState("loading");
  const [categoryAttempt, setCategoryAttempt] = useState(0);

  // Active service areas from backend
  const [serviceAreas, setServiceAreas] = useState([]);
  const [areasState, setAreasState] = useState("loading");
  const [areaAttempt, setAreaAttempt] = useState(0);

  // Step 1 & 2 selections: { [categoryId]: { estimatedWeightKg: string, description: string } }
  const [selectedItems, setSelectedItems] = useState({});
  const [wasteImageUrl, setWasteImageUrl] = useState("");
  const [imageUploading, setImageUploading] = useState(false);

  // Step 3 pickup info
  const [serviceAreaId, setServiceAreaId] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");
  const [preferredPickupDate, setPreferredPickupDate] = useState("");
  const [preferredTimeSlot, setPreferredTimeSlot] = useState("");
  const [additionalInstructions, setAdditionalInstructions] = useState("");

  // Validation & submit state
  const [stepError, setStepError] = useState("");
  const [itemErrors, setItemErrors] = useState({});
  const [pickupErrors, setPickupErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [createdRequest, setCreatedRequest] = useState(null);

  const todayIso = useMemo(() => getTodayDateInput(), []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      setCategoriesState("loading");
      try {
        const response = await fetch(publicApiUrl("/api/v1/categories"), {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Failed to load categories.");
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error("Invalid category response.");
        setCategories(data.filter((item) => item?.isActive !== false));
        setCategoriesState("ready");
      } catch (err) {
        if (err.name !== "AbortError") setCategoriesState("error");
      }
    }

    loadCategories();
    return () => controller.abort();
  }, [categoryAttempt]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadServiceAreas() {
      setAreasState("loading");
      try {
        const response = await fetch(publicApiUrl("/api/service-areas"), {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Failed to load service areas.");
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error("Invalid service area response.");
        setServiceAreas(data.filter((area) => area?.isActive !== false));
        setAreasState("ready");
      } catch (err) {
        if (err.name !== "AbortError") setAreasState("error");
      }
    }

    loadServiceAreas();
    return () => controller.abort();
  }, [areaAttempt]);

  const categoriesById = useMemo(
    () => new Map(categories.map((cat) => [cat._id, cat])),
    [categories],
  );

  const selectedEntries = useMemo(() => {
    return Object.entries(selectedItems)
      .map(([categoryId, values]) => {
        const category = categoriesById.get(categoryId);
        if (!category) return null;
        const parsedWeight = Number(values.estimatedWeightKg);
        const weight =
          values.estimatedWeightKg !== "" &&
          Number.isFinite(parsedWeight) &&
          parsedWeight > 0
            ? parsedWeight
            : 0;
        const unitPrice =
          typeof category.pricePerKg === "number" ? category.pricePerKg : 0;

        return {
          category,
          estimatedWeightKg: values.estimatedWeightKg,
          numericWeight: weight,
          description: values.description || "",
          unitPrice,
          estimatedSubtotal: weight * unitPrice,
        };
      })
      .filter(Boolean);
  }, [selectedItems, categoriesById]);

  const estimatedTotal = useMemo(
    () =>
      selectedEntries.reduce(
        (total, entry) => total + entry.estimatedSubtotal,
        0,
      ),
    [selectedEntries],
  );

  const selectedServiceArea = useMemo(
    () => serviceAreas.find((area) => area._id === serviceAreaId) || null,
    [serviceAreas, serviceAreaId],
  );

  const toggleCategory = (categoryId) => {
    setStepError("");
    setSelectedItems((prev) => {
      if (categoryId in prev) {
        const next = { ...prev };
        delete next[categoryId];
        return next;
      }
      return {
        ...prev,
        [categoryId]: { estimatedWeightKg: "", description: "" },
      };
    });
    setItemErrors((prev) => {
      if (!prev[categoryId]) return prev;
      const next = { ...prev };
      delete next[categoryId];
      return next;
    });
  };

  const updateItemField = (categoryId, field, value) => {
    setStepError("");
    setSelectedItems((prev) => ({
      ...prev,
      [categoryId]: {
        ...(prev[categoryId] || { estimatedWeightKg: "", description: "" }),
        [field]: value,
      },
    }));
    if (field === "estimatedWeightKg") {
      setItemErrors((prev) => {
        if (!prev[categoryId]) return prev;
        const next = { ...prev };
        delete next[categoryId];
        return next;
      });
    }
  };

  const removeCategory = (categoryId) => {
    setSelectedItems((prev) => {
      const next = { ...prev };
      delete next[categoryId];
      return next;
    });
    setItemErrors((prev) => {
      if (!prev[categoryId]) return prev;
      const next = { ...prev };
      delete next[categoryId];
      return next;
    });
  };

  const validateStep1 = () => {
    if (selectedEntries.length === 0) {
      setStepError("Select at least one active waste category to continue.");
      return false;
    }
    setStepError("");
    return true;
  };

  const validateStep2 = () => {
    if (selectedEntries.length === 0) {
      setStepError("Select at least one waste category before continuing.");
      setStep(1);
      return false;
    }

    const errors = {};
    for (const entry of selectedEntries) {
      const raw = String(entry.estimatedWeightKg).trim();
      const num = Number(raw);
      if (!raw || !Number.isFinite(num) || num <= 0) {
        errors[entry.category._id] = "Enter a valid positive weight in kg.";
      }
    }

    setItemErrors(errors);
    if (Object.keys(errors).length > 0) {
      setStepError("Please enter a valid positive weight for each category.");
      return false;
    }

    setStepError("");
    return true;
  };

  const validateStep3 = () => {
    const errors = {};

    if (!serviceAreaId || !selectedServiceArea) {
      errors.serviceAreaId = "Please select an active service area.";
    }

    if (!pickupAddress.trim() || pickupAddress.trim().length < 5) {
      errors.pickupAddress = "Enter a complete pickup address.";
    }

    if (!preferredPickupDate) {
      errors.preferredPickupDate = "Select a preferred pickup date.";
    } else if (preferredPickupDate < todayIso) {
      errors.preferredPickupDate = "Pickup date cannot be in the past.";
    }

    if (!preferredTimeSlot) {
      errors.preferredTimeSlot = "Select a preferred time slot.";
    }

    setPickupErrors(errors);
    if (Object.keys(errors).length > 0) {
      setStepError("Please complete all required pickup details.");
      return false;
    }

    setStepError("");
    return true;
  };

  const handleNext = () => {
    if (step === 1 && !validateStep1()) return;
    if (step === 2 && !validateStep2()) return;
    if (step === 3 && !validateStep3()) return;
    setStep((prev) => Math.min(4, prev + 1));
  };

  const handleBack = () => {
    setStepError("");
    setSubmitError("");
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleSubmit = async () => {
    if (submitLockRef.current || submitting || createdRequest) {
      return;
    }

    if (!validateStep1() || !validateStep2() || !validateStep3()) {
      return;
    }

    submitLockRef.current = true;
    setSubmitting(true);
    setSubmitError("");

    try {
      // Never send prices, status, paymentStatus, operator, or customerId from client.
      const payload = {
        serviceArea: serviceAreaId,
        items: selectedEntries.map((entry) => ({
          category: entry.category._id,
          estimatedWeightKg: Number(entry.estimatedWeightKg),
          description: entry.description.trim(),
        })),
        pickupAddress: pickupAddress.trim(),
        preferredPickupDate,
        preferredTimeSlot,
        additionalInstructions: additionalInstructions.trim(),
        wasteImageUrl,
      };

      const created = await fetchWithAuth("/api/pickup-requests", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setCreatedRequest(created);
      setStep(5);
      // The server creates a REQUEST_CREATED notification; refreshing the bell
      // turns it into a toast with the request number and approval status.
      requestNotificationsRefresh();
    } catch (error) {
      submitLockRef.current = false;

      if (error?.status === 401) {
        router.replace("/login");
        return;
      }

      const message =
        error?.message ||
        "Could not submit your pickup request. Please try again.";
      setSubmitError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <p className="text-xs font-bold tracking-[0.16em] text-[#34744a] uppercase">
          Customer Portal
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#064B32] sm:text-4xl">
          Request Waste Pickup
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#53665a]">
          Select recyclable or general waste categories, estimate weights, choose
          your service area, and submit your pickup request.
        </p>
      </div>

      {/* 5-Step Progress Indicator */}
      <nav aria-label="Pickup request progress" className="rounded-2xl border border-[#dce8df] bg-white p-4 shadow-sm">
        <ol className="grid grid-cols-5 gap-2">
          {STEPS.map(({ id, label, icon: Icon }) => {
            const isComplete = step > id;
            const isCurrent = step === id;
            return (
              <li key={id} className="flex flex-col items-center text-center">
                <span
                  aria-current={isCurrent ? "step" : undefined}
                  className={`flex h-9 w-9 items-center justify-center rounded-full border text-xs font-bold transition sm:h-10 sm:w-10 ${
                    isComplete
                      ? "border-[#064B32] bg-[#064B32] text-white"
                      : isCurrent
                        ? "border-[#064B32] bg-[#e3f5e0] text-[#064B32] ring-4 ring-[#39D900]/15"
                        : "border-[#dce8df] bg-[#f7faf7] text-[#66806d]"
                  }`}
                >
                  {isComplete ? <Check size={16} /> : <Icon size={16} />}
                </span>
                <span
                  className={`mt-1.5 text-[11px] font-medium sm:text-xs ${
                    isCurrent || isComplete
                      ? "text-[#064B32]"
                      : "text-[#66806d]"
                  }`}
                >
                  {label}
                </span>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Main Step Card */}
      <div className="rounded-2xl border border-[#dce8df] bg-white p-5 shadow-sm sm:p-7">
        {/* Step 1: Select Waste Categories */}
        {step === 1 && (
          <section aria-labelledby="step-1-heading" className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2
                  id="step-1-heading"
                  className="text-xl font-bold text-[#064B32]"
                >
                  Step 1: Select waste categories
                </h2>
                <p className="mt-1 text-sm text-[#53665a]">
                  Choose one or more active categories for this pickup request.
                </p>
              </div>
              <span className="rounded-full bg-[#edf5ec] px-3 py-1 text-xs font-semibold text-[#064B32]">
                {selectedEntries.length} selected
              </span>
            </div>

            {categoriesState === "loading" && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-36 animate-pulse rounded-2xl border border-[#dce8df] bg-[#f4f9f3]"
                  />
                ))}
              </div>
            )}

            {categoriesState === "error" && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                <span className="flex items-center gap-2">
                  <AlertCircle size={18} />
                  Could not load active waste categories.
                </span>
                <button
                  type="button"
                  onClick={() => setCategoryAttempt((prev) => prev + 1)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                >
                  <RefreshCw size={14} /> Retry
                </button>
              </div>
            )}

            {categoriesState === "ready" && categories.length === 0 && (
              <div className="rounded-xl border border-dashed border-[#c9dacd] bg-[#f7faf7] p-8 text-center text-sm text-[#53665a]">
                No active waste categories are available for collection right now.
              </div>
            )}

            {categoriesState === "ready" && categories.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {categories.map((category) => {
                  const isSelected = category._id in selectedItems;
                  return (
                    <label
                      key={category._id}
                      className={`group relative flex cursor-pointer flex-col justify-between rounded-2xl border p-4 transition ${
                        isSelected
                          ? "border-[#064B32] bg-[#f1f9f0] ring-2 ring-[#064B32]/15"
                          : "border-[#dce8df] bg-white hover:border-[#9cbaa1]"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleCategory(category._id)}
                        className="sr-only"
                      />
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-semibold text-[#064B32]">
                            {category.name}
                          </h3>
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                              isSelected
                                ? "border-[#064B32] bg-[#064B32] text-white"
                                : "border-[#b9cfbe] bg-white"
                            }`}
                          >
                            {isSelected && <Check size={13} />}
                          </span>
                        </div>
                        <p className="mt-2 line-clamp-3 text-xs leading-5 text-[#53665a]">
                          {category.description || "Available for scheduled pickup."}
                        </p>
                      </div>
                      <p className="mt-4 text-sm font-bold text-[#278443]">
                        {formatCurrency(category.pricePerKg)} / kg
                      </p>
                    </label>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Step 2: Estimated Waste Quantity */}
        {step === 2 && (
          <section aria-labelledby="step-2-heading" className="space-y-5">
            <div>
              <h2
                id="step-2-heading"
                className="text-xl font-bold text-[#064B32]"
              >
                Step 2: Estimated waste quantity
              </h2>
              <p className="mt-1 text-sm text-[#53665a]">
                Enter estimated weights in kilograms. Final fees are based on
                actual weights recorded by the operator after collection.
              </p>
            </div>

            <div className="space-y-4">
              {selectedEntries.map((entry) => {
                const catId = entry.category._id;
                const weightError = itemErrors[catId];
                return (
                  <div
                    key={catId}
                    className="rounded-2xl border border-[#dce8df] bg-[#f9fcf9] p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-[#064B32]">
                          {entry.category.name}
                        </h3>
                        <p className="text-xs text-[#278443]">
                          {formatCurrency(entry.unitPrice)} / kg
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold text-[#14251C]">
                          Est. {formatCurrency(entry.estimatedSubtotal)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeCategory(catId)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                        >
                          <Trash2 size={13} /> Remove
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 grid gap-4 sm:grid-cols-[180px_1fr]">
                      <div>
                        <label
                          htmlFor={`weight-${catId}`}
                          className="mb-1.5 block text-xs font-semibold text-[#14251C]"
                        >
                          Estimated weight (kg) *
                        </label>
                        <input
                          id={`weight-${catId}`}
                          type="number"
                          min="0.1"
                          step="any"
                          inputMode="decimal"
                          value={entry.estimatedWeightKg}
                          onChange={(event) =>
                            updateItemField(
                              catId,
                              "estimatedWeightKg",
                              event.target.value,
                            )
                          }
                          placeholder="e.g. 5"
                          aria-invalid={Boolean(weightError)}
                          className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm outline-none transition focus:ring-3 ${
                            weightError
                              ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                              : "border-[#cfe0d2] focus:border-[#064B32] focus:ring-[#064B32]/10"
                          }`}
                        />
                        {weightError && (
                          <p className="mt-1 text-xs text-red-600">
                            {weightError}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor={`desc-${catId}`}
                          className="mb-1.5 block text-xs font-semibold text-[#14251C]"
                        >
                          Description (optional)
                        </label>
                        <input
                          id={`desc-${catId}`}
                          type="text"
                          value={entry.description}
                          onChange={(event) =>
                            updateItemField(
                              catId,
                              "description",
                              event.target.value,
                            )
                          }
                          placeholder="e.g. Clean PET bottles and containers"
                          className="w-full rounded-xl border border-[#cfe0d2] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#064B32] focus:ring-3 focus:ring-[#064B32]/10"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <ImageUploadField
              id="waste-image"
              label="Waste photo (optional)"
              description="Attach a clear photo of the waste to help the operator prepare. JPEG, PNG, or WebP up to 5 MB."
              folder="requests"
              value={wasteImageUrl}
              onChange={(url) => {
                setWasteImageUrl(url);
                setStepError("");
              }}
              disabled={submitting}
              onUploadingChange={setImageUploading}
            />
          </section>
        )}

        {/* Step 3: Pickup Information */}
        {step === 3 && (
          <section aria-labelledby="step-3-heading" className="space-y-5">
            <div>
              <h2
                id="step-3-heading"
                className="text-xl font-bold text-[#064B32]"
              >
                Step 3: Pickup information
              </h2>
              <p className="mt-1 text-sm text-[#53665a]">
                Select an active service area and provide your preferred pickup
                schedule.
              </p>
            </div>

            {areasState === "error" && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                <span className="flex items-center gap-2">
                  <AlertCircle size={18} />
                  Could not load active service areas.
                </span>
                <button
                  type="button"
                  onClick={() => setAreaAttempt((prev) => prev + 1)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                >
                  <RefreshCw size={14} /> Retry
                </button>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="service-area"
                  className="mb-1.5 block text-sm font-medium text-[#14251C]"
                >
                  City / Service area *
                </label>
                <select
                  id="service-area"
                  value={serviceAreaId}
                  onChange={(event) => {
                    setServiceAreaId(event.target.value);
                    setPickupErrors((prev) => ({ ...prev, serviceAreaId: "" }));
                    setStepError("");
                  }}
                  disabled={areasState !== "ready" || serviceAreas.length === 0}
                  aria-invalid={Boolean(pickupErrors.serviceAreaId)}
                  className={`w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:ring-3 disabled:bg-[#f4f7f4] ${
                    pickupErrors.serviceAreaId
                      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                      : "border-[#cfe0d2] focus:border-[#064B32] focus:ring-[#064B32]/10"
                  }`}
                >
                  <option value="">
                    {areasState === "loading"
                      ? "Loading active service areas..."
                      : serviceAreas.length === 0
                        ? "No active service areas available"
                        : "Select an active service area"}
                  </option>
                  {serviceAreas.map((area) => (
                    <option key={area._id} value={area._id}>
                      {area.name} — {area.city}, {area.district}
                    </option>
                  ))}
                </select>
                {pickupErrors.serviceAreaId && (
                  <p className="mt-1 text-xs text-red-600">
                    {pickupErrors.serviceAreaId}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="pickup-address"
                  className="mb-1.5 block text-sm font-medium text-[#14251C]"
                >
                  Pickup address *
                </label>
                <input
                  id="pickup-address"
                  type="text"
                  value={pickupAddress}
                  onChange={(event) => {
                    setPickupAddress(event.target.value);
                    setPickupErrors((prev) => ({ ...prev, pickupAddress: "" }));
                    setStepError("");
                  }}
                  placeholder="House/Flat, Road, Block, Landmark"
                  aria-invalid={Boolean(pickupErrors.pickupAddress)}
                  className={`w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:ring-3 ${
                    pickupErrors.pickupAddress
                      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                      : "border-[#cfe0d2] focus:border-[#064B32] focus:ring-[#064B32]/10"
                  }`}
                />
                {pickupErrors.pickupAddress && (
                  <p className="mt-1 text-xs text-red-600">
                    {pickupErrors.pickupAddress}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="pickup-date"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-[#14251C]"
                >
                  <CalendarDays size={15} className="text-[#278443]" />
                  Preferred pickup date *
                </label>
                <input
                  id="pickup-date"
                  type="date"
                  min={todayIso}
                  value={preferredPickupDate}
                  onChange={(event) => {
                    setPreferredPickupDate(event.target.value);
                    setPickupErrors((prev) => ({
                      ...prev,
                      preferredPickupDate: "",
                    }));
                    setStepError("");
                  }}
                  aria-invalid={Boolean(pickupErrors.preferredPickupDate)}
                  className={`w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:ring-3 ${
                    pickupErrors.preferredPickupDate
                      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                      : "border-[#cfe0d2] focus:border-[#064B32] focus:ring-[#064B32]/10"
                  }`}
                />
                {pickupErrors.preferredPickupDate && (
                  <p className="mt-1 text-xs text-red-600">
                    {pickupErrors.preferredPickupDate}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="time-slot"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-[#14251C]"
                >
                  <Clock3 size={15} className="text-[#278443]" />
                  Preferred time slot *
                </label>
                <select
                  id="time-slot"
                  value={preferredTimeSlot}
                  onChange={(event) => {
                    setPreferredTimeSlot(event.target.value);
                    setPickupErrors((prev) => ({
                      ...prev,
                      preferredTimeSlot: "",
                    }));
                    setStepError("");
                  }}
                  aria-invalid={Boolean(pickupErrors.preferredTimeSlot)}
                  className={`w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:ring-3 ${
                    pickupErrors.preferredTimeSlot
                      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                      : "border-[#cfe0d2] focus:border-[#064B32] focus:ring-[#064B32]/10"
                  }`}
                >
                  <option value="">Select a time slot</option>
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
                {pickupErrors.preferredTimeSlot && (
                  <p className="mt-1 text-xs text-red-600">
                    {pickupErrors.preferredTimeSlot}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="additional-instructions"
                  className="mb-1.5 block text-sm font-medium text-[#14251C]"
                >
                  Additional instructions (optional)
                </label>
                <textarea
                  id="additional-instructions"
                  rows={3}
                  value={additionalInstructions}
                  onChange={(event) =>
                    setAdditionalInstructions(event.target.value)
                  }
                  placeholder="Gate code, contact timing, or sorting notes for the operator"
                  className="w-full rounded-xl border border-[#cfe0d2] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#064B32] focus:ring-3 focus:ring-[#064B32]/10"
                />
              </div>
            </div>
          </section>
        )}

        {/* Step 4: Review Request */}
        {step === 4 && (
          <section aria-labelledby="step-4-heading" className="space-y-6">
            <div>
              <h2
                id="step-4-heading"
                className="text-xl font-bold text-[#064B32]"
              >
                Step 4: Review your request
              </h2>
              <p className="mt-1 text-sm text-[#53665a]">
                Double-check your categories, estimated weights, and pickup
                details before submitting.
              </p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#dce8df]">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="bg-[#f1f7ef] text-xs font-semibold tracking-wide text-[#42584a] uppercase">
                  <tr>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Est. Weight</th>
                    <th className="px-4 py-3">Unit Price</th>
                    <th className="px-4 py-3 text-right">Est. Fee</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf3ec]">
                  {selectedEntries.map((entry) => (
                    <tr key={entry.category._id}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#14251C]">
                          {entry.category.name}
                        </p>
                        {entry.description.trim() && (
                          <p className="mt-0.5 text-xs text-[#66806d]">
                            {entry.description.trim()}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">{entry.numericWeight} kg</td>
                      <td className="px-4 py-3">
                        {formatCurrency(entry.unitPrice)} / kg
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-[#14251C]">
                        {formatCurrency(entry.estimatedSubtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-[#f7faf7]">
                  <tr>
                    <td
                      colSpan={3}
                      className="px-4 py-3 text-right text-sm font-semibold text-[#064B32]"
                    >
                      Estimated total collection fee
                    </td>
                    <td className="px-4 py-3 text-right text-lg font-bold text-[#064B32]">
                      {formatCurrency(estimatedTotal)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="grid gap-4 rounded-2xl border border-[#dce8df] bg-[#f9fcf9] p-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-[#66806d] uppercase">
                  Service area
                </p>
                <p className="mt-1 text-sm font-semibold text-[#14251C]">
                  {selectedServiceArea
                    ? `${selectedServiceArea.name} — ${selectedServiceArea.city}, ${selectedServiceArea.district}`
                    : "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#66806d] uppercase">
                  Pickup address
                </p>
                <p className="mt-1 text-sm font-medium text-[#14251C]">
                  {pickupAddress.trim()}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#66806d] uppercase">
                  Preferred date
                </p>
                <p className="mt-1 text-sm font-medium text-[#14251C]">
                  {formatDate(preferredPickupDate)}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#66806d] uppercase">
                  Preferred time slot
                </p>
                <p className="mt-1 text-sm font-medium text-[#14251C]">
                  {preferredTimeSlot}
                </p>
              </div>
              {additionalInstructions.trim() && (
                <div className="sm:col-span-2">
                  <p className="text-xs font-semibold text-[#66806d] uppercase">
                    Additional instructions
                  </p>
                  <p className="mt-1 text-sm text-[#354c3e]">
                    {additionalInstructions.trim()}
                  </p>
                </div>
              )}
            </div>

            {wasteImageUrl && (
              <div className="rounded-2xl border border-[#dce8df] bg-white p-4">
                <p className="mb-2 text-xs font-semibold tracking-wide text-[#66806d] uppercase">
                  Waste photo
                </p>
                <UploadedImage
                  src={wasteImageUrl}
                  alt="Waste preview"
                  className="h-52 w-full rounded-xl border border-[#dce8df] object-cover"
                />
              </div>
            )}

            <p className="text-xs text-[#66806d]">
              Note: This estimate is for display only. The backend independently
              verifies current category prices and calculates the authoritative
              estimated fee when saving your request.
            </p>
          </section>
        )}

        {/* Step 5: Confirmation */}
        {step === 5 && createdRequest && (
          <section
            role="status"
            aria-labelledby="step-5-heading"
            className="py-4 text-center"
          >
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#dff5d8] text-[#064B32]">
              <CheckCircle2 size={34} />
            </div>

            <h2
              id="step-5-heading"
              className="text-2xl font-bold text-[#064B32]"
            >
              Pickup request submitted!
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#53665a]">
              Your request has been saved and will now appear for Admin review.
            </p>

            <div className="mx-auto mt-6 max-w-md rounded-2xl border border-[#b9d8be] bg-[#f1f9f0] p-5 text-left text-sm">
              <dl className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[#53665a]">Request Number</dt>
                  <dd className="font-mono font-bold text-[#064B32]">
                    {createdRequest.requestNumber}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[#53665a]">Request Status</dt>
                  <dd className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                    {createdRequest.status}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[#53665a]">Payment Status</dt>
                  <dd className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {createdRequest.paymentStatus}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-[#cce4c8] pt-2.5">
                  <dt className="font-medium text-[#14251C]">Estimated Fee</dt>
                  <dd className="font-bold text-[#064B32]">
                    {formatCurrency(createdRequest.estimatedFee)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0b6241]"
              >
                Back to Dashboard
              </Link>
              <Link
                href="/dashboard/requests"
                className="inline-flex items-center gap-2 rounded-full border border-[#c9dacd] bg-white px-6 py-3 text-sm font-semibold text-[#064B32] transition hover:bg-[#f1f7ef]"
              >
                View My Requests
              </Link>
            </div>
          </section>
        )}

        {/* Errors */}
        {(stepError || submitError) && step < 5 && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{submitError || stepError}</span>
          </div>
        )}

        {/* Navigation Buttons */}
        {step < 5 && (
          <div className="mt-7 flex items-center justify-between gap-3 border-t border-[#e3ebe4] pt-5">
            {step > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-full border border-[#c9dacd] bg-white px-5 py-2.5 text-sm font-semibold text-[#064B32] transition hover:bg-[#f1f7ef] disabled:opacity-60"
              >
                <ArrowLeft size={16} />
                Back
              </button>
            ) : (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full border border-[#c9dacd] bg-white px-5 py-2.5 text-sm font-semibold text-[#064B32] transition hover:bg-[#f1f7ef]"
              >
                <ArrowLeft size={16} />
                Cancel
              </Link>
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                disabled={imageUploading}
                className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b6241] disabled:cursor-not-allowed disabled:opacity-65"
              >
                {imageUploading ? "Uploading image..." : "Continue"}
                <ArrowRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting || imageUploading}
                className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b6241] disabled:cursor-not-allowed disabled:opacity-65"
              >
                {(submitting || imageUploading) && <Loader2 size={16} className="animate-spin" />}
                {imageUploading
                  ? "Uploading image..."
                  : submitting
                    ? "Submitting request..."
                    : "Submit Request"}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
