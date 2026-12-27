import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export const metadata = {
  title: "Privacy Policy | WasteWise",
  description:
    "Understand what information WasteWise collects, how it is used and the choices you have.",
};

const sections = [
  {
    title: "Information we collect",
    body: [
      "When you create an account we collect your full name, email address, phone number and a securely hashed password. If you choose to add a profile photo, that image is stored with our image hosting provider.",
      "When you request a pickup we store the selected waste categories, estimated quantities, optional descriptions or photos, pickup address, service area, preferred schedule and related request status information.",
    ],
  },
  {
    title: "How we use information",
    body: [
      "We use your information to operate your account, connect pickup requests with assigned operators, calculate estimated and final collection fees, process payments and display your request and payment history.",
      "We may also use aggregated, non-identifying information to understand platform usage and improve the collection and recycling experience.",
    ],
  },
  {
    title: "Payments",
    body: [
      "Card payments are processed securely by Stripe. WasteWise does not store full card numbers. We keep payment status, amounts, currency and transaction references so you can review your payment history.",
    ],
  },
  {
    title: "Sharing information",
    body: [
      "Administrators and the operator assigned to your pickup can view the details needed to review, schedule and collect your request. We do not sell your personal information.",
      "We use trusted service providers, including database hosting, authentication, image hosting and payment processing, solely to operate WasteWise.",
    ],
  },
  {
    title: "Data retention and security",
    body: [
      "We keep account and collection records for as long as needed to provide the service and maintain accurate history. Passwords are stored using secure hashing, and access to dashboard and API data is restricted by role.",
    ],
  },
  {
    title: "Your choices",
    body: [
      "You can review and update your name, phone number and profile photo from your profile page. For questions about your data or to request account assistance, contact us using the details below.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main>
      <section className="border-b border-[#dce8df] bg-[#f1f7ef]">
        <div className="mx-auto max-w-4xl px-5 py-14 lg:px-10 lg:py-16">
          <p className="mb-3 inline-flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#34744a] uppercase">
            <ShieldCheck size={16} aria-hidden="true" /> Legal
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-[#064B32] sm:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-[#42584a]">
            This policy explains what information WasteWise collects, how we use
            it and the choices available to you.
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
            Questions about this policy? Email{" "}
            <a
              href="mailto:support@wastewise.com"
              className="font-semibold text-[#064B32] hover:underline"
            >
              support@wastewise.com
            </a>{" "}
            or call{" "}
            <a
              href="tel:+8801700000000"
              className="font-semibold text-[#064B32] hover:underline"
            >
              +880 1700-000000
            </a>
            . You can also read our{" "}
            <Link
              href="/terms"
              className="font-semibold text-[#064B32] hover:underline"
            >
              Terms and Conditions
            </Link>
            .
          </p>
        </div>
      </section>
    </main>
  );
}
