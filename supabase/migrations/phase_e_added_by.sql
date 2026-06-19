-- ================================================================
-- Phase E add-on: added_by column on items
-- ================================================================
--
-- HOW TO RUN:
--   1. Go to your Supabase project dashboard
--   2. Click "SQL Editor" in the left sidebar
--   3. Click "+ New query"
--   4. Paste this ENTIRE file
--   5. Click "Run" (the green play button)
--   6. You should see "Success. No rows returned."
--
-- WHAT THIS DOES:
--   - Adds an added_by column to the items table (who created the item)
--   - Backfills all existing items with the list owner's profile id
--     so nothing is null
--
-- SAFE TO RE-RUN: Yes — uses IF NOT EXISTS / idempotent update.
-- ================================================================

-- Add the column if it doesn't exist yet
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'items'
      and column_name = 'added_by'
  ) then
    alter table public.items
      add column added_by uuid references public.profiles(id);
  end if;
end
$$;

-- Backfill existing items: set added_by to the list owner's user id
update public.items
set added_by = (
  select lm.user_id
  from public.list_members lm
  where lm.list_id = items.list_id
    and lm.role = 'owner'
  limit 1
)
where added_by is null;
