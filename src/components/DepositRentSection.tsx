"use client";

import React, { useState } from "react";
import { PublicKey } from "@solana/web3.js";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { CheckCircle2, FastForward, Loader2 } from "lucide-react";
import { buildTusdcTransferTx } from "@/lib/client-spl";
import { getCategoryMeta } from "@/lib/category";
import { ExplorerLink } from "./ExplorerLink";
import type { LeaseData, Role } from "@/lib/types";

export function DepositStepContent({
  lease,
  role,
  escrowPublicKey,
  tusdcMint,
  onUpdated,
  onError,
  onSuccess,
}: {
  lease: LeaseData;
  role: Role;
  escrowPublicKey: string | null;
  tusdcMint: string | null;
  onUpdated: (lease: LeaseData) => void;
  onError: (msg: string | null) => void;
  onSuccess?: (msg: string) => void;
}) {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();
  const [busy, setBusy] = useState(false);

  const handlePayDeposit = async () => {
    if (busy) return;
    onError(null);
    if (!publicKey) {
      onError("Depozito ödemek için önce Phantom cüzdanınızı bağlayın.");
      return;
    }
    if (!escrowPublicKey || !tusdcMint) {
      onError("Escrow veya tUSDC Mint tanımlı değil. Lütfen `npm run setup` çalıştırın.");
      return;
    }
    try {
      new PublicKey(escrowPublicKey);
    } catch {
      onError("Geçersiz escrow Solana adresi. Lütfen geçerli bir Solana adresi girin.");
      return;
    }
    setBusy(true);
    try {
      const tx = await buildTusdcTransferTx({
        connection,
        sender: publicKey,
        recipientAddress: escrowPublicKey,
        mintAddress: tusdcMint,
        amountTusdc: lease.deposit,
      });
      const sig = await sendTransaction(tx, connection);
      await connection.confirmTransaction(sig, "confirmed");

      const res = await fetch("/api/deposit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ txSignature: sig }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onUpdated(data.lease);
      onSuccess?.("Depozito Demo Escrow cüzdanına yatırıldı.");
    } catch (err) {
      console.error("Depozito ödeme hatası:", err);
      onError(err instanceof Error ? err.message : "Depozito transferi başarısız.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3 text-xs text-slate-600">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5">
        <span>
          Güvence Bedeli: <strong className="text-indigo-900">{lease.deposit} tUSDC</strong>
        </span>
        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
          Demo escrow
        </span>
      </div>

      {escrowPublicKey && (
        <p className="truncate font-mono text-[11px] text-slate-400">
          Escrow adresi: {escrowPublicKey}
        </p>
      )}

      {lease.depositPaid && lease.depositTx ? (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 p-3 text-teal-900">
          <CheckCircle2 className="h-4 w-4 text-teal-600" />
          <span className="font-medium">Depozito yatırıldı</span>
          <ExplorerLink signature={lease.depositTx} />
        </div>
      ) : role === "tenant" ? (
        <button
          type="button"
          onClick={handlePayDeposit}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-800 disabled:opacity-50"
        >
          {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          <span>{busy ? "İşleniyor..." : `Depozitoyu Yatır (${lease.deposit} tUSDC)`}</span>
        </button>
      ) : (
        <p className="text-amber-700">
          Depozitoyu yatırmak için üst menüden rolü &quot;Kiracı&quot; olarak değiştirin.
        </p>
      )}
    </div>
  );
}

export function RentStepContent({
  lease,
  role,
  tusdcMint,
  onUpdated,
  onError,
  onSuccess,
}: {
  lease: LeaseData;
  role: Role;
  tusdcMint: string | null;
  onUpdated: (lease: LeaseData) => void;
  onError: (msg: string | null) => void;
  onSuccess?: (msg: string) => void;
}) {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();
  const [busy, setBusy] = useState<"rent" | "advance" | null>(null);
  const [bankReceiptNo, setBankReceiptNo] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const currentMonthPaid = lease.rentPayments.some(
    (p) => p.month === lease.currentMonth
  );
  const cat = lease.category || "konut";
  const meta = getCategoryMeta(cat);

  const reportError = (msg: string | null) => {
    setLocalError(msg);
    onError(msg);
  };

  const handlePayRent = async () => {
    if (busy !== null) return;
    reportError(null);
    if (!publicKey) {
      reportError("Kira ödemek için önce Phantom cüzdanınızı bağlayın.");
      return;
    }
    if (publicKey.toBase58() !== lease.tenantWallet) {
      reportError(
        `Bağlı cüzdan (${publicKey.toBase58().slice(0, 6)}...) sözleşmedeki kiracı adresi (${lease.tenantWallet.slice(0, 6)}...) ile eşleşmiyor.`
      );
      return;
    }
    if (!tusdcMint) {
      reportError("tUSDC Mint tanımlı değil. Lütfen `npm run setup` çalıştırın.");
      return;
    }
    try {
      new PublicKey(lease.landlordWallet);
    } catch {
      reportError("Geçersiz ev sahibi Solana adresi. Lütfen geçerli bir Solana adresi girin.");
      return;
    }
    setBusy("rent");
    try {
      const tx = await buildTusdcTransferTx({
        connection,
        sender: publicKey,
        recipientAddress: lease.landlordWallet,
        mintAddress: tusdcMint,
        amountTusdc: lease.monthlyRent,
      });
      const sig = await sendTransaction(tx, connection);
      await connection.confirmTransaction(sig, "confirmed");

      const res = await fetch("/api/rent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          month: lease.currentMonth,
          txSignature: sig,
          bankReceiptNo: bankReceiptNo.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Kira kaydı sunucuya yazılamadı.");
      setBankReceiptNo("");
      onUpdated(data.lease);
      onSuccess?.(`${lease.currentMonth}. ay kirası ödendi.`);
    } catch (err) {
      console.error("Kira ödeme hatası:", err);
      reportError(
        err instanceof Error ? `Kira ödemesi başarısız: ${err.message}` : "Kira transferi başarısız."
      );
    } finally {
      setBusy(null);
    }
  };

  const handleAdvanceMonth = async () => {
    if (busy !== null) return;
    reportError(null);
    setBusy("advance");
    try {
      const res = await fetch("/api/rent/advance", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onUpdated(data.lease);
    } catch {
      reportError("Ay ilerletilemedi.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-3 text-xs">
      {cat === "konut" && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-900">
          Gerçek hayatta konut kira bedeli banka/PTT üzerinden ödenmelidir.
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5">
        <span className="text-slate-600">
          Aktif Dönem: <strong className="text-indigo-900">{lease.currentMonth} / {lease.months}. {meta.unitCap}</strong>
        </span>
        <span className="font-semibold text-indigo-900">{lease.monthlyRent} tUSDC / {meta.unit}</span>
      </div>

      <div>
        <label className="block font-medium text-slate-600">
          Banka Dekont No (opsiyonel)
        </label>
        <input
          type="text"
          placeholder="Örn: TR-2026-000145"
          value={bankReceiptNo}
          onChange={(e) => setBankReceiptNo(e.target.value)}
          disabled={currentMonthPaid || role !== "tenant"}
          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-teal-500 focus:outline-none disabled:bg-slate-50"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {role === "tenant" ? (
          <button
            type="button"
            onClick={handlePayRent}
            disabled={busy !== null || currentMonthPaid}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-800 disabled:opacity-50"
          >
            {busy === "rent" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>
              {busy === "rent"
                ? "İşleniyor..."
                : currentMonthPaid
                ? `${lease.currentMonth}. ${meta.unitCap} Ödendi`
                : `Kirayı öde (${lease.monthlyRent} tUSDC)`}
            </span>
          </button>
        ) : (
          <span className="text-amber-700">Kira ödemesi Kiracı rolünden yapılır.</span>
        )}

        <button
          type="button"
          onClick={handleAdvanceMonth}
          disabled={busy !== null || lease.currentMonth >= lease.months}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          {busy === "advance" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <FastForward className="h-3.5 w-3.5" />
          )}
          <span>{cat === "konut" ? "Sonraki aya geç (demo)" : "Sonraki güne geç (demo)"}</span>
        </button>
      </div>

      {localError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
          {localError}
        </div>
      )}

      {lease.rentPayments.length > 0 && (
        <div className="max-h-40 space-y-1.5 overflow-y-auto border-t border-slate-100 pt-3">
          {lease.rentPayments.map((p) => (
            <div
              key={`${p.month}-${p.txSignature}`}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2"
            >
              <div>
                <span className="font-semibold text-indigo-900">
                  {p.month}. {meta.unitCap} ({p.amount} tUSDC)
                </span>
                {p.bankReceiptNo && (
                  <span className="ml-2 text-slate-500">Dekont: {p.bankReceiptNo}</span>
                )}
              </div>
              <ExplorerLink signature={p.txSignature} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
