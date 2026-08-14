export default function GreenhouseLoading() {
  return (
    <div className="animate-pulse space-y-6" aria-label="Loading greenhouse">
      <div className="h-8 w-48 rounded-lg bg-line" />
      <div className="h-16 rounded-2xl bg-line/60" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-64 rounded-3xl bg-line/60" />
        ))}
      </div>
    </div>
  );
}
