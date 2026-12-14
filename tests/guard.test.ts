import { expect, test, vi } from "vitest";

vi.mock("@/auth", () => ({ auth: async () => null }));

const routes = import.meta.glob("../src/app/api/**/route.ts");
const METHODS = ["GET", "POST", "PATCH", "PUT", "DELETE"] as const;

test("found the API route files", () => {
  const own = Object.keys(routes).filter((p) => !p.includes("/api/auth/"));
  expect(own.length).toBeGreaterThanOrEqual(4);
});

test("every endpoint refuses a request with no session", async () => {
  let checked = 0;
  for (const [path, load] of Object.entries(routes)) {
    if (path.includes("/api/auth/")) continue;
    const mod = (await load()) as Record<string, unknown>;
    for (const m of METHODS) {
      const handler = mod[m] as ((req: Request, ctx: unknown) => Promise<Response>) | undefined;
      if (!handler) continue;
      const req = new Request("http://localhost/api/x", {
        method: m, body: m === "GET" ? undefined : "{}", headers: { "content-type": "application/json" },
      });
      const res = await handler(req, { params: Promise.resolve({ id: "x" }) });
      expect(res.status, `${m} ${path}`).toBe(401);
      checked++;
    }
  }
  expect(checked).toBeGreaterThanOrEqual(4);
});
