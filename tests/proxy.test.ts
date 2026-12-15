import { beforeEach, expect, test, vi } from "vitest";

vi.mock("@/auth", () => ({ auth: (fn: unknown) => fn }));
const { default: proxy } = await import("@/proxy");

type Handler = (req: { auth: unknown; nextUrl: URL }) => Response | undefined;
const run = (auth: unknown) => (proxy as unknown as Handler)({ auth, nextUrl: new URL("http://localhost/item/x") });

beforeEach(() => { process.env.ALLOWED_EMAIL = "owner@example.test"; });

test("no session goes to sign-in", () => {
  expect(run(null)?.headers.get("location")).toBe("http://localhost/signin");
});
test("a session for another email goes to sign-in", () => {
  expect(run({ user: { email: "old@example.test" } })?.headers.get("location")).toBe("http://localhost/signin");
});
test("the allowed owner passes", () => {
  expect(run({ user: { email: "owner@example.test" } })).toBeUndefined();
});
