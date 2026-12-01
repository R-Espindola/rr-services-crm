import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: mocks.createClient,
}));

import { GET as getPayments, POST as postPayments } from "./pagamentos/route";
import { GET as getWhatsApp, POST as postWhatsApp } from "./whatsapp/route";
import { GET as getInstagram, POST as postInstagram } from "./instagran/route";

const routes = [
  ["pagamentos", getPayments, postPayments],
  ["WhatsApp", getWhatsApp, postWhatsApp],
  ["Instagram", getInstagram, postInstagram],
] as const;

describe.each(routes)("%s webhook desativado", (_name, get, post) => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it.each([
    ["GET", get],
    ["POST", post],
  ] as const)("%s devolve 410 sem ler o pedido nem aceder à base de dados", async (method, handler) => {
    const request = new Request("http://localhost/api/webhooks/disabled", {
      method,
      ...(method === "POST" ? { body: '{"payload":"não deve ser lido"}' } : {}),
    });
    const textRead = vi.spyOn(request, "text");
    const jsonRead = vi.spyOn(request, "json");

    const response = await handler(request);

    expect(response.status).toBe(410);
    expect(await response.json()).toEqual({ error: "disabled" });
    expect(textRead).not.toHaveBeenCalled();
    expect(jsonRead).not.toHaveBeenCalled();
    expect(mocks.createClient).not.toHaveBeenCalled();
  });
});
