import { getStatusMeta } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { LeadStatus } from "@/types";

export function StatusBadge({ status, className }: { status: LeadStatus; className?: string }) {
  const meta = getStatusMeta(status);
  return (
    <span className={cn("chip whitespace-nowrap", meta.badgeClass, className)}>
      <span aria-hidden="true" className={cn("h-1.5 w-1.5 rounded-full", meta.dotClass)} />
      {meta.label}
    </span>
  );
}
