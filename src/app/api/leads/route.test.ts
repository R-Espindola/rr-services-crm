import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  from: vi.fn(),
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

function createTableMocks({
  existingClients = [],
  recentOrders = [],
}: {
  existingClients?: Array<Record<string, unknown>>;
  recentOrders?: Array<Record<string, unknown>>;
} = {}) {
  const clientInsert = vi.fn<(payload: unknown) => void>();
  const orderInsert = vi.fn<(payload: unknown) => void>();
  const clientUpdate = vi.fn<(payload: unknown) => void>();
  const orderUpdate = vi.fn<(payload: unknown) => void>();

  const clients = {
    select: vi.fn(() => ({
      limit: vi.fn(async () => ({ data: existingClients, error: null })),
    })),
    insert: vi.fn((payload: unknown) => {
      clientInsert(payload);
      return {
        select: vi.fn(() => ({
          single: vi.fn(async () => ({ data: { id: "client-new" }, error: null })),
        })),
      };
    }),
    update: vi.fn((payload: unknown) => ({
      eq: vi.fn(async () => {
        clientUpdate(payload);
        return { error: null };
      }),
    })),
    delete: vi.fn(() => ({
      eq: vi.fn(async () => ({ error: null })),
    })),
  };

  const orders = {
    select: vi.fn(() => ({
      eq: vi.fn(() => ({
        gte: vi.fn(() => ({
          order: vi.fn(() => ({
            limit: vi.fn(async () => ({ data: recentOrders, error: null })),
          })),
        })),
      })),
    })),
    insert: vi.fn((payload: unknown) => {
      orderInsert(payload);
      return Promise.resolve({ error: null });
    }),
    update: vi.fn((payload: unknown) => ({
      eq: vi.fn(async () => {
        orderUpdate(payload);
        return { error: null };
      }),
    })),
  };

  mocks.from.mockImplementation((table: string) => {
    if (table === "clients") return clients;
    if (table === "orders") return orders;
    throw new Error(`Unexpected table: ${table}`);
  });
  mocks.createClient.mockReturnValue({ from: mocks.from });

  return { clients, orders, clientInsert, orderInsert, clientUpdate, orderUpdate };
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

  it("atualiza o pedido duplicado das últimas 24 horas sem criar registos", async () => {
    const recentCreatedAt = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { clientInsert, orderInsert, clientUpdate, orderUpdate } = createTableMocks({
      existingClients: [
        {
          id: "client-existing",
          name: "Ana",
          phone: "912 345 678",
          address: null,
          email: null,
          postal_code: null,
          locality: "Setúbal",
          created_at: recentCreatedAt,
        },
      ],
      recentOrders: [
        { id: "order-existing", client_id: "client-existing", created_at: recentCreatedAt },
      ],
    });

    const response = await POST(createRequest(validPayload));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({ success: true, duplicate: true });
    expect(clientInsert).not.toHaveBeenCalled();
    expect(orderInsert).not.toHaveBeenCalled();
    expect(clientUpdate).toHaveBeenCalledOnce();
    expect(orderUpdate).toHaveBeenCalledOnce();
  });

  it("cria cliente e pedido para um payload válido", async () => {
    const { clientInsert, orderInsert } = createTableMocks();

    const response = await POST(createRequest(validPayload));
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body).toMatchObject({
      success: true,
      message: "Pedido recebido. Entraremos em contacto no próprio dia útil.",
    });
    expect(clientInsert).toHaveBeenCalledOnce();
    expect(orderInsert).toHaveBeenCalledOnce();
    expect(orderInsert).toHaveBeenCalledWith(
      expect.objectContaining({
        total_amount: 0,
        status: "pending",
        requested_plan: "Completo",
        requested_frequency: "Quinzenal",
        rgpd_consent_given_at: expect.any(String),
      }),
    );
  });
});
