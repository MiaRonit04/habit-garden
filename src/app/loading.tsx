export default function GardenLoading() {
  return (
    <div className="animate-pulse space-y-8" aria-label="Loading garden">
      <div className="space-y-2">
        <div className="h-8 w-48 rounded-lg bg-line" />
        <div className="h-4 w-72 rounded bg-line/70" />
      </div>
      <div className="h-72 rounded-3xl bg-line/60" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-20 rounded-2xl bg-line/60" />
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-line/60" />
    </div>
  );
}
