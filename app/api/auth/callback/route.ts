import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, STATE_COOKIE, SUGGESTER_COOKIE, WEEK, cookieOpts, isAllowed, sign } from "@/lib/auth";

const HOUR = 60 * 60;

export async function GET(req: NextRequest) {
  const expected = req.cookies.get(STATE_COOKIE)?.value;
  const [, next, feature] = expected?.split(".") ?? [];
  const suggesting = next === "suggest";
  const back = (error?: string) => {
    const url = new URL(suggesting ? "/suggest" : "/admin", req.url);
    if (feature) url.searchParams.set("feature", feature);
    if (error) url.searchParams.set("error", error);
    const res = NextResponse.redirect(url);
    res.cookies.delete(STATE_COOKIE);
    return res;
  };
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  if (!code || !state || state !== expected) return back("state");

  const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: `${req.nextUrl.origin}/api/auth/callback`,
    }),
  });
  const { access_token } = await tokenRes.json();
  if (!access_token) return back("github");

  const user = await fetch("https://api.github.com/user", {
    headers: { Authorization: `Bearer ${access_token}`, Accept: "application/vnd.github+json" },
  }).then((r) => r.json());
  // The GitHub token is only used to learn who signed in; it is not stored.
  if (!user?.login) return back("github");
  if (suggesting) {
    const res = back();
    res.cookies.set(SUGGESTER_COOKIE, sign(SUGGESTER_COOKIE, user.login, HOUR), { ...cookieOpts, maxAge: HOUR });
    return res;
  }
  if (!isAllowed(user.login)) return back("denied");

  const res = back();
  res.cookies.set(SESSION_COOKIE, sign(SESSION_COOKIE, user.login, WEEK), { ...cookieOpts, maxAge: WEEK });
  return res;
}
