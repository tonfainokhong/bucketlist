# Bucket List Webapp — v1 Build Plan

A spec written to be fed to Claude Code in stages. Build in the order below. Do not skip ahead; each phase leaves you with something that runs.

---

## 0. The product in one sentence

Occasion-based bucket lists ("Sophomore Year," "Dates When We're Back," "Rave 2026") that you create while logged in and share by link, where anyone you add can check items off together. Minimal, fast, aesthetic.

### What v1 is NOT
No photos, no notes, no templates, no reactions, no maps, no AI, no themes. Those are Phase 2. You picked tightest-possible scope and that is the right call for a first real Claude Code project. Lock it.

---

## 1. Scope lock (the only features that exist in v1)

1. Sign up / log in (email + password via Supabase Auth).
2. Create a list with a title and an optional emoji/occasion label.
3. Add, edit, delete items in a list.
4. Check an item off / uncheck it. Show progress (e.g. 4/10 done).
5. See all your lists on a dashboard.
6. Share a list via link. Opening the link, if logged in, adds you as an editor.
7. Roles: owner (full control + delete list), editor (add/check/edit items), viewer (read-only). v1 share link grants editor by default; viewer is a toggle the owner can set later in Phase 2, so build the column now but default everyone to editor.

That's it. If a feature isn't on this list, the answer to "should I add it" is "Phase 2."

---

## 2. Tech stack (chosen for "actually functional," not trendy)

- **Next.js (App Router) + TypeScript** — one repo, frontend and backend together.
- **Supabase** — Postgres database, Auth, and Row Level Security. This is what makes sharing safe without you writing an auth server.
- **Tailwind CSS** — fast, and the only realistic way to hit "minimal + aesthetic" quickly.
- **Vercel** — one-command deploy, free tier, made by the Next.js team.

Why this stack: Supabase's Row Level Security (RLS) lets the *database itself* enforce who can see and edit each list. That is the single most important thing for a sharing app, and it's where homemade auth usually breaks. Note from current Supabase docs: the old `anon`/`service_role` API keys are being deprecated by end of 2026 in favor of publishable (`sb_publishable_...`) and secret (`sb_secret_...`) keys, so use the new key names when Claude Code sets up the client.

Skip for v1: real-time sync (Supabase Realtime). "Refresh to see changes" is fine for a first version and real-time is the #1 source of subtle bugs. It's a clean Phase 2 add.

---

## 3. Data model

Four tables. This schema is the backbone; get it right before any UI.

**profiles** (mirrors Supabase auth.users)
- `id` uuid (PK, = auth.users.id)
- `display_name` text
- `created_at` timestamptz

**lists**
- `id` uuid (PK, default gen_random_uuid())
- `owner_id` uuid (FK -> profiles.id)
- `title` text not null
- `occasion` text (the emoji/label, nullable)
- `share_token` uuid (default gen_random_uuid(), unique) — the secret in the share URL
- `created_at` timestamptz

**list_members** (who can access a list, and how)
- `id` uuid (PK)
- `list_id` uuid (FK -> lists.id, on delete cascade)
- `user_id` uuid (FK -> profiles.id)
- `role` text check (role in ('owner','editor','viewer'))
- unique (list_id, user_id)

**items**
- `id` uuid (PK)
- `list_id` uuid (FK -> lists.id, on delete cascade)
- `text` text not null
- `is_done` boolean default false
- `done_by` uuid (FK -> profiles.id, nullable)
- `position` int (for ordering)
- `created_at` timestamptz

The `list_members` table is the heart of sharing. Access is never "do you own it," it's "are you a row in list_members for this list." The owner is just a member with role='owner'.

---

## 4. Security — the part that's usually broken

Enable **Row Level Security on every table.** Without this, anyone who finds your API URL can read every list in the database. With it, the rules below are enforced by Postgres no matter what the frontend does.

Policies to give Claude Code, in plain English (it will translate to SQL):

- **lists**: a user can SELECT a list only if they have a row in `list_members` for it. Only the owner can UPDATE or DELETE the list.
- **items**: a user can SELECT items only if they're a member of the item's list. They can INSERT/UPDATE if their role is 'owner' or 'editor'. Viewers cannot write.
- **list_members**: a user can SELECT rows for lists they belong to. Only the owner can INSERT new members... EXCEPT the join-by-share-link flow (below), which needs its own carefully scoped path.
- **profiles**: a user can read any profile (needed to show "done by Jane") but update only their own.

**The share-link join flow** is the one piece that needs care. When someone opens `/share/[share_token]`:
1. They must be logged in (your rule). If not, send to login, then back.
2. A server action looks up the list by `share_token`.
3. If found and they're not already a member, insert a `list_members` row with role='editor'.
4. Redirect to the list.

