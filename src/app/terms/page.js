import Link from "next/link";
import { FileText } from "lucide-react";

export const metadata = {
  title: "Terms and Conditions | WasteWise",
  description:
    "Review the terms that apply when you use WasteWise accounts, pickup requests and collection services.",
};

const sections = [
  {
    title: "Acceptance of these terms",
    body: [
      "By creating an account or using WasteWise, you agree to these Terms and Conditions. If you use WasteWise on behalf of a business, you confirm that you are authorized to accept these terms for that business.",
    ],
  },
  {
    title: "Accounts and roles",
    body: [
      "You must provide accurate registration details and keep your login credentials private. Public registration creates customer accounts only. Operator accounts are created by administrators, and roles cannot be changed by users.",
      "You are responsible for activity that occurs through your account. Contact us right away if you believe your account has been accessed without permission.",
    ],
  },
  {
    title: "Pickup requests and pricing",
    body: [
      "When you submit a pickup request, category prices are shown as an estimate based on the quantities you enter. After collection, the operator records actual weights and the final fee is calculated from those weights and the category prices saved with your request.",
      "A pickup request may be approved, scheduled, rejected or cancelled according to its current status. You can cancel through your dashboard only before collection begins.",
    ],
  },
  {
    title: "Acceptable materials",
    body: [
      "Only materials accepted under the active categories shown on WasteWise may be included in a pickup request. Please separate and prepare items as described in the category guidance. Hazardous or prohibited items must be disclosed where relevant and handled according to applicable rules.",
      "We may decline or adjust a collection where the materials presented differ materially from the request or cannot be handled safely.",
    ],
  },
  {
    title: "Payments",
    body: [
      "Final collection fees are paid through the secure checkout provided on the platform. Payment records are kept in your payment history. Stripe processes card details, and their own terms apply to the payment service.",
    ],
  },
  {
    title: "Recycling and platform availability",
    body: [
      "Collected materials are sorted into recyclable and non-recyclable quantities and processed as described in your request details. Recycling outcomes depend on the condition and type of material collected.",
      "We work to keep WasteWise available and accurate, but we do not guarantee uninterrupted access and may update the platform or these terms when needed.",
    ],
  },
  {
    title: "Contact",
    body: [
      "For questions about these terms, contact support@wastewise.com or call +880 1700-000000.",
    ],
  },
];

export default function TermsPage() {
  return (
    <main>
      <section className="border-b border-[#dce8df] bg-[#f1f7ef]">
        <div className="mx-auto max-w-4xl px-5 py-14 lg:px-10 lg:py-16">
          <p className="mb-3 inline-flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#34744a] uppercase">
            <FileText size={16} aria-hidden="true" /> Legal
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-[#064B32] sm:text-5xl">
            Terms and Conditions
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-[#42584a]">
            These terms describe the rules for using WasteWise accounts, pickup
            requests, payments and collection services.
          </p>
          <p className="mt-2 text-sm text-[#53665a]">Last updated: December 2026</p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-12 lg:px-10 lg:py-16">
        <div className="space-y-8">
          {sections.map(({ title, body }) => (
            <article
              key={title}
              className="rounded-2xl border border-[#dce8df] bg-white p-6 shadow-sm sm:p-7"
            >
              <h2 className="text-xl font-bold text-[#064B32]">{title}</h2>
              {body.map((paragraph) => (
                <p key={paragraph} className="mt-3 leading-7 text-[#53665a]">
                  {paragraph}
                </p>
              ))}
            </article>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-[#cfe0d2] bg-[#f4f9f3] p-6 text-sm leading-6 text-[#42584a]">
          <p>
            Please also read our{" "}
            <Link
              href="/privacy"
              className="font-semibold text-[#064B32] hover:underline"
            >
              Privacy Policy
            </Link>{" "}
            to understand how your information is handled.
          </p>
        </div>
      </section>
    </main>
  );
}
