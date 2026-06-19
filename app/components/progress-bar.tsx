interface ProgressBarProps {
  done: number;
  total: number;
  color: string;
}

export function ProgressBar({ done, total, color }: ProgressBarProps) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);

  return (
    <div className="flex items-center gap-3">
      <div className="h-[6px] flex-1 overflow-hidden rounded-full bg-surface">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      <span
        className="shrink-0 font-display text-xs font-semibold lowercase text-muted"
        style={{ letterSpacing: "-0.01em" }}
      >
        {done} / {total} done
      </span>
    </div>
  );
}
