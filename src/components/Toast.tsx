"use client";

import { AlertTriangle, CheckCircle2, X } from "lucide-react";

export function Toast({
  type,
  message,
  onClose,
}: {
  type: "success" | "error";
  message: string;
  onClose: () => void;
}) {
  const isError = type === "error";
  return (
    <div
      role="status"
      className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs shadow-lg transition-all ${
        isError
          ? "border-rose-200 bg-white text-rose-900"
          : "border-teal-200 bg-white text-teal-900"
      }`}
    >
      {isError ? (
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-500" />
      )}
      <span className="flex-1 leading-relaxed">{message}</span>
      <button
        type="button"
        onClick={onClose}
        className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
