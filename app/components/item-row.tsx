"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { toggleItem, updateItemText, deleteItem } from "@/app/actions/items";
import { Monogram } from "@/app/components/monogram";
import { spring } from "@/lib/motion";

interface ItemRowProps {
  id: string;
  listId: string;
  text: string;
  isDone: boolean;
  color: string;
  canEdit: boolean;
  adderProfileId?: string | null;
  adderName?: string | null;
  memberCount: number;
}

export function ItemRow({ id, listId, text, isDone, color, canEdit, adderProfileId, adderName, memberCount }: ItemRowProps) {
  const [editing, setEditing] = useState(false);
  const reduced = useReducedMotion();

  const checkboxContent = (
    <motion.div
      className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-2 transition-colors"
      style={{
        borderColor: isDone ? color : "#34313A",
        backgroundColor: isDone ? color : "transparent",
      }}
      animate={reduced ? undefined : { scale: [0.8, 1] }}
      transition={spring}
      key={isDone ? "done" : "undone"}
    >
      {isDone && (
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M2.5 6L5 8.5L9.5 3.5" stroke="#121013" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </motion.div>
  );

  return (
    <div className="group relative flex items-center gap-3 py-2">
      {/* Checkbox */}
      {canEdit ? (
        <form
          action={async (fd) => {
            fd.append("itemId", id);
            fd.append("listId", listId);
            fd.append("isDone", String(isDone));
            await toggleItem(fd);
          }}
        >
          <button type="submit">{checkboxContent}</button>
        </form>
      ) : (
        checkboxContent
      )}

      {/* Text */}
      {editing ? (
        <form
          action={async (fd) => {
            fd.append("itemId", id);
            fd.append("listId", listId);
            await updateItemText(fd);
            setEditing(false);
          }}
          className="flex flex-1 items-center gap-2"
        >
          <input
            name="text"
            defaultValue={text}
            autoFocus
            className="flex-1 bg-transparent text-sm text-foreground outline-none"
            onKeyDown={(e) => {
              if (e.key === "Escape") setEditing(false);
            }}
          />
          <button
            type="submit"
            className="shrink-0 rounded-full bg-surface px-2 py-0.5 text-xs text-muted transition-colors hover:text-foreground"
          >
            save
          </button>
        </form>
      ) : (
        <>
          <span
            className={`flex-1 min-w-0 text-sm ${isDone ? "text-muted line-through" : "text-foreground"}`}
          >
            {text}
          </span>
          {memberCount > 1 && adderProfileId && adderName && (
            <span title={adderName} aria-label={`Added by ${adderName}`}>
              <Monogram profileId={adderProfileId} displayName={adderName} size={24} />
            </span>
          )}
        </>
      )}

      {/* Edit / Delete — absolute overlay, visible on hover/focus-within */}
      {canEdit && !editing && (
        <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center gap-1 rounded-full bg-card pl-2 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
          <motion.button
            onClick={() => setEditing(true)}
            className="rounded-full bg-surface px-2 py-0.5 text-xs text-muted transition-colors hover:text-foreground"
            whileTap={reduced ? undefined : { scale: 0.97 }}
          >
            edit
          </motion.button>
          <form
            action={async (fd) => {
              fd.append("itemId", id);
              fd.append("listId", listId);
              await deleteItem(fd);
            }}
          >
            <motion.button
              type="submit"
              className="rounded-full bg-surface px-2 py-0.5 text-xs text-muted transition-colors hover:text-red-400"
              whileTap={reduced ? undefined : { scale: 0.97 }}
            >
              delete
            </motion.button>
          </form>
        </div>
      )}
    </div>
  );
}
