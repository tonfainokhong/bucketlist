import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { joinByShareToken } from "@/app/actions/share";

export default async function SharePage({
  params,
}: {
  params: Promise<{ shareToken: string }>;
}) {
  const { shareToken } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/share/${shareToken}`)}`);
  }

  const result = await joinByShareToken(shareToken);

  if ("error" in result) {
    redirect(`/?error=${encodeURIComponent(result.error)}`);
  }

  redirect(`/list/${result.listId}`);
}
