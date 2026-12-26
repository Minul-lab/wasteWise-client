import PaymentHistoryView from "./payment-history-view";

export const metadata = {
  title: "Payment History | WasteWise",
  description: "View your WasteWise pickup payment transactions.",
};

export default function PaymentHistoryPage() {
  return <PaymentHistoryView />;
}
