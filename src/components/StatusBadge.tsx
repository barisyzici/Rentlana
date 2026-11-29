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
      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-900 ring-1 ring-inset ring-indigo-200">
        <Lock className="h-3 w-3" />
        <span>{label || "Zincirde mühürlü"}</span>
      </span>
    );
  }
  if (kind === "completed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-700 ring-1 ring-inset ring-teal-200">
        <Check className="h-3 w-3" />
        <span>{label || "Tamamlandı"}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200">
      <Clock className="h-3 w-3" />
      <span>{label || "Bekliyor"}</span>
    </span>
  );
}
