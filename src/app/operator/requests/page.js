import AssignedRequestsView from "./assigned-requests-view";

export const metadata = {
  title: "Assigned Requests | WasteWise Operator",
  description: "View and manage pickup requests assigned to you.",
};

export default function AssignedRequestsPage() {
  return <AssignedRequestsView />;
}
