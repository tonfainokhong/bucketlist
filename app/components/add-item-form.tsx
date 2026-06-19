"use client";

import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { addItem } from "@/app/actions/items";
import { easeOut } from "@/lib/motion";

interface AddItemFormProps {
  listId: string;
}

export function AddItemForm({ listId }: AddItemFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const reduced = useReducedMotion();

  return (
    <motion.form
      ref={formRef}
      action={async (fd) => {
        fd.append("listId", listId);
        await addItem(fd);
        formRef.current?.reset();
      }}
      className="flex items-center gap-3"
      variants={{
        hidden: reduced ? { opacity: 0 } : { opacity: 0, y: 8 },
        visible: {
          opacity: 1,
          y: 0,
          transition: reduced
            ? { duration: 0.1 }
            : { duration: 0.3, ease: easeOut },
        },
      }}
    >
      <div className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-2 border-check-border opacity-40" />
      <input
        name="text"
        placeholder="add an item…"
        autoComplete="off"
        className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted/50"
      />
      <motion.button
        type="submit"
        className="shrink-0 rounded-full bg-surface px-3 py-1 text-xs text-muted transition-colors hover:text-foreground"
        whileTap={reduced ? undefined : { scale: 0.97 }}
      >
        add
      </motion.button>
    </motion.form>
  );
}
