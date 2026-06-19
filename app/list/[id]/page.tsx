import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PRESETS, type PresetKey } from "@/lib/colors";
import { ItemRow } from "@/app/components/item-row";
import { AddItemForm } from "@/app/components/add-item-form";
import { ProgressBar } from "@/app/components/progress-bar";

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
    .select("id, title, color_preset, occasion")
    .eq("id", id)
    .single();

  if (!list) notFound();

  const preset = PRESETS[(list.color_preset as PresetKey) ?? "pink"] ?? PRESETS.pink;

  // Fetch items ordered by position
  const { data: items } = await supabase
    .from("items")
    .select("id, text, is_done, done_by, position")
    .eq("list_id", id)
    .order("position", { ascending: true });

  const allItems = items ?? [];
  const doneCount = allItems.filter((i) => i.is_done).length;

  return (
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
        <div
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
          {list.occasion && (
            <span
              className="mt-3 inline-block rounded-full px-3 py-1 font-display text-xs font-semibold lowercase"
              style={{
                backgroundColor: preset.text,
                color: preset.bg,
                letterSpacing: "-0.01em",
              }}
            >
              {list.occasion}
            </span>
          )}
        </div>

        {/* Items card body */}
        <div className="rounded-b-[18px] border-x-[0.5px] border-b-[0.5px] border-card-border bg-card px-[22px] pb-6 pt-5">
          {/* Progress */}
          {allItems.length > 0 && (
            <div className="mb-5">
              <ProgressBar
                done={doneCount}
                total={allItems.length}
                color={preset.bg}
              />
            </div>
          )}

          {/* Item list */}
          <div className="divide-y divide-card-border">
            {allItems.map((item) => (
              <ItemRow
                key={item.id}
                id={item.id}
                listId={id}
                text={item.text}
                isDone={item.is_done}
                color={preset.bg}
                canEdit={canEdit}
              />
            ))}
          </div>

          {/* Empty state */}
          {allItems.length === 0 && (
            <p className="py-8 text-center text-sm text-muted/60">
              no items yet — add one below
            </p>
          )}

          {/* Add item */}
          {canEdit && (
            <div className="mt-4 border-t border-card-border pt-4">
              <AddItemForm listId={id} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
