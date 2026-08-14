import Link from "next/link";
import PlantSvg from "@/components/PlantSvg";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-card-soft px-6 py-20 text-center">
      <PlantSvg species="fern" stage={2} size={100} />
      <h1 className="mt-4 text-2xl font-bold tracking-tight">404 — nothing grows here</h1>
      <p className="mt-2 text-sm text-muted">The page you&apos;re looking for isn&apos;t in this garden.</p>
      <Link href="/" className="mt-6 text-sm font-semibold text-accent hover:underline">
        ← Back to the garden
      </Link>
    </div>
  );
}
