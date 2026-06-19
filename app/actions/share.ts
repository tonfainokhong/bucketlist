"use server";

import { createClient } from "@/lib/supabase/server";

export async function joinByShareToken(
  shareToken: string,
): Promise<{ listId: string } | { error: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { data, error } = await supabase.rpc("join_list_by_share_token", {
    token: shareToken,
  });

  if (error) {
    return { error: error.message };
  }

  if (!data) {
    return { error: "Invalid share link" };
  }

  return { listId: data };
}
