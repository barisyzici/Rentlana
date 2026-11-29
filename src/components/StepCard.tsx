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
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition ${
            isDone
              ? "bg-teal-500 text-white"
              : isActive
              ? "bg-teal-500 text-white ring-4 ring-teal-100"
              : "border border-slate-300 bg-white text-slate-500"
          }`}
        >
          {isDone ? <Check className="h-4 w-4" /> : stepNumber}
        </div>
        {!isLast && (
          <div
            className={`mt-1 w-0.5 flex-1 ${
              isDone ? "bg-teal-400" : "bg-slate-200"
            }`}
          />
        )}
      </div>

      {/* Step Card */}
      <div
        className={`mb-5 flex-1 rounded-2xl border bg-white shadow-sm transition-all ${
          isActive
            ? "border-teal-500 ring-1 ring-teal-500/20"
            : "border-slate-200"
        }`}
      >
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-3 p-5 text-left"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold tracking-tight text-indigo-900">
                {title}
              </h3>
              <StatusBadge kind={status} label={badgeLabel} />
            </div>
            <p className="mt-0.5 text-xs text-slate-600">{description}</p>
          </div>
          <span className="shrink-0 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            {open ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </span>
        </button>

        {open && (
          <div className="border-t border-slate-100 px-5 pb-5 pt-4">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
