"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { PRESETS, type PresetKey } from "@/lib/colors";
import { renameList, deleteList } from "@/app/actions/lists";
import { spring } from "@/lib/motion";

interface ListCardProps {
  id: string;
  title: string;
  colorPreset: PresetKey;
  occasion: string | null;
  isOwner: boolean;
  memberCount: number;
}

export function ListCard({ id, title, colorPreset, occasion, isOwner, memberCount }: ListCardProps) {
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const preset = PRESETS[colorPreset] ?? PRESETS.pink;

  const mastheadStyle = { backgroundColor: preset.bg };
  const mastheadClass = "relative block px-[22px] pb-5 pt-5";

  const pills = (
    <div className="mt-3 flex items-center justify-between">
      {occasion ? (
        <span
          className="inline-block rounded-full px-3 py-1 font-display text-xs font-semibold lowercase"
          style={{
            backgroundColor: preset.text,
            color: preset.bg,
            letterSpacing: "-0.01em",
          }}
        >
          {occasion}
        </span>
      ) : (
        <span />
      )}
      {memberCount > 1 && (
        <span
          className="inline-block rounded-full px-3 py-1 font-display text-xs font-semibold lowercase"
          style={{
            backgroundColor: preset.text,
            color: preset.bg,
            letterSpacing: "-0.01em",
          }}
        >
          shared · {memberCount}
        </span>
      )}
    </div>
  );

  const reduced = useReducedMotion();

  return (
    <motion.div
      className="group relative overflow-hidden rounded-[18px] border-[0.5px] border-card-border bg-card"
      whileHover={reduced ? undefined : { scale: 1.02, y: -2 }}
      whileTap={reduced ? undefined : { scale: 0.97 }}
      transition={spring}
    >
      {editing ? (
        <div className={mastheadClass} style={mastheadStyle}>
          <form
            action={async (fd) => {
              fd.append("listId", id);
              await renameList(fd);
              setEditing(false);
            }}
            className="flex items-end gap-2"
          >
            <input
              name="title"
              defaultValue={title}
              autoFocus
              className="w-full bg-transparent font-display text-2xl font-bold lowercase outline-none placeholder:opacity-40 sm:text-3xl"
              style={{
                color: preset.text,
                letterSpacing: "-0.045em",
                lineHeight: "0.88",
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") setEditing(false);
              }}
            />
            <button
              type="submit"
              className="shrink-0 rounded-full px-3 py-1 text-xs font-semibold"
              style={{ backgroundColor: preset.text, color: preset.bg }}
            >
              save
            </button>
          </form>
          {pills}
        </div>
      ) : (
        <Link href={`/list/${id}`} className={mastheadClass} style={mastheadStyle}>
          <h2
            className="font-display text-2xl font-bold lowercase sm:text-3xl"
            style={{
              color: preset.text,
              letterSpacing: "-0.045em",
              lineHeight: "0.88",
            }}
          >
            {title}
          </h2>
          {pills}
        </Link>
      )}

      {/* Owner actions — visible on hover */}
      {isOwner && !editing && (
        <div className="flex items-center gap-2 px-[22px] py-3 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            onClick={() => setEditing(true)}
            className="rounded-full bg-surface px-3 py-1 text-xs text-muted transition-colors hover:text-foreground"
          >
            rename
          </button>
          {confirmDelete ? (
            <form action={async (fd) => {
              fd.append("listId", id);
              await deleteList(fd);
            }}>
              <button
                type="submit"
                className="rounded-full bg-red-500/15 px-3 py-1 text-xs text-red-400 transition-colors hover:bg-red-500/25"
              >
                confirm delete
              </button>
            </form>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className="rounded-full bg-surface px-3 py-1 text-xs text-muted transition-colors hover:text-red-400"
            >
              delete
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
}
