import type { Metadata } from "next";
import { currentAdmin } from "@/lib/auth";
import { listSubmissions, readData } from "@/lib/github";
import { TriangleAlertIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import Dashboard from "./Dashboard";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  state: "Sign-in expired or was tampered with. Try again.",
  github: "GitHub didn't complete the sign-in. Try again.",
  denied: "That GitHub account isn't on the admin list.",
};

export default async function Admin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const who = await currentAdmin();
  if (!who) {
    const { error } = await searchParams;
    return (
      <div className="mx-auto grid w-full max-w-md justify-items-center px-5 py-32 text-center">
        <h1 className="text-4xl font-bold tracking-tight">Admin</h1>
        <p className="mt-4 mb-8 text-muted-foreground">Sign in with an approved GitHub account to edit the list.</p>
        {error && (
          <Alert variant="destructive" role="alert" className="mb-6 text-left">
            <TriangleAlertIcon />
            <AlertDescription>{ERRORS[error] ?? "Sign-in failed."}</AlertDescription>
          </Alert>
        )}
        <Button size="lg" className="h-11 px-5 text-base" nativeButton={false} render={<a href="/api/auth/login" />}>
          <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z" /></svg>
          Sign in with GitHub
        </Button>
      </div>
    );
  }
  const [{ data, sha }, submissions] = await Promise.all([readData(), listSubmissions().catch(() => [])]);
  return <Dashboard initial={data} sha={sha} submissions={submissions} who={who} />;
}
