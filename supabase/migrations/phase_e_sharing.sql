-- ================================================================
-- Phase E: Share-link join
-- ================================================================
--
-- HOW TO RUN:
--   1. Go to your Supabase project dashboard
--   2. Click "SQL Editor" in the left sidebar
--   3. Click "+ New query"
--   4. Paste this ENTIRE file
--   5. Click "Run" (the green play button)
--   6. You should see "Success. No rows returned." — that means it worked.
--
-- WHAT THIS DOES:
--   - Creates a Postgres function called join_list_by_share_token
--   - This function is the ONLY way a user can add themselves to a list
--   - It validates the share_token before inserting, so you can't join
--     a list you don't have the link for
--   - It also tightens the list_members INSERT policy so that direct
--     client-side inserts are blocked (only owners can insert directly;
--     everyone else must go through this function)
--
-- SAFE TO RE-RUN: Yes — uses "create or replace" and "if exists" so
-- running it twice won't break anything.
-- ================================================================


-- ----------------------------------------------------------------
-- STEP 1: Create the join function
-- ----------------------------------------------------------------
-- This runs with elevated privileges (SECURITY DEFINER) so it can
-- insert into list_members even though normal RLS blocks self-inserts.
-- It's safe because the function validates the share_token first.

create or replace function join_list_by_share_token(token uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_list_id uuid;
  v_user_id uuid;
begin
  -- Who is calling this?
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  -- Find the list that matches this share_token
  select id into v_list_id
  from public.lists
  where share_token = token;

  -- If no list has this token, return null (the app shows an error)
  if v_list_id is null then
    return null;
  end if;

  -- Add the user as an editor (skip if they're already a member)
  insert into public.list_members (id, list_id, user_id, role)
  values (gen_random_uuid(), v_list_id, v_user_id, 'editor')
  on conflict (list_id, user_id) do nothing;

  -- Return the list id so the app can redirect to it
  return v_list_id;
end;
$$;


-- ----------------------------------------------------------------
-- STEP 2: Lock down the list_members INSERT policy
-- ----------------------------------------------------------------
-- Drop any existing INSERT policy that might be too permissive
-- (e.g. one that lets any user insert rows where user_id = auth.uid()).
-- Then create a strict one: only the list owner can do direct inserts.
--
-- The share-token join still works because join_list_by_share_token
-- is SECURITY DEFINER — it bypasses RLS entirely.

drop policy if exists "list_members_insert" on list_members;
drop policy if exists "Users can insert their own memberships" on list_members;
drop policy if exists "list_members_insert_policy" on list_members;

create policy "list_members_insert" on list_members
  for insert with check (
    -- You can insert a row if:
    --   a) you are the owner of that list, OR
    --   b) you are inserting yourself as owner of a NEW list
    --      (this covers the createList flow where owner_id = auth.uid())
    user_id = auth.uid()
    and (
      -- Case 1: You're creating a new list (inserting yourself as owner)
      role = 'owner'
      and exists (
        select 1 from public.lists
        where lists.id = list_members.list_id
          and lists.owner_id = auth.uid()
      )
      -- Case 2: You're already the owner and adding someone else
      or exists (
        select 1 from public.list_members existing
        where existing.list_id = list_members.list_id
          and existing.user_id = auth.uid()
          and existing.role = 'owner'
      )
    )
  );


-- ----------------------------------------------------------------
-- DONE! You can verify it worked by running this query:
-- ----------------------------------------------------------------
--   select proname from pg_proc where proname = 'join_list_by_share_token';
--   -- Should return 1 row.
--
--   select policyname from pg_policies where tablename = 'list_members' and cmd = 'INSERT';
--   -- Should show "list_members_insert".
-- ----------------------------------------------------------------
