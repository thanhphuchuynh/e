import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

// One allowed Google account (spec 4 and 8.6). Reads AUTH_SECRET, AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET.
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  session: { strategy: "jwt" },
  pages: { signIn: "/signin", error: "/signin" },
  callbacks: {
    signIn: ({ profile }) =>
      !!process.env.ALLOWED_EMAIL && profile?.email === process.env.ALLOWED_EMAIL && profile?.email_verified === true,
  },
});
