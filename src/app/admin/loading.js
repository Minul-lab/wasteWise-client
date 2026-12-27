import PageLoadingSkeleton from "@/components/ui/PageLoadingSkeleton";

export default function AdminLoading() {
  return (
    <PageLoadingSkeleton label="Loading admin dashboard..." cards={9} />
  );
}
