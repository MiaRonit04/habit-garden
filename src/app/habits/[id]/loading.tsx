export default function HabitDetailLoading() {
  return (
    <div className="animate-pulse space-y-10" aria-label="Loading habit">
      <div className="h-56 rounded-3xl bg-line/60" />
      <div className="h-40 rounded-2xl bg-line/60" />
      <div className="h-40 rounded-2xl bg-line/60" />
    </div>
  );
}
