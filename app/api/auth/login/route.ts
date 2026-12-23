import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { STATE_COOKIE, cookieOpts } from "@/lib/auth";

export function GET(req: NextRequest) {
  const clientId = process.env.GITHUB_CLIENT_ID;
  if (!clientId) return new NextResponse("GITHUB_CLIENT_ID is not configured.", { status: 500 });
  let state = randomBytes(16).toString("hex");
  // Where to go afterwards rides along in the state, which the callback checks against the cookie.
  if (req.nextUrl.searchParams.get("next") === "suggest") {
    const feature = req.nextUrl.searchParams.get("feature") ?? "";
    state += `.suggest.${/^[a-z0-9-]{1,80}$/.test(feature) ? feature : ""}`;
  }
  const url = new URL("https://github.com/login/oauth/authorize");
  // Lets us open the suggestion as them. Admin sign-in only needs to know who they are.
  if (state.includes(".suggest.")) url.searchParams.set("scope", "public_repo");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", `${req.nextUrl.origin}/api/auth/callback`);
  url.searchParams.set("state", state);
  url.searchParams.set("allow_signup", "false");
  const res = NextResponse.redirect(url);
  res.cookies.set(STATE_COOKIE, state, { ...cookieOpts, maxAge: 600 });
  return res;
}
