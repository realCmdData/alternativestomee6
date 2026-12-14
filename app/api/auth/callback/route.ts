import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, STATE_COOKIE, WEEK, cookieOpts, isAllowed, sign } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const back = (error?: string) => {
    const res = NextResponse.redirect(new URL(error ? `/admin?error=${error}` : "/admin", req.url));
    res.cookies.delete(STATE_COOKIE);
    return res;
  };
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  if (!code || !state || state !== req.cookies.get(STATE_COOKIE)?.value) return back("state");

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
  if (!user?.login || !isAllowed(user.login)) return back("denied");

  const res = back();
  res.cookies.set(SESSION_COOKIE, sign(user.login), { ...cookieOpts, maxAge: WEEK });
  return res;
}
