import RequestPickupForm from "./request-pickup-form";

export const metadata = {
  title: "Request Waste Pickup | WasteWise",
  description:
    "Schedule a new waste collection request by choosing active categories, estimated weights, and pickup details.",
};

export default function RequestPickupPage() {
  return <RequestPickupForm />;
}
