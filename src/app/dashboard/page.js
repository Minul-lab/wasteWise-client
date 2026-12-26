import CustomerOverview from "./customer-overview";

export const metadata = {
  title: "Customer Dashboard | WasteWise",
  description:
    "View your waste collection summary, recent pickup requests, and request status overview.",
};

export default function CustomerDashboardPage() {
  return <CustomerOverview />;
}
