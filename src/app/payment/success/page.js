"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  CreditCard,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { fetchWithAuth } from "@/lib/api-client";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";

  const [loading, setLoading] = useState(Boolean(sessionId));
  const [transaction, setTransaction] = useState(null);
  const [error, setError] = useState("");
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    if (!sessionId) return;

    let active = true;

    async function checkStatus() {
      try {
        // Read-only lookup of webhook-verified records; never mark PAID from frontend.
        const res = await fetchWithAuth("/api/payments/my");
        if (!active) return;

        const list = Array.isArray(res?.data) ? res.data : [];
        const matched = list.find(
          (tx) => tx?.stripeCheckoutSessionId === sessionId,
        );
        setTransaction(matched || null);
      } catch (err) {
        if (!active) return;
        setError(
          err?.message || "Could not verify payment status right now.",
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    checkStatus();

    return () => {
      active = false;
    };
  }, [sessionId, refreshCount]);

  const isConfirmedPaid = transaction?.status === "PAID";
  const pickupId =
    transaction?.pickupRequest && typeof transaction.pickupRequest === "object"
      ? transaction.pickupRequest._id
      : typeof transaction?.pickupRequest === "string"
        ? transaction.pickupRequest
        : null;

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-2xl items-center px-5 py-12">
      <section className="w-full rounded-3xl border border-[#dce8df] bg-white p-8 text-center shadow-sm">
        <div
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
            isConfirmedPaid
              ? "bg-[#e3f5e0] text-[#064B32]"
              : "bg-amber-50 text-amber-700"
          }`}
        >
          {loading ? (
            <Loader2 size={28} className="animate-spin" />
          ) : isConfirmedPaid ? (
            <CheckCircle2 size={28} />
          ) : (
            <Clock3 size={28} />
          )}
        </div>

        <h1 className="mt-5 text-2xl font-bold text-[#14251C]">
          {loading
            ? "Checking payment status..."
            : isConfirmedPaid
              ? "Payment Confirmed"
              : "Payment Processing"}
        </h1>

        <p className="mx-auto mt-2.5 max-w-md text-sm leading-6 text-[#53665a]">
          {loading
            ? "Retrieving verified payment confirmation from our server."
            : isConfirmedPaid
              ? "Your Stripe payment has been verified and your pickup request is now marked as PAID."
              : "Thank you for completing Stripe Checkout. Final payment confirmation happens automatically once Stripe delivers the webhook."}
        </p>

        {error && (
          <p className="mt-4 rounded-xl bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
            {error}
          </p>
        )}

        {transaction?.pickupRequest?.requestNumber && (
          <div className="mt-5 rounded-2xl bg-[#F7FAF7] px-4 py-3 text-sm text-[#42584a]">
            Request{" "}
            <strong className="font-mono text-[#064B32]">
              {transaction.pickupRequest.requestNumber}
            </strong>{" "}
            · Status:{" "}
            <strong className="text-[#14251C]">{transaction.status}</strong>
          </div>
        )}

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {!isConfirmedPaid && sessionId && (
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setError("");
                setRefreshCount((c) => c + 1);
              }}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-full border border-[#cfe0d2] bg-white px-5 py-2.5 text-sm font-semibold text-[#064B32] transition hover:bg-[#edf5ec] disabled:opacity-60"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              Refresh Status
            </button>
          )}

          <Link
            href={pickupId ? `/dashboard/requests/${pickupId}` : "/dashboard/requests"}
            className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b6241]"
          >
            {pickupId ? "View Request Details" : "View My Requests"}
            <ArrowRight size={15} />
          </Link>

          <Link
            href="/dashboard/payments"
            className="inline-flex items-center gap-2 rounded-full border border-[#cfe0d2] bg-white px-5 py-2.5 text-sm font-semibold text-[#064B32] transition hover:bg-[#edf5ec]"
          >
            <CreditCard size={15} />
            Payment History
          </Link>
        </div>
      </section>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center text-sm text-[#53665a]">
          Loading payment confirmation...
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
