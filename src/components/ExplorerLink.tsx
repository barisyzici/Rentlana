"use client";

import { ExternalLink } from "lucide-react";

export function ExplorerLink({
  signature,
  label = "Explorer'da gör",
}: {
  signature: string;
  label?: string;
}) {
  const url = `https://explorer.solana.com/tx/${signature}?cluster=devnet`;
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-900 transition hover:bg-indigo-100"
    >
      <span>{label}</span>
      <ExternalLink className="h-3 w-3" />
    </a>
  );
}
