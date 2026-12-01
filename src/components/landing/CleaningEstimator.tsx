"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bed,
  Boxes,
  Flame,
  HardHat,
  PanelsTopLeft,
  Shirt,
  Snowflake,
  Sparkles,
  Sun,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { ESTIMATOR_EXTRAS, type LandingExtra } from "@/lib/landing-data";

const extraIcons: Record<LandingExtra["icon"], LucideIcon> = {
  oven: Flame,
  fridge: Snowflake,
  linen: Bed,
  windows: PanelsTopLeft,
  iron: Shirt,
  balcony: Sun,
  storage: Boxes,
  deep: Sparkles,
  "post-build": HardHat,
  moving: Truck,
};

const cleaningModes = [
  { value: "maintenance", label: "Manutenção normal" },
  { value: "detailed", label: "Limpeza mais detalhada" },
  { value: "deep", label: "Limpeza profunda" },
  { value: "post-build", label: "Pós-obra" },
  { value: "moving", label: "Mudança" },
] as const;

type CleaningMode = (typeof cleaningModes)[number]["value"];

const basePrices = {
  2: 60,
  3: 85,
  4: 110,
} as const;

const formatPrice = (amount: number) =>
  new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(amount);

const selectClass =
  "mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-[#0B192C] outline-none transition focus:border-[#00D4FF] focus:ring-2 focus:ring-[#00D4FF]/25";

export function CleaningEstimator() {
  const [typology, setTypology] = useState("T2");
  const [mode, setMode] = useState<CleaningMode>("maintenance");
  const [frequency, setFrequency] = useState("Quinzenal");
  const [duration, setDuration] = useState<2 | 3 | 4>(3);
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);

  const requiresCustomQuote = mode === "deep" || mode === "post-build" || mode === "moving";
  const extrasTotal = ESTIMATOR_EXTRAS.reduce(
    (total, extra) =>
      selectedExtras.includes(extra.id) ? total + (extra.price ?? 0) : total,
    0,
  );
  const estimatedTotal = basePrices[duration] + extrasTotal;

  function toggleExtra(id: string) {
    setSelectedExtras((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  return (
    <section
      aria-labelledby="estimator-title"
      className="rounded-3xl border border-slate-200 bg-white p-5 text-[#0B192C] shadow-[0_24px_70px_-38px_rgba(11,25,44,0.35)] sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-sky-800">
            Planeie a sua visita
          </p>
          <h2 id="estimator-title" className="mt-1 text-xl font-black tracking-tight sm:text-2xl">
            Simulador de limpeza
          </h2>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-cyan-50 px-3 py-1.5 text-[11px] font-bold text-[#0B192C]">
          <span className="h-2 w-2 rounded-full bg-[#00D4FF]" />
          2 pessoas
        </span>
      </div>

      <p className="mt-2 text-sm leading-6 text-slate-600">
        Estimativa indicativa para uma equipa de 2 pessoas. O pedido final segue o fluxo de reserva no Portal do Cliente.
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <label className="text-xs font-bold text-slate-700" htmlFor="estimate-typology">
          Tipologia
          <select
            id="estimate-typology"
            className={selectClass}
            value={typology}
            onChange={(event) => setTypology(event.target.value)}
          >
            <option>T0/T1</option>
            <option>T2</option>
            <option>T3</option>
            <option>T4 ou moradia</option>
          </select>
        </label>

        <label className="text-xs font-bold text-slate-700" htmlFor="estimate-mode">
          Tipo de limpeza
          <select
            id="estimate-mode"
            className={selectClass}
            value={mode}
            onChange={(event) => setMode(event.target.value as CleaningMode)}
          >
            {cleaningModes.map((item) => (
              <option key={item.value} value={item.value}>{item.label}</option>
            ))}
          </select>
        </label>

        <label className="text-xs font-bold text-slate-700" htmlFor="estimate-frequency">
          Frequência
          <select
            id="estimate-frequency"
            className={selectClass}
            value={frequency}
            onChange={(event) => setFrequency(event.target.value)}
          >
            <option>Pontual</option>
            <option>Semanal</option>
            <option>Quinzenal</option>
            <option>Mensal</option>
          </select>
        </label>

        <label className="text-xs font-bold text-slate-700" htmlFor="estimate-duration">
          Duração total da equipa
          <select
            id="estimate-duration"
            className={selectClass}
            value={duration}
            onChange={(event) => setDuration(Number(event.target.value) as 2 | 3 | 4)}
          >
            <option value={2}>2 horas</option>
            <option value={3}>3 horas</option>
            <option value={4}>4 horas</option>
          </select>
        </label>
      </div>

      <fieldset className="mt-5">
        <legend className="text-xs font-bold text-slate-700">Extras</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {ESTIMATOR_EXTRAS.map((extra) => {
            const Icon = extraIcons[extra.icon];
            const checked = selectedExtras.includes(extra.id);
            return (
              <label
                key={extra.id}
                className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  checked
                    ? "border-[#00D4FF] bg-cyan-50 text-[#0B192C]"
                    : "border-slate-200 bg-white text-slate-700 hover:border-cyan-300"
                }`}
              >
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-slate-300 accent-[#00D4FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B192C]"
                  checked={checked}
                  onChange={() => toggleExtra(extra.id)}
                />
                <Icon className="h-4 w-4 shrink-0 text-sky-800" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block leading-4">{extra.title}</span>
                  <span className="block text-[10px] font-medium text-slate-500">{extra.priceLabel}</span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-5 rounded-2xl bg-[#F5F7FA] p-4" aria-live="polite" aria-atomic="true">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-slate-600">
              {requiresCustomQuote ? "Estimativa" : `${duration} h · ${frequency}`}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              {typology} · equipa de 2 pessoas
            </p>
          </div>
          {requiresCustomQuote ? (
            <p className="max-w-40 text-right text-sm font-extrabold leading-5 text-[#0B192C]">
              Serviço sujeito a orçamento personalizado
            </p>
          ) : (
            <p className="text-2xl font-black tabular-nums tracking-tight text-[#0B192C]">
              {formatPrice(estimatedTotal)}
            </p>
          )}
        </div>
      </div>

      <p className="mt-3 text-[11px] leading-5 text-slate-500">
        A tipologia e a frequência ajudam a preparar o pedido. O valor e a disponibilidade são confirmados no portal.
      </p>

      <Link
        href="/cliente"
        className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#00D4FF] px-5 py-3 text-sm font-extrabold text-[#0B192C] shadow-sm transition hover:-translate-y-0.5 hover:bg-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B192C]"
      >
        Continuar para reserva
      </Link>
    </section>
  );
}
