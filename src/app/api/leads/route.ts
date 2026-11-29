import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

export const runtime = "nodejs";

const leadSchema = z.object({
  name: z.string().trim().min(2, "Indique o nome completo.").max(80),
  phone: z.string().trim().min(9).max(25),
  email: z.union([z.literal(""), z.email("Indique um e-mail válido.")]).optional(),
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

type ClientRow = {
  id: string;
  name: string;
  phone: string;
  address: string | null;
  email: string | null;
  postal_code: string | null;
  locality: string | null;
  created_at: string | null;
};

type OrderRow = {
  id: string;
  client_id: string;
  created_at: string;
};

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

function buildLeadNotes(payload: LeadPayload, consentAt: string): string {
  return [
    "Lead via Landing Page.",
    "Pedido de proposta — sem marcação confirmada.",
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

async function findDuplicate(
  supabase: ReturnType<typeof getSupabaseAdmin>,
  normalizedPhone: string,
): Promise<{ client: ClientRow; order: OrderRow } | null> {
  const { data: clients, error } = await supabase
    .from("clients")
    .select("id, name, phone, address, email, postal_code, locality, created_at")
    .limit(1000);

  if (error) throw error;

  const matchingClient = (clients as ClientRow[] | null)?.find(
    (client) => normalizePhone(client.phone) === normalizedPhone,
  );
  if (!matchingClient) return null;

  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { data: recentOrders, error: ordersError } = await supabase
    .from("orders")
    .select("id, client_id, created_at")
    .eq("client_id", matchingClient.id)
    .gte("created_at", cutoff)
    .order("created_at", { ascending: false })
    .limit(1);

  if (ordersError) throw ordersError;
  const recentOrder = (recentOrders as OrderRow[] | null)?.[0];
  return recentOrder ? { client: matchingClient, order: recentOrder } : null;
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
  const notes = buildLeadNotes(payload, consentAt);

  try {
    const supabase = getSupabaseAdmin();
    const duplicate = await findDuplicate(supabase, normalizedPhone);

    if (duplicate) {
      const { error: clientUpdateError } = await supabase
        .from("clients")
        .update({
          name: payload.name,
          phone: normalizedPhone,
          email: payload.email || null,
          address: `Morada a confirmar — ${payload.localidade}`,
          locality: payload.localidade,
        })
        .eq("id", duplicate.client.id);
      if (clientUpdateError) throw clientUpdateError;

      const { error: orderUpdateError } = await supabase
        .from("orders")
        .update({
          notes,
          total_amount: 0,
          status: "pending",
          service_type: payload.plano,
        })
        .eq("id", duplicate.order.id);
      if (orderUpdateError) throw orderUpdateError;

      return NextResponse.json(
        { success: true, duplicate: true },
        { status: 200 },
      );
    }

    const { data: client, error: clientError } = await supabase
      .from("clients")
      .insert({
        name: payload.name,
        phone: normalizedPhone,
        email: payload.email || null,
        address: `Morada a confirmar — ${payload.localidade}`,
        locality: payload.localidade,
        source_channel: "landing",
      })
      .select("id")
      .single();

    if (clientError || !client) throw clientError ?? new Error("Client insertion failed.");

    const structuredOrder = {
      client_id: client.id,
      service_type: payload.plano,
      scheduled_date: new Date().toISOString(),
      total_amount: 0,
      status: "pending",
      notes,
      requested_plan: payload.plano,
      requested_frequency: payload.frequencia,
      property_typology: payload.tipologia,
      preferred_contact: payload.melhorContacto,
      preferred_contact_time: payload.melhorHorario || null,
      rgpd_consent_given_at: consentAt,
      lead_source: "landing-page",
    };

    let orderError: unknown = null;
    const structuredInsert = await supabase
      .from("orders")
      .insert(structuredOrder);
    orderError = structuredInsert.error;

    const missingLeadColumn = orderError
      && typeof orderError === "object"
      && "code" in orderError
      && ["42703", "PGRST204"].includes(String(orderError.code));
    if (missingLeadColumn) {
      const fallbackInsert = await supabase
        .from("orders")
        .insert({
          client_id: client.id,
          service_type: payload.plano,
          scheduled_date: new Date().toISOString(),
          total_amount: 0,
          status: "pending",
          notes,
        });
      orderError = fallbackInsert.error;
    }

    if (orderError) {
      const { error: rollbackError } = await supabase
        .from("clients")
        .delete()
        .eq("id", client.id);
      if (rollbackError) {
        console.error("Erro ao reverter cliente após falha do pedido:", rollbackError);
      }
      throw orderError;
    }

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
