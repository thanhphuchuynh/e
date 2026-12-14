import { NextResponse } from "next/server";
import { auth } from "@/auth";

// Pages need a session; API routes check it themselves and answer 401.
export default auth((req) => {
  if (!req.auth) return NextResponse.redirect(new URL("/signin", req.nextUrl));
});

export const config = {
  matcher: ["/((?!signin|api/|_next/|favicon.ico|tiny-voca/|words).*)"],
};
