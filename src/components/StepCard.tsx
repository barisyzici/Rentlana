"use client";

import React, { useEffect, useState } from "react";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { BadgeKind, StatusBadge } from "./StatusBadge";

export function StepCard({
  stepNumber,
  title,
  description,
  status,
  badgeLabel,
  isActive,
  isLast,
  children,
}: {
  stepNumber: number;
  title: string;
  description: string;
  status: BadgeKind;
  badgeLabel?: string;
  isActive?: boolean;
  isLast?: boolean;
  children: React.ReactNode;
}) {
  const isDone = status === "completed" || status === "sealed";
  const [open, setOpen] = useState(!isDone);

  useEffect(() => {
    if (isDone) setOpen(false);
    else if (isActive) setOpen(true);
  }, [isDone, isActive]);

  return (
    <div className="relative flex gap-4">
      {/* Vertical Stepper Rail */}
      <div className="flex flex-col items-center">
        <div
          className={`flex h-7 w-7 shrink-0 items-center justify-center border text-xs font-semibold transition ${
            isDone
              ? "border-[#0F5132] bg-[#0F5132] text-white"
              : isActive
              ? "border-[#14181F] bg-[#14181F] text-white"
              : "border-[#E4DFD3] bg-[#F6F3EC] text-[#14181F]/40"
          }`}
        >
          {isDone ? <Check className="h-3.5 w-3.5" /> : stepNumber}
        </div>
        {!isLast && (
          <div
            className={`mt-1 w-px flex-1 ${
              isDone ? "bg-[#0F5132]/40" : "bg-[#E4DFD3]"
            }`}
          />
        )}
      </div>

      {/* Step Card */}
      <div
        className={`mb-5 flex-1 border bg-white transition-all ${
          isActive
            ? "border-[#14181F]"
            : isDone
            ? "border-[#E4DFD3]"
            : "border-[#E4DFD3]"
        }`}
      >
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-3 p-5 text-left"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold tracking-tight text-[#14181F]">
                {title}
              </h3>
              <StatusBadge kind={status} label={badgeLabel} />
            </div>
            <p className="mt-0.5 text-xs text-[#14181F]/50">{description}</p>
          </div>
          <span className="shrink-0 rounded p-1 text-[#14181F]/30 hover:text-[#14181F]">
            {open ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </span>
        </button>

        {open && (
          <div className="border-t border-[#E4DFD3] px-5 pb-5 pt-4">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
