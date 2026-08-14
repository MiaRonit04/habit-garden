import Link from "next/link";
import PlantSvg from "@/components/PlantSvg";

export default function HabitNotFound() {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-card-soft px-6 py-20 text-center">
      <PlantSvg species="cactus" stage={1} size={100} />
      <h1 className="mt-4 text-2xl font-bold tracking-tight">This plot is empty</h1>
      <p className="mt-2 text-sm text-muted">That habit doesn&apos;t exist — maybe it was uprooted.</p>
      <Link href="/habits" className="mt-6 text-sm font-semibold text-accent hover:underline">
        ← Back to your habits
      </Link>
    </div>
  );
}
