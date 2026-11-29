"use client";

type PlanSelectionButtonProps = {
  plan: "Essencial" | "Completo" | "Executive";
};

export function PlanSelectionButton({ plan }: PlanSelectionButtonProps) {
  function selectPlan() {
    window.dispatchEvent(new CustomEvent("rr-landing-plan", { detail: plan }));
  }

  return (
    <button
      type="button"
      onClick={selectPlan}
      className="mt-6 min-h-11 w-full rounded-xl bg-[#00D4FF] px-4 py-3 text-sm font-black text-[#061121] transition hover:-translate-y-0.5 hover:bg-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D4FF]"
    >
      Escolher este plano
    </button>
  );
}
