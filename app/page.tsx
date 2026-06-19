import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./login/actions";
import { ListCard } from "./components/list-card";
import { NewListDialog } from "./components/new-list-dialog";
import { PageTransition } from "./components/page-transition";
import type { PresetKey } from "@/lib/colors";

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: memberships } = await supabase
    .from("list_members")
    .select("role, list_id, lists(id, title, color_preset, occasion)")
    .eq("user_id", user.id);

  const listIds = (memberships ?? []).map((m) => m.list_id);

  let memberCounts: Record<string, number> = {};
  if (listIds.length > 0) {
    const { data: counts } = await supabase
      .from("list_members")
      .select("list_id")
      .in("list_id", listIds);

    if (counts) {
      for (const row of counts) {
        memberCounts[row.list_id] = (memberCounts[row.list_id] ?? 0) + 1;
      }
    }
  }

  const lists = (memberships ?? [])
    .filter((m) => m.lists)
    .map((m) => {
      const list = m.lists as unknown as {
        id: string;
        title: string;
        color_preset: string;
        occasion: string | null;
      };
      return {
        id: list.id,
        title: list.title,
        colorPreset: (list.color_preset ?? "pink") as PresetKey,
        occasion: list.occasion,
        isOwner: m.role === "owner",
        memberCount: memberCounts[list.id] ?? 1,
      };
    });

  return (
    <PageTransition>
    <div className="min-h-screen bg-canvas px-4 pb-16 pt-12 sm:px-8">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="flex items-end justify-between">
          <h1
            className="font-display text-4xl font-bold lowercase text-foreground sm:text-5xl"
            style={{ letterSpacing: "-0.045em", lineHeight: "0.88" }}
          >
            your lists
          </h1>
          <form action={signOut}>
            <button
              type="submit"
              className="rounded-full bg-surface px-4 py-2 text-xs text-muted transition-colors hover:text-foreground"
            >
              sign out
            </button>
          </form>
        </div>

        <div className="mt-8">
          <NewListDialog />
        </div>

        {/* List grid or empty state */}
        {lists.length === 0 ? (
          <div className="mt-24 flex flex-col items-center text-center">
            <p
              className="font-display text-2xl font-bold lowercase text-muted"
              style={{ letterSpacing: "-0.045em", lineHeight: "0.88" }}
            >
              no lists yet
            </p>
            <p className="mt-3 text-sm text-muted/60">
              tap + new list to get started
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {lists.map((list) => (
              <ListCard key={list.id} {...list} />
            ))}
          </div>
        )}
      </div>
    </div>
    </PageTransition>
  );
}