This insert must run as a server action (a trusted server-side function), NOT a raw client insert, because clients aren't allowed to add themselves to arbitrary lists. The server action validates the token first, then inserts. Tell Claude Code exactly this; it's the most likely thing to get done insecurely.

---

## 5. Screens (keep it to five)

1. **/login** — email + password, sign up / sign in toggle.
2. **/** (dashboard) — grid of your lists with progress bars, "New list" button.
3. **/list/[id]** — the list: title, items with checkboxes, add-item input, share button (copies link). Edit/delete on hover.
4. **/share/[share_token]** — invisible; runs the join flow and redirects.
5. **/account** — display name, sign out. Minimal.

Design direction for the aesthetic bar: lots of whitespace, one accent color, one nice font pairing (a characterful display font for titles, a clean sans for body), checkboxes that feel satisfying to tick. Tell Claude Code to read the frontend-design skill and avoid default-template look. Minimal does not mean boring; it means nothing on screen that isn't earning its place.

---

## 6. Build phases for Claude Code

Run these as separate sessions. After each, confirm it runs before moving on. This is how you stay "bulletproof" — you're never debugging six things at once.

**Phase A — Skeleton that runs**
Prompt CC to: scaffold a Next.js + TypeScript + Tailwind app with App Router; install `@supabase/supabase-js` and `@supabase/ssr`; set up the Supabase client helpers for both server and client components using the new publishable/secret key names; create a `.env.local` with placeholders. Acceptance: `npm run dev` shows a styled placeholder page.

**Phase B — Database + auth**
Give CC the schema (section 3) and RLS policies (section 4) as SQL to run in the Supabase SQL editor. Then build /login with sign up + sign in, and a profiles row that auto-creates on signup (Supabase trigger). Acceptance: you can create an account, log in, log out, and see your profile row in the Supabase dashboard.

**Phase C — Lists CRUD (no sharing yet)**
Dashboard lists your lists; create/rename/delete a list; the owner gets a list_members row with role='owner' automatically on create. Acceptance: you can make three lists, see them, delete one.

**Phase D — Items**
Add/edit/delete/check items inside a list, with a progress count and ordering. Acceptance: a list with 5 items, check 3, refresh, state persists, progress shows 3/5.

**Phase E — Sharing**
Share button copies `/share/[share_token]`. The server-action join flow (section 4) adds the opener as editor. Test by opening the link in a second browser logged in as a second account. Acceptance: account B opens the link, lands on the list, can check an item, and account A sees it after refresh.

**Phase F — Polish + deploy**
Tighten the design pass, add empty states ("No lists yet"), loading states, and basic error handling. Deploy to Vercel, move env vars into Vercel's dashboard. Acceptance: live URL works from your phone.

---

## 7. How to actually prompt Claude Code (you said "basics")

- **Point it at this file.** Drop this plan in the repo as `PLAN.md` and start sessions with "Read PLAN.md. We're doing Phase C. Don't touch anything outside that scope."
- **One phase per session.** Long sessions drift and it starts editing files you didn't ask about.
- **Make it show you the plan before it writes code** on anything non-trivial: "Before writing, list the files you'll create or change and why."
- **After each phase, ask it to run the app and report errors itself** rather than you copy-pasting. It has a terminal.
- **When something breaks, paste the exact error.** Don't paraphrase. The literal stack trace is the highest-signal thing you can give it.
- **Commit after every working phase** (`git commit`). If a later session breaks things, you can revert. This is your safety net and the single biggest "bulletproof" habit.
- **Never let it put secrets in code.** Keys live in `.env.local` (gitignored) and Vercel env vars. If you ever see an `sb_secret_...` key in a file that isn't `.env.local`, stop and fix it.

---

## 8. Known traps (so you're not surprised)

1. **RLS "infinite recursion" errors.** Policies that reference `list_members` from within a `list_members` policy can loop. If CC hits this, the fix is usually a `SECURITY DEFINER` helper function. Mention it preemptively.
2. **Auth in Server Components.** The `@supabase/ssr` cookie handling is fiddly in the App Router. Use Supabase's current official Next.js setup as the source of truth; don't let CC improvise it.
3. **The share insert running client-side.** Covered in section 4. If CC does it as a client insert it'll either fail RLS or be insecure. Force the server action.
4. **Forgetting to enable RLS at all.** It's off by default on new tables. Verify in the Supabase dashboard that every table shows RLS enabled before you ship.

---

## 9. Phase 2 backlog (write these down, don't build them yet)

Photos + notes per item · occasion templates · viewer-vs-editor toggle in the share UI · reactions / "I'm in" on items · a completed-items memory view · real-time sync · themes · the Triply-style "paste a link, auto-add item" capture. Pull from here only after v1 is live and you've used it for two weeks.
