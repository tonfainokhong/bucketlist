"use client";

import { useState } from "react";
import { toggleItem, updateItemText, deleteItem } from "@/app/actions/items";

interface ItemRowProps {
  id: string;
  listId: string;
  text: string;
  isDone: boolean;
  color: string;
  canEdit: boolean;
}

export function ItemRow({ id, listId, text, isDone, color, canEdit }: ItemRowProps) {
  const [editing, setEditing] = useState(false);

  return (
    <div className="group flex items-center gap-3 py-2">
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
          <button type="submit" className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-2 transition-colors" style={{
            borderColor: isDone ? color : "#34313A",
            backgroundColor: isDone ? color : "transparent",
          }}>
            {isDone && (
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M2.5 6L5 8.5L9.5 3.5" stroke="#121013" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        </form>
      ) : (
        <div className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-2 transition-colors" style={{
          borderColor: isDone ? color : "#34313A",
          backgroundColor: isDone ? color : "transparent",
        }}>
          {isDone && (
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2.5 6L5 8.5L9.5 3.5" stroke="#121013" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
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
        <span
          className={`flex-1 text-sm ${isDone ? "text-muted line-through" : "text-foreground"}`}
        >
          {text}
        </span>
      )}

      {/* Edit / Delete — hover only, editors only */}
      {canEdit && !editing && (
        <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            onClick={() => setEditing(true)}
            className="rounded-full bg-surface px-2 py-0.5 text-xs text-muted transition-colors hover:text-foreground"
          >
            edit
          </button>
          <form
            action={async (fd) => {
              fd.append("itemId", id);
              fd.append("listId", listId);
              await deleteItem(fd);
            }}
          >
            <button
              type="submit"
              className="rounded-full bg-surface px-2 py-0.5 text-xs text-muted transition-colors hover:text-red-400"
            >
              delete
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
