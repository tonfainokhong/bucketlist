"use client";

import { useState } from "react";

export function ShareButton({ shareToken }: { shareToken: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const url = `${window.location.origin}/share/${shareToken}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      onClick={handleCopy}
      className="rounded-full bg-surface px-4 py-1.5 font-display text-xs font-semibold lowercase tracking-tight text-muted transition-colors hover:text-foreground"
      style={{ letterSpacing: "-0.01em" }}
    >
      {copied ? "copied!" : "share"}
    </button>
  );
}
