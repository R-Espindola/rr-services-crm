import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  createSessionClient: vi.fn(),
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: mocks.createClient,
}));

vi.mock("@/lib/supabase-server", () => ({
  createClient: mocks.createSessionClient,
}));

import { POST } from "./route";

describe("POST /api/orcamentos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("devolve 410 sem aceder ao Supabase", async () => {
    const response = await POST();

    expect(response.status).toBe(410);
    expect(await response.json()).toEqual({ error: "unavailable" });
    expect(mocks.createClient).not.toHaveBeenCalled();
    expect(mocks.createSessionClient).not.toHaveBeenCalled();
  });
});
