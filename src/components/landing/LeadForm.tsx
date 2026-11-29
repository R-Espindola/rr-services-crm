"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const leadSchema = z.object({
  name: z.string().trim().min(2, "Indique o nome completo.").max(80),
  phone: z.string().trim().min(9, "Indique um telemóvel válido."),
  email: z.union([z.literal(""), z.email("Indique um e-mail válido.")]).optional(),
  localidade: z.string().trim().min(2, "Indique a localidade."),
  tipologia: z.enum(["T0", "T1", "T2", "T3", "T4+", "Moradia"]),
  plano: z.enum(["Essencial", "Completo", "Executive", "Serviço pontual"]),
  frequencia: z.enum(["Semanal", "Quinzenal", "Mensal", "Ainda não sei"]),
  melhorContacto: z.enum(["WhatsApp", "Chamada", "E-mail"]),
  melhorHorario: z.string().trim().max(120).optional(),
  consentimento: z.literal(true, {
    error: "É necessário aceitar a Política de Privacidade.",
  }),
  website: z.string().max(200).optional(),
});

type LeadValues = z.infer<typeof leadSchema>;

export function LeadForm() {
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LeadValues>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      localidade: "",
      tipologia: "T2",
      plano: "Completo",
      frequencia: "Ainda não sei",
      melhorContacto: "WhatsApp",
      melhorHorario: "",
      website: "",
    },
  });

  useEffect(() => {
    const handlePlanSelection = (event: Event) => {
      const customEvent = event as CustomEvent<string>;
      if (!["Essencial", "Completo", "Executive", "Serviço pontual"].includes(customEvent.detail)) return;
      setValue("plano", customEvent.detail as LeadValues["plano"], { shouldValidate: true });
      document.getElementById("orcamento")?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    window.addEventListener("rr-landing-plan", handlePlanSelection);
    return () => window.removeEventListener("rr-landing-plan", handlePlanSelection);
  }, [setValue]);

  async function onSubmit(values: LeadValues) {
    setServerError("");
    setSuccessMessage("");

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = (await response.json()) as { error?: string; message?: string; success?: boolean; duplicate?: boolean };

      if (!response.ok) {
        setServerError(result.error || "Não foi possível enviar o pedido.");
        return;
      }

      setSuccessMessage(
        result.duplicate
          ? "Já recebemos um pedido recente com estes dados. A nossa resposta manter-se-á atualizada."
          : "Pedido recebido. Entraremos em contacto no próprio dia útil.",
      );
      reset();
    } catch {
      setServerError("Não foi possível enviar o pedido. Tente novamente.");
    }
  }

  const fieldClass = "mt-2 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#0B192C] outline-none transition focus:border-[#00D4FF] focus:ring-2 focus:ring-[#00D4FF]/25";

  return (
    <form id="lead-form" onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4" aria-label="Pedido de proposta">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="lead-name" className="text-xs font-bold text-slate-700">Nome *</label>
          <input id="lead-name" type="text" autoComplete="name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "lead-name-error" : undefined} className={fieldClass} {...register("name")} />
          {errors.name && <p id="lead-name-error" className="mt-1 text-xs font-medium text-rose-700">{errors.name.message}</p>}
        </div>
        <div>
          <label htmlFor="lead-phone" className="text-xs font-bold text-slate-700">Telemóvel *</label>
          <input id="lead-phone" type="tel" inputMode="tel" autoComplete="tel" aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "lead-phone-error" : undefined} className={fieldClass} {...register("phone")} />
          {errors.phone && <p id="lead-phone-error" className="mt-1 text-xs font-medium text-rose-700">{errors.phone.message}</p>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="lead-email" className="text-xs font-bold text-slate-700">E-mail</label>
          <input id="lead-email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "lead-email-error" : undefined} className={fieldClass} {...register("email")} />
          {errors.email && <p id="lead-email-error" className="mt-1 text-xs font-medium text-rose-700">{errors.email.message}</p>}
        </div>
        <div>
          <label htmlFor="lead-localidade" className="text-xs font-bold text-slate-700">Localidade *</label>
          <input id="lead-localidade" type="text" autoComplete="address-level2" aria-invalid={Boolean(errors.localidade)} aria-describedby={errors.localidade ? "lead-localidade-error" : undefined} className={fieldClass} {...register("localidade")} />
          {errors.localidade && <p id="lead-localidade-error" className="mt-1 text-xs font-medium text-rose-700">{errors.localidade.message}</p>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="lead-tipologia" className="text-xs font-bold text-slate-700">Tipologia</label>
          <select id="lead-tipologia" className={fieldClass} {...register("tipologia")}>
            {["T0", "T1", "T2", "T3", "T4+", "Moradia"].map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="lead-plano" className="text-xs font-bold text-slate-700">Plano *</label>
          <select id="lead-plano" className={fieldClass} {...register("plano")}>
            {["Essencial", "Completo", "Executive", "Serviço pontual"].map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="lead-frequencia" className="text-xs font-bold text-slate-700">Frequência</label>
          <select id="lead-frequencia" className={fieldClass} {...register("frequencia")}>
            {["Semanal", "Quinzenal", "Mensal", "Ainda não sei"].map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="lead-contacto" className="text-xs font-bold text-slate-700">Melhor forma de contacto</label>
          <select id="lead-contacto" className={fieldClass} {...register("melhorContacto")}>
            {["WhatsApp", "Chamada", "E-mail"].map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="lead-horario" className="text-xs font-bold text-slate-700">Melhor horário para contacto</label>
        <input id="lead-horario" type="text" className={fieldClass} placeholder="Ex.: à tarde" {...register("melhorHorario")} />
      </div>

      <div className="hidden" aria-hidden="true">
        <label htmlFor="lead-website">Website</label>
        <input id="lead-website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <label htmlFor="lead-consentimento" className="flex items-start gap-3 text-xs leading-5 text-slate-600">
        <input id="lead-consentimento" type="checkbox" className="mt-0.5 h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500" aria-invalid={Boolean(errors.consentimento)} aria-describedby={errors.consentimento ? "lead-consentimento-error" : undefined} {...register("consentimento")} />
        <span>Li e aceito a <a href="/privacidade" className="font-bold text-sky-700 underline">Política de Privacidade</a> e autorizo o contacto para este pedido.</span>
      </label>
      {errors.consentimento && <p id="lead-consentimento-error" className="text-xs font-medium text-rose-700">{errors.consentimento.message}</p>}

      {serverError && <p role="alert" aria-live="polite" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">{serverError}</p>}
      {successMessage && <p role="status" aria-live="polite" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">{successMessage}</p>}

      <button type="submit" disabled={isSubmitting} className="min-h-12 w-full rounded-xl bg-[#00D4FF] px-5 py-3 text-sm font-black text-[#061121] shadow-lg shadow-cyan-500/15 transition hover:-translate-y-0.5 hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60">
        {isSubmitting ? "A enviar…" : "Pedir proposta"}
      </button>
    </form>
  );
}
