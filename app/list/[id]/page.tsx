import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PRESETS, type PresetKey } from "@/lib/colors";
import { ItemRow } from "@/app/components/item-row";
import { AddItemForm } from "@/app/components/add-item-form";
import { ProgressBar } from "@/app/components/progress-bar";
import { ShareButton } from "@/app/components/share-button";
import { PageTransition } from "@/app/components/page-transition";
import {
  AnimatedListContent,
  AnimatedMasthead,
  AnimatedItem,
  AnimatedItemList,
} from "@/app/components/animated-list-content";

export default async function ListPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Check membership + get role
  const { data: membership } = await supabase
    .from("list_members")
    .select("role")
    .eq("list_id", id)
    .eq("user_id", user.id)
    .single();

  if (!membership) notFound();

  const canEdit = membership.role === "owner" || membership.role === "editor";

  // Fetch list
  const { data: list } = await supabase
    .from("lists")
    .select("id, title, color_preset, occasion, share_token")
    .eq("id", id)
    .single();

  if (!list) notFound();

  const preset = PRESETS[(list.color_preset as PresetKey) ?? "pink"] ?? PRESETS.pink;

  // Fetch items ordered by position
  // Try with added_by; fall back without it if the column doesn't exist yet
  let items: { id: string; text: string; is_done: boolean; done_by: string | null; position: number; added_by?: string | null }[] | null = null;
  const { data: itemsWithAdder, error: itemsErr } = await supabase
    .from("items")
    .select("id, text, is_done, done_by, position, added_by")
    .eq("list_id", id)
    .order("position", { ascending: true });
  if (itemsErr) {
    const { data: itemsFallback } = await supabase
      .from("items")
      .select("id, text, is_done, done_by, position")
      .eq("list_id", id)
      .order("position", { ascending: true });
    items = (itemsFallback ?? []).map((i) => ({ ...i, added_by: null }));
  } else {
    items = itemsWithAdder;
  }

  // Member count (drives whether adder avatars show)
  const { count: memberCount } = await supabase
    .from("list_members")
    .select("id", { count: "exact", head: true })
    .eq("list_id", id);

  // Batch-fetch adder profiles
  const adderIds = [...new Set((items ?? []).map((i) => i.added_by).filter(Boolean))] as string[];
  let adderMap: Record<string, string> = {};
  if (adderIds.length > 0) {
    const { data: profilesWithEmail, error: profileErr } = await supabase
      .from("profiles")
      .select("id, display_name, email")
      .in("id", adderIds);
    function firstNameFrom(displayName: string | null, email: string | null): string {
      const raw = displayName || email;
      if (!raw) return "?";
      const local = raw.split("@")[0];
      return local.split(/[\s.]/)[0];
    }

    if (!profileErr && profilesWithEmail) {
      for (const p of profilesWithEmail) {
        adderMap[p.id] = firstNameFrom(p.display_name, p.email);
      }
    } else {
      const { data: profilesFallback } = await supabase
        .from("profiles")
        .select("id, display_name")
        .in("id", adderIds);
      for (const p of profilesFallback ?? []) {
        adderMap[p.id] = firstNameFrom(p.display_name, null);
      }
    }
  }

  const allItems = (items ?? []).map((item) => ({
    ...item,
    adderProfileId: item.added_by ?? null,
    adderName: item.added_by ? (adderMap[item.added_by] ?? null) : null,
  }));
  const doneCount = allItems.filter((i) => i.is_done).length;

  return (
    <PageTransition>
    <div className="min-h-screen bg-canvas px-4 pb-16 pt-8 sm:px-8">
      <div className="mx-auto max-w-2xl">
        {/* Back link */}
        <Link
          href="/"
          className="mb-6 inline-block rounded-full bg-surface px-3 py-1 text-xs text-muted transition-colors hover:text-foreground"
        >
          ← back
        </Link>

        {/* Masthead block */}
        <AnimatedMasthead
          className="overflow-hidden rounded-t-[18px] px-[22px] pb-5 pt-6"
          style={{ backgroundColor: preset.bg }}
        >
          <h1
            className="font-display text-3xl font-bold lowercase sm:text-4xl"
            style={{
              color: preset.text,
              letterSpacing: "-0.045em",
              lineHeight: "0.88",
            }}
          >
            {list.title}
          </h1>
          <div className="mt-3 flex items-center gap-2">
            {list.occasion && (
              <span
                className="inline-block rounded-full px-3 py-1 font-display text-xs font-semibold lowercase"
                style={{
                  backgroundColor: preset.text,
                  color: preset.bg,
                  letterSpacing: "-0.01em",
                }}
              >
                {list.occasion}
              </span>
            )}
            {canEdit && list.share_token && (
              <ShareButton shareToken={list.share_token} />
            )}
          </div>
        </AnimatedMasthead>

        {/* Items card body */}
        <div className="rounded-b-[18px] border-x-[0.5px] border-b-[0.5px] border-card-border bg-card px-[22px] pb-6 pt-5">
          <AnimatedListContent>
            {/* Progress */}
            {allItems.length > 0 && (
              <AnimatedItem itemKey="progress" className="mb-5">
                <ProgressBar
                  done={doneCount}
                  total={allItems.length}
                  color={preset.bg}
                />
              </AnimatedItem>
            )}

            {/* Item list */}
            <AnimatedItemList>
              {allItems.map((item) => (
                <AnimatedItem
                  key={item.id}
                  itemKey={item.id}
                  className="border-b border-card-border last:border-b-0"
                >
                  <ItemRow
                    id={item.id}
                    listId={id}
                    text={item.text}
                    isDone={item.is_done}
                    color={preset.bg}
                    canEdit={canEdit}
                    adderProfileId={item.adderProfileId}
                    adderName={item.adderName}
                    memberCount={memberCount ?? 1}
                  />
                </AnimatedItem>
              ))}
            </AnimatedItemList>

            {/* Empty state */}
            {allItems.length === 0 && (
              <AnimatedItem itemKey="empty">
                <p className="py-8 text-center text-sm text-muted/60">
                  no items yet — add one below
                </p>
              </AnimatedItem>
            )}

            {/* Add item */}
            {canEdit && (
              <AnimatedItem itemKey="add-form" className="mt-4 border-t border-card-border pt-4">
                <AddItemForm listId={id} />
              </AnimatedItem>
            )}
          </AnimatedListContent>
        </div>
      </div>
    </div>
    </PageTransition>
  );
}
