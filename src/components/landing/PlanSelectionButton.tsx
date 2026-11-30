import Link from "next/link";
import type { LandingPlan } from "@/lib/landing-data";

type PlanSelectionButtonProps = {
  plan: LandingPlan["name"];
  highlighted?: boolean;
};

export function PlanSelectionButton({ plan, highlighted = false }: PlanSelectionButtonProps) {
  return (
    <Link
      href="/cliente"
      className={`mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-extrabold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B192C] ${
        highlighted
          ? "bg-[#00D4FF] text-[#0B192C] shadow-sm hover:-translate-y-0.5 hover:bg-cyan-300"
          : "border border-slate-300 bg-white text-[#0B192C] hover:border-cyan-500 hover:bg-cyan-50"
      }`}
    >
      Escolher {plan}
    </Link>
  );
}
