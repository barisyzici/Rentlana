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
      className="inline-flex items-center gap-1 border-b border-[#14181F]/30 font-mono text-xs text-[#14181F] transition hover:border-[#14181F]"
    >
      <span>{label}</span>
      <ExternalLink className="h-3 w-3" />
    </a>
  );
}
