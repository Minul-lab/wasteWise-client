import AdminRequestDetailsView from "./admin-request-details-view";

export const metadata = {
  title: "Request Details | WasteWise Admin",
  description: "Review, approve, assign operator, or reject a collection request.",
};

export default async function AdminRequestDetailsPage({ params }) {
  const { id } = await params;
  return <AdminRequestDetailsView requestId={id} />;
}
