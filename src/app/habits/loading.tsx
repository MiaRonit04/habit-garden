export default function HabitsLoading() {
  return (
    <div className="animate-pulse space-y-6" aria-label="Loading habits">
      <div className="h-8 w-40 rounded-lg bg-line" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-44 rounded-2xl bg-line/60" />
        ))}
      </div>
    </div>
  );
}
