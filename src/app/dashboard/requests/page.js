import MyRequestsView from "./my-requests-view";

export const metadata = {
  title: "My Requests | WasteWise",
  description:
    "Search, filter, sort, and track your waste collection requests.",
};

export default function MyRequestsPage() {
  return <MyRequestsView />;
}
