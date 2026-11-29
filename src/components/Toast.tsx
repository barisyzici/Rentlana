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
      className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 border bg-[#F6F3EC] px-4 py-3 text-xs shadow-sm ${
        isError
          ? "border-l-2 border-[#E4DFD3] border-l-[#C2410C] text-[#14181F]"
          : "border-l-2 border-[#E4DFD3] border-l-[#0F5132] text-[#14181F]"
      }`}
    >
      {isError ? (
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#C2410C]" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F5132]" />
      )}
      <span className="flex-1 leading-relaxed">{message}</span>
      <button
        type="button"
        onClick={onClose}
        className="rounded p-0.5 text-[#14181F]/40 hover:text-[#14181F]"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
