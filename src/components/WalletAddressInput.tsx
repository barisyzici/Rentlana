"use client";

import React from "react";
import { PublicKey } from "@solana/web3.js";
import { CheckCircle2, ClipboardPaste, Copy, AlertCircle } from "lucide-react";

export function isValidSolanaAddress(addr: string): boolean {
  const trimmed = addr.trim();
  if (!trimmed) return false;
  try {
    new PublicKey(trimmed);
    return true;
  } catch {
    return false;
  }
}

export function shortenAddress(addr: string): string {
  const t = addr.trim();
  if (t.length <= 10) return t;
  return `${t.slice(0, 4)}...${t.slice(-4)}`;
}

export function WalletAddressInput({
  label,
  helperText,
  value,
  onChange,
  isConnectedWallet,
  onCopy,
  onPasteError,
}: {
  label: string;
  helperText?: string;
  value: string;
  onChange: (val: string) => void;
  isConnectedWallet?: boolean;
  onCopy?: (msg: string) => void;
  onPasteError?: (msg: string) => void;
}) {
  const valid = isValidSolanaAddress(value);
  const hasValue = value.trim().length > 0;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value.trim());
      onCopy?.("Adres panoya kopyalandı.");
    } catch {
      onPasteError?.("Kopyalama başarısız.");
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) onChange(text.trim());
    } catch {
      onPasteError?.("Panodan okuma izni verilmedi.");
    }
  };

  if (isConnectedWallet) {
    return (
      <div>
        <label className="block text-xs font-semibold text-indigo-900">{label}</label>
        <div className="mt-1 flex items-center justify-between gap-2 rounded-xl border border-teal-200 bg-teal-50/60 px-3.5 py-2.5">
          {hasValue ? (
            <>
              <div className="flex min-w-0 items-center gap-2">
                <span className="rounded-full bg-teal-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                  Bağlı cüzdan
                </span>
                <span className="truncate font-mono text-xs font-medium text-indigo-900">
                  {shortenAddress(value)}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                title="Adresi kopyala"
                className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-white px-2 py-1 text-[11px] font-medium text-indigo-900 hover:bg-teal-50"
              >
                <Copy className="h-3 w-3" />
                <span>Kopyala</span>
              </button>
            </>
          ) : (
            <span className="text-xs text-amber-700">
              Önce sağ üstten Phantom cüzdanınızı bağlayın.
            </span>
          )}
        </div>
        {helperText && <p className="mt-1 text-[11px] text-slate-500">{helperText}</p>}
      </div>
    );
  }

  return (
    <div>
      <label className="block text-xs font-semibold text-indigo-900">{label}</label>
      <div className="mt-1 flex items-center gap-1.5">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Solana cüzdan adresi..."
          className={`w-full rounded-xl border px-3.5 py-2.5 font-mono text-xs text-slate-800 focus:outline-none ${
            hasValue && !valid
              ? "border-rose-300 focus:border-rose-500"
              : valid
              ? "border-teal-300 focus:border-teal-500"
              : "border-slate-200 focus:border-teal-500"
          }`}
        />
        <button
          type="button"
          onClick={handlePaste}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-indigo-900 transition hover:bg-slate-50"
        >
          <ClipboardPaste className="h-3.5 w-3.5" />
          <span>Yapıştır</span>
        </button>
      </div>

      {hasValue && !valid && (
        <p className="mt-1 flex items-center gap-1 text-[11px] text-rose-600">
          <AlertCircle className="h-3 w-3 shrink-0" />
          <span>Geçerli bir Solana adresi girin</span>
        </p>
      )}

      {valid && (
        <div className="mt-1 flex items-center justify-between text-[11px] text-teal-700">
          <span className="inline-flex items-center gap-1 font-medium">
            <CheckCircle2 className="h-3 w-3" />
            <span className="font-mono">{shortenAddress(value)}</span>
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 text-slate-500 hover:text-indigo-900"
          >
            <Copy className="h-3 w-3" />
            <span>Kopyala</span>
          </button>
        </div>
      )}

      {helperText && !hasValue && (
        <p className="mt-1 text-[11px] text-slate-500">{helperText}</p>
      )}
    </div>
  );
}
