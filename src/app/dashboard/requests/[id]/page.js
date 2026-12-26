import RequestDetailsView from "./request-details-view";

export const metadata = {
  title: "Request Details | WasteWise",
  description:
    "Inspect waste pickup details, schedule, collection status, recycling summary, and cancellation options.",
};

export default async function RequestDetailsPage({ params }) {
  const { id } = await params;
  return <RequestDetailsView requestId={id} />;
}
