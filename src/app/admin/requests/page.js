import AdminRequestsView from "./admin-requests-view";

export const metadata = {
  title: "Manage Collection Requests | WasteWise Admin",
  description: "Search, filter, approve, assign, or reject pickup requests.",
};

export default function AdminRequestsPage() {
  return <AdminRequestsView />;
}
