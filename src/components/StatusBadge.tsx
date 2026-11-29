"use client";

import { Check, Clock, Lock } from "lucide-react";

export type BadgeKind = "pending" | "completed" | "sealed";

export function StatusBadge({
  kind,
  label,
}: {
  kind: BadgeKind;
  label?: string;
}) {
  if (kind === "sealed") {
    return (
      <span className="inline-flex items-center gap-1 border border-[#14181F] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#14181F]">
        <Lock className="h-2.5 w-2.5" />
        <span>{label || "Zincirde mühürlü"}</span>
      </span>
    );
  }
  if (kind === "completed") {
    return (
      <span className="inline-flex items-center gap-1 border border-[#0F5132] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#0F5132]">
        <Check className="h-2.5 w-2.5" />
        <span>{label || "Tamamlandı"}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 border border-[#E4DFD3] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#14181F]/50">
      <Clock className="h-2.5 w-2.5" />
      <span>{label || "Bekliyor"}</span>
    </span>
  );
}
