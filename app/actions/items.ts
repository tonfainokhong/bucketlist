"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function addItem(formData: FormData) {
  const listId = formData.get("listId") as string;
  const text = (formData.get("text") as string)?.trim();

  if (!text || !listId) return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: maxRow } = await supabase
    .from("items")
    .select("position")
    .eq("list_id", listId)
    .order("position", { ascending: false })
    .limit(1)
    .single();

  const nextPosition = (maxRow?.position ?? -1) + 1;

  await supabase
    .from("items")
    .insert({ list_id: listId, text, position: nextPosition, added_by: user.id });

  revalidatePath(`/list/${listId}`);
}

export async function toggleItem(formData: FormData) {
  const itemId = formData.get("itemId") as string;
  const listId = formData.get("listId") as string;
  const isDone = formData.get("isDone") === "true";

  if (!itemId || !listId) return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await supabase
    .from("items")
    .update({
      is_done: !isDone,
      done_by: !isDone ? user.id : null,
    })
    .eq("id", itemId);

  revalidatePath(`/list/${listId}`);
}

export async function updateItemText(formData: FormData) {
  const itemId = formData.get("itemId") as string;
  const listId = formData.get("listId") as string;
  const text = (formData.get("text") as string)?.trim();

  if (!itemId || !listId || !text) return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await supabase.from("items").update({ text }).eq("id", itemId);

  revalidatePath(`/list/${listId}`);
}

export async function deleteItem(formData: FormData) {
  const itemId = formData.get("itemId") as string;
  const listId = formData.get("listId") as string;

  if (!itemId || !listId) return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await supabase.from("items").delete().eq("id", itemId);

  revalidatePath(`/list/${listId}`);
}
