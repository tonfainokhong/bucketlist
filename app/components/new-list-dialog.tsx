"use client";

import { useState } from "react";
import { PRESETS, PRESET_KEYS, type PresetKey } from "@/lib/colors";
import { createList } from "@/app/actions/lists";

export function NewListDialog() {
  const [open, setOpen] = useState(false);
  const [color, setColor] = useState<PresetKey>("pink");

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="rounded-full bg-surface px-5 py-2.5 font-display text-sm font-semibold lowercase text-foreground transition-colors hover:bg-card-border"
        style={{ letterSpacing: "-0.01em" }}
      >
        + new list
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-md rounded-[18px] border-[0.5px] border-card-border bg-card p-6">
        <h2
          className="font-display text-2xl font-bold lowercase text-foreground"
          style={{ letterSpacing: "-0.045em", lineHeight: "0.88" }}
        >
          new list
        </h2>

        <form
          action={async (fd) => {
            fd.append("color", color);
            await createList(fd);
            setOpen(false);
          }}
          className="mt-6 space-y-5"
        >
          <div>
            <label htmlFor="title" className="block text-xs font-medium uppercase tracking-wider text-muted">
              Title
            </label>
            <input
              id="title"
              name="title"
              type="text"
              required
              autoFocus
              className="mt-1.5 w-full rounded-xl border border-card-border bg-surface px-4 py-3 text-sm text-foreground placeholder-muted/50 outline-none transition-colors focus:border-pink"
              placeholder="sophomore year bucket list"
            />
          </div>

          <div>
            <label htmlFor="occasion" className="block text-xs font-medium uppercase tracking-wider text-muted">
              Occasion (optional)
            </label>
            <input
              id="occasion"
              name="occasion"
              type="text"
              className="mt-1.5 w-full rounded-xl border border-card-border bg-surface px-4 py-3 text-sm text-foreground placeholder-muted/50 outline-none transition-colors focus:border-pink"
              placeholder="🎓 graduation"
            />
          </div>

          <div>
            <span className="block text-xs font-medium uppercase tracking-wider text-muted">
              Color
            </span>
            <div className="mt-2 flex gap-3">
              {PRESET_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setColor(key)}
                  className="h-9 w-9 rounded-full transition-transform"
                  style={{
                    backgroundColor: PRESETS[key].bg,
                    outline: color === key ? `2px solid ${PRESETS[key].bg}` : "2px solid transparent",
                    outlineOffset: "3px",
                    transform: color === key ? "scale(1.1)" : "scale(1)",
                  }}
                  aria-label={key}
                />
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 rounded-xl py-3 text-sm font-semibold transition-opacity hover:opacity-90"
              style={{ backgroundColor: PRESETS[color].bg, color: PRESETS[color].text }}
            >
              create
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-xl border border-card-border bg-surface px-5 py-3 text-sm text-muted transition-colors hover:text-foreground"
            >
              cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
