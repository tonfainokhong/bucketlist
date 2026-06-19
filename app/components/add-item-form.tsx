"use client";

import { useRef } from "react";
import { addItem } from "@/app/actions/items";

interface AddItemFormProps {
  listId: string;
}

export function AddItemForm({ listId }: AddItemFormProps) {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={async (fd) => {
        fd.append("listId", listId);
        await addItem(fd);
        formRef.current?.reset();
      }}
      className="flex items-center gap-3"
    >
      <div className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-2 border-check-border opacity-40" />
      <input
        name="text"
        placeholder="add an item…"
        autoComplete="off"
        className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted/50"
      />
      <button
        type="submit"
        className="shrink-0 rounded-full bg-surface px-3 py-1 text-xs text-muted transition-colors hover:text-foreground"
      >
        add
      </button>
    </form>
  );
}
