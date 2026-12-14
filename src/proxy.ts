import { NextResponse } from "next/server";
import { auth } from "@/auth";

// Pages need the allowed owner's session; API routes check it themselves and answer 401.
export default auth((req) => {
  const email = req.auth?.user?.email;
  if (!email || email !== process.env.ALLOWED_EMAIL) return NextResponse.redirect(new URL("/signin", req.nextUrl));
});

export const config = {
  matcher: ["/((?!signin|api/|_next/|favicon.ico|tiny-voca/|words).*)"],
};
