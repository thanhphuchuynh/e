import { signIn } from "@/auth";

export default async function SignIn({ searchParams }: PageProps<"/signin">) {
  const { error } = await searchParams;
  return (
    <main className="enter" style={{ minHeight: "100dvh", display: "grid", placeItems: "center" }}>
      <form
        action={async () => {
          "use server";
          await signIn("google", { redirectTo: "/" });
        }}
        style={{ textAlign: "center" }}
      >
        <div style={{ fontSize: 34, marginBottom: 8 }}>tto</div>
        {error && <p style={{ color: "var(--k-red)" }}>This account is not allowed.</p>}
        <button type="submit" style={{ font: "inherit", background: "none", color: "var(--k-acc)", border: "1px solid var(--k-line)", padding: "6px 14px", cursor: "pointer" }}>
          ❯ sign in with google
        </button>
      </form>
    </main>
  );
}
