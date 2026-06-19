# Bucket List App

Occasion-based bucket lists shared by link. Everyone logs in. Share link adds the opener to a list as an editor. Minimal, fast, aesthetic.

## Tech stack
- Next.js (App Router) + TypeScript
- Supabase (Postgres, Auth, Row Level Security)
- Tailwind CSS
- Deploy: Vercel
- Supabase keys: use NEW names (sb_publishable_..., sb_secret_...). Do not use legacy anon/service_role.

## Commands
- Dev: npm run dev
- Build: npm run build
- Lint: npm run lint

## Workflow rules
- Read PLAN.md before starting any phase. Work ONLY on the phase I name.
- Before writing code, list the files you'll create or change and why. Wait for my go.
- After finishing, run the app/build yourself and report errors before telling me it's done.
- Never put secrets in code. Keys live in .env.local (gitignored) and Vercel env vars only.
- Do not add features outside the current phase. If tempted, note it and move on.

## Security (non-negotiable)
- RLS enabled on every table. Verify it's on before considering a DB phase done.
- The share-link join (adding a user to a list) runs as a SERVER ACTION that validates
  the share_token first. Never a raw client-side insert.

## Architecture facts
- Access is determined by rows in list_members, never by "ownership" checks in app code.
- Owner is just a list_members row with role='owner'.
- Roles: owner, editor, viewer. v1 share grants editor.

## Design system — "block masthead" identity (dark only, v1)

### Core idea
Every list is a card with a solid-color MASTHEAD block at top, in chunky lowercase.
The block color is per-list (chosen from a fixed preset). Same near-black canvas,
same type, same round checks everywhere — only the block color changes. A wall of
lists reads as one app, but each list has its own face. This block + chunky lowercase
is the signature; never replace it with a plain text header.

### Type
- Headlines / mastheads / list titles: Clash Display, weight 700, lowercase always,
  letter-spacing -0.045em, line-height 0.88. (Self-host or load from Fontshare.)
- Everything else (items, labels, UI): Inter or Geist, normal case for item text.
- Pills, progress labels, metadata: Clash Display 600, lowercase, letter-spacing -0.01em.

### Color
- Canvas / cards: #121013 (warm near-black). Card border: 0.5px #2A2730. Inner surfaces (pills, tracks): #26222B.
- Primary text: #F4EFF1. Muted: #6A656E.
- Checkmark/icon on a colored block: always near-black #121013, never white.
- Completed item check fill = that list's block color. Progress bar fill = block color.

### Fixed preset block palette (the only choices a user gets)
- pink   #F2A9C0   (text on it: #121013)
- mint   #A9D9C4   (text: #0E1A14)
- butter #F5C97A   (text: #1A1408)
- lilac  #C9B8F0   (text: #160E2A)
- coral  #F5A38C   (text: #2A1108)
- sky    #9EC9E8   (text: #081A2A)
Store the chosen preset key on the list; never free-form hex.

### Shapes & rules
- Card radius 18px; small/dashboard cards 14px. Pills fully round (radius 20px).
- Checkboxes: 22px circles. Unchecked = 2px #34313A border. Checked = filled block color + near-black ✓.
- Masthead block: full-bleed top of card, padding 20px 22px, title bottom-left, a "shared · N" pill bottom-right in near-black.
- Strikethrough completed items, color #6A656E.
- No gradients, no glow, no light mode in v1.
