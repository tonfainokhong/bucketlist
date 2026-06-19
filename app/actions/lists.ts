"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PRESET_KEYS, type PresetKey } from "@/lib/colors";

export async function createList(formData: FormData) {
  const title = (formData.get("title") as string)?.trim();
  const color = formData.get("color") as string;
  const occasion = (formData.get("occasion") as string)?.trim() || null;

  if (!title) redirect("/?error=Title+is+required");
  if (!PRESET_KEYS.includes(color as PresetKey)) redirect("/?error=Invalid+color");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const listId = crypto.randomUUID();

  const { error: listErr } = await supabase
    .from("lists")
    .insert({ id: listId, title, color_preset: color, occasion, owner_id: user.id });

  if (listErr) redirect(`/?error=${encodeURIComponent(listErr.message)}`);

  const { error: memberErr } = await supabase
    .from("list_members")
    .insert({ list_id: listId, user_id: user.id, role: "owner" });

  if (memberErr) redirect(`/?error=${encodeURIComponent(memberErr.message)}`);

  revalidatePath("/");
}

export async function renameList(formData: FormData) {
  const listId = formData.get("listId") as string;
  const title = (formData.get("title") as string)?.trim();

  if (!title) return;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await supabase
    .from("lists")
    .update({ title })
    .eq("id", listId)
    .eq("owner_id", user.id);

  revalidatePath("/");
}

export async function deleteList(formData: FormData) {
  const listId = formData.get("listId") as string;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await supabase
    .from("lists")
    .delete()
    .eq("id", listId)
    .eq("owner_id", user.id);

  revalidatePath("/");
}
