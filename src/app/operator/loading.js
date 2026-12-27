import PageLoadingSkeleton from "@/components/ui/PageLoadingSkeleton";

export default function OperatorLoading() {
  return <PageLoadingSkeleton label="Loading operator dashboard..." cards={3} />;
}
