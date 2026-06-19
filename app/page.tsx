import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./login/actions";

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6">
      <h1
        className="font-display text-5xl font-bold lowercase text-foreground"
        style={{ letterSpacing: "-0.045em", lineHeight: "0.88" }}
      >
        your lists
      </h1>
      <p className="mt-4 text-sm text-muted">
        signed in as {user.email}
      </p>
      <form action={signOut} className="mt-8">
        <button
          type="submit"
          className="rounded-xl border border-card-border bg-surface px-6 py-2.5 text-sm text-foreground transition-colors hover:border-pink"
        >
          sign out
        </button>
      </form>
      <p className="mt-16 text-xs text-muted/50">
        Phase B — auth works. Dashboard comes in Phase C.
      </p>
    </div>
  );
}
