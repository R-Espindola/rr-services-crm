import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

export const runtime = "nodejs";

const leadSchema = z.object({
  name: z.string().trim().min(2, "Indique o nome completo.").max(80),
  phone: z.string().trim().min(9).max(25),
  email: z.union([z.literal(""), z.string().max(254).email("Indique um e-mail válido.")]).optional(),
  localidade: z.string().trim().min(2).max(120),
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

type LeadPayload = z.infer<typeof leadSchema>;

const rateLimitWindowMs = 10 * 60 * 1000;
const rateLimitMaxRequests = 5;
// TODO: Em serverless, este mapa existe por instância e não é partilhado.
// Em Vercel, usar Vercel KV ou Upstash antes de depender deste limite.
const rateLimitStore = new Map<string, number[]>();

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? request.headers.get("x-real-ip")
    ?? "unknown"
  );
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recentRequests = (rateLimitStore.get(ip) ?? []).filter(
    (timestamp) => now - timestamp < rateLimitWindowMs,
  );
  recentRequests.push(now);
  rateLimitStore.set(ip, recentRequests);
  return recentRequests.length > rateLimitMaxRequests;
}

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("351") ? digits.slice(3) : digits;
}

function isValidPtPhone(phone: string): boolean {
  const normalized = normalizePhone(phone);
  return /^\d{9}$/.test(normalized);
}

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error("Supabase service role configuration is missing.");
  }
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function buildLeadMessage(payload: LeadPayload, consentAt: string): string {
  return [
    "Lead via Landing Page.",
    `Nome: ${payload.name}`,
    `E-mail: ${payload.email || "Não indicado"}`,
    `Plano: ${payload.plano}`,
    `Frequência: ${payload.frequencia}`,
    `Tipologia: ${payload.tipologia}`,
    `Localidade: ${payload.localidade}`,
    `Melhor contacto: ${payload.melhorContacto}`,
    `Horário preferido: ${payload.melhorHorario || "Não indicado"}`,
    `Valor a definir após proposta.`,
    `RGPD consentimento: ${consentAt} — Política de Privacidade aceite para contacto deste pedido.`,
  ].join("\n");
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Demasiados pedidos. Tente novamente mais tarde." },
      { status: 429 },
    );
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Não foi possível processar o pedido." },
      { status: 400 },
    );
  }

  const parsed = leadSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Não foi possível processar o pedido." },
      { status: 400 },
    );
  }

  const payload = parsed.data;
  if (payload.website) {
    return NextResponse.json(
      { error: "Não foi possível processar o pedido." },
      { status: 400 },
    );
  }
  if (!isValidPtPhone(payload.phone)) {
    return NextResponse.json(
      { error: "Não foi possível processar o pedido." },
      { status: 400 },
    );
  }

  const normalizedPhone = normalizePhone(payload.phone);
  const consentAt = new Date().toISOString();
  const message = buildLeadMessage(payload, consentAt);

  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from("incoming_leads").insert({
      channel: "landing",
      sender_phone_or_username: normalizedPhone,
      last_message: message,
      status: "new",
    });
    if (error) throw error;

    return NextResponse.json(
      {
        success: true,
        message: "Pedido recebido. Entraremos em contacto no próprio dia útil.",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Erro ao processar pedido da landing:", error);
    return NextResponse.json(
      { error: "Não foi possível enviar o pedido. Tente novamente." },
      { status: 500 },
    );
  }
}
