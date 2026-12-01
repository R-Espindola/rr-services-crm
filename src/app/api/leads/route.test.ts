import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  from: vi.fn(),
  insert: vi.fn(),
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: mocks.createClient,
}));

import { POST } from "./route";

const validPayload = {
  name: "Ana Exemplo",
  phone: "+351 912 345 678",
  email: "ana@example.pt",
  localidade: "Setúbal",
  tipologia: "T2",
  plano: "Completo",
  frequencia: "Quinzenal",
  melhorContacto: "WhatsApp",
  melhorHorario: "À tarde",
  consentimento: true,
};

function createRequest(payload: unknown): NextRequest {
  return new NextRequest("http://localhost/api/leads", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": `${Math.floor(Math.random() * 1_000_000)}-${Date.now()}`,
    },
    body: JSON.stringify(payload),
  });
}

function createTableMocks(insertError: { message: string } | null = null) {
  mocks.insert.mockResolvedValue({ error: insertError });
  mocks.from.mockImplementation((table: string) => {
    if (table !== "incoming_leads") throw new Error(`Unexpected table: ${table}`);
    return { insert: mocks.insert };
  });
  mocks.createClient.mockReturnValue({ from: mocks.from });
}

describe("POST /api/leads", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "server-only-test-key";
    createTableMocks();
  });

  it.each([
    ["telemóvel inválido", { ...validPayload, phone: "123" }],
    ["e-mail demasiado longo", { ...validPayload, email: `${"a".repeat(250)}@x.pt` }],
    ["sem consentimento", { ...validPayload, consentimento: false }],
    ["honeypot preenchido", { ...validPayload, website: "spam" }],
  ])("%s devolve 4xx genérico e não cria registos", async (_label, payload) => {
    const response = await POST(createRequest(payload));
    const body = await response.json();

    expect(response.status).toBeGreaterThanOrEqual(400);
    expect(response.status).toBeLessThan(500);
    expect(body).toEqual({ error: "Não foi possível processar o pedido." });
    expect(mocks.createClient).not.toHaveBeenCalled();
  });

  it("cria apenas um lead e ignora campos sensíveis não suportados", async () => {
    const response = await POST(createRequest({
      ...validPayload,
      client_id: "client-existing",
      order_id: "order-existing",
      role: "admin",
    }));
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body).toMatchObject({
      success: true,
      message: "Pedido recebido. Entraremos em contacto no próprio dia útil.",
    });
    expect(mocks.from).toHaveBeenCalledOnce();
    expect(mocks.from).toHaveBeenCalledWith("incoming_leads");
    expect(mocks.insert).toHaveBeenCalledOnce();
    expect(mocks.insert).toHaveBeenCalledWith({
      channel: "landing",
      sender_phone_or_username: "912345678",
      last_message: expect.stringContaining("Nome: Ana Exemplo"),
      status: "new",
    });
  });

  it("devolve uma resposta neutra se não conseguir criar o lead", async () => {
    createTableMocks({ message: "duplicate phone exists" });

    const response = await POST(createRequest(validPayload));
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body).toEqual({ error: "Não foi possível enviar o pedido. Tente novamente." });
    expect(JSON.stringify(body)).not.toContain("duplicate phone");
    expect(mocks.from).toHaveBeenCalledWith("incoming_leads");
    expect(mocks.insert).toHaveBeenCalledOnce();
  });
});
