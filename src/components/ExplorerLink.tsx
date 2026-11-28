"use client";

import { ExternalLink } from "lucide-react";

export function ExplorerLink({
  signature,
  label,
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
      className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 font-mono text-xs font-medium text-emerald-700 hover:bg-emerald-100"
    >
      <span>{label || `${signature.slice(0, 8)}...${signature.slice(-6)}`}</span>
      <ExternalLink className="h-3 w-3" />
    </a>
  );
}
