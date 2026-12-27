import PageLoadingSkeleton from "@/components/ui/PageLoadingSkeleton";

export default function RootLoading() {
  return (
    <div className="min-h-[70vh] bg-[#F7FAF7] px-5 py-12 sm:px-8">
      <PageLoadingSkeleton label="Loading page..." />
    </div>
  );
}
