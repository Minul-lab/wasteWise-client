export default function PageLoadingSkeleton({
  label = "Loading content...",
  cards = 6,
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className="mx-auto max-w-6xl space-y-6"
    >
      <div className="space-y-2.5">
        <div className="h-3 w-28 animate-pulse rounded-full bg-[#dce8df]" />
        <div className="h-8 w-64 max-w-full animate-pulse rounded-xl bg-[#dce8df]" />
        <div className="h-3 w-full max-w-md animate-pulse rounded-full bg-[#e5efe6]" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: cards }).map((_, idx) => (
          <div
            key={idx}
            className="h-28 animate-pulse rounded-2xl border border-[#dce8df] bg-white"
          />
        ))}
      </div>

      <div className="h-56 animate-pulse rounded-3xl border border-[#dce8df] bg-white" />
      <div className="space-y-3">
        <div className="h-20 animate-pulse rounded-2xl border border-[#dce8df] bg-white" />
        <div className="h-20 animate-pulse rounded-2xl border border-[#dce8df] bg-white" />
      </div>

      <span className="sr-only">{label}</span>
    </div>
  );
}
