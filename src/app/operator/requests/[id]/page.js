import OperatorRequestDetailsView from "./operator-request-details-view";

export const metadata = {
  title: "Manage Pickup Request | WasteWise Operator",
  description: "Schedule pickup and record collected waste weights.",
};

export default async function OperatorRequestDetailsPage({ params }) {
  const { id } = await params;
  return <OperatorRequestDetailsView requestId={id} />;
}
