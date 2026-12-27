"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CreditCard, XCircle } from "lucide-react";

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const requestId = searchParams.get("request_id") || "";

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-2xl items-center px-5 py-12">
      <section className="w-full rounded-3xl border border-[#dce8df] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <XCircle size={28} />
        </div>

        <h1 className="mt-5 text-2xl font-bold text-[#14251C]">
          Payment Cancelled
        </h1>

        <p className="mx-auto mt-2.5 max-w-md text-sm leading-6 text-[#53665a]">
          Your Stripe Checkout session was cancelled and no charge was completed. Your pickup request remains awaiting payment so you can retry whenever you are ready.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={
              requestId
                ? `/dashboard/requests/${encodeURIComponent(requestId)}`
                : "/dashboard/requests"
            }
            className="inline-flex items-center gap-2 rounded-full bg-[#064B32] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b6241]"
          >
            <ArrowLeft size={15} />
            {requestId ? "Return to Request & Retry" : "Back to My Requests"}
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

export default function PaymentCancelPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center text-sm text-[#53665a]">
          Loading...
        </div>
      }
    >
      <PaymentCancelContent />
    </Suspense>
  );
}
