export default function NewHabitLoading() {
  return (
    <div className="mx-auto max-w-2xl animate-pulse space-y-6" aria-label="Loading form">
      <div className="h-8 w-56 rounded-lg bg-line" />
      <div className="h-10 w-full rounded-xl bg-line/60" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-32 rounded-2xl bg-line/60" />
        ))}
      </div>
    </div>
  );
}
