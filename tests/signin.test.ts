import { expect, test, vi } from "vitest";
import { renderToString } from "react-dom/server";

vi.mock("@/auth", () => ({ signIn: vi.fn() }));
const { default: SignIn } = await import("@/app/signin/page");

const html = async (error?: string) =>
  renderToString(await SignIn({ searchParams: Promise.resolve(error ? { error } : {}) } as never));

test("a refused account is told so", async () => {
  expect(await html("AccessDenied")).toContain("This account is not allowed.");
});
test("other sign-in errors do not blame the account", async () => {
  const page = await html("Configuration");
  expect(page).not.toContain("not allowed");
  expect(page).toContain("Sign-in failed");
});
