"use client";

import React, { useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { Banknote, CheckCircle2, FastForward, Lock } from "lucide-react";
import { buildTusdcTransferTx } from "@/lib/client-spl";
import { ExplorerLink } from "./ExplorerLink";
import type { LeaseData, Role } from "@/lib/types";

export function DepositRentSection({
  lease,
  role,
  escrowPublicKey,
  tusdcMint,
  onUpdated,
  onError,
}: {
  lease: LeaseData;
  role: Role;
  escrowPublicKey: string | null;
  tusdcMint: string | null;
  onUpdated: (lease: LeaseData) => void;
  onError: (msg: string | null) => void;
}) {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();
  const [busy, setBusy] = useState<string | null>(null);
  const [bankReceiptNo, setBankReceiptNo] = useState("");

  const currentMonthPaid = lease.rentPayments.some(
    (p) => p.month === lease.currentMonth
  );

  const handlePayDeposit = async () => {
    onError(null);
    if (!publicKey) {
      onError("Depozito ödemek için Phantom cüzdanınızı bağlayın.");
      return;
    }
    if (!escrowPublicKey || !tusdcMint) {
      onError("Escrow veya tUSDC Mint tanımlı değil. Lütfen `npm run setup` çalıştırın.");
      return;
    }
    setBusy("deposit");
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
    } catch (err) {
      onError(err instanceof Error ? err.message : "Depozito transferi başarısız.");
    } finally {
      setBusy(null);
    }
  };

  const handlePayRent = async () => {
    onError(null);
    if (!publicKey) {
      onError("Kira ödemek için Phantom cüzdanınızı bağlayın.");
      return;
    }
    if (!tusdcMint) {
      onError("tUSDC Mint tanımlı değil. Lütfen `npm run setup` çalıştırın.");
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
      if (!res.ok) throw new Error(data.error);
      setBankReceiptNo("");
      onUpdated(data.lease);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Kira transferi başarısız.");
    } finally {
      setBusy(null);
    }
  };

  const handleAdvanceMonth = async () => {
    onError(null);
    setBusy("advance");
    try {
      const res = await fetch("/api/rent/advance", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onUpdated(data.lease);
    } catch {
      onError("Ay ilerletilemedi.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* 3. Depozito */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">
              3. Depozito (tUSDC)
            </h2>
          </div>
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
            Demo escrow
          </span>
        </div>

        <p className="mt-2 text-xs text-slate-600">
          Güvence bedeli ({lease.deposit} tUSDC) tahliye sonuna kadar sunucu kontrollü demo escrow cüzdanında tutulur.
        </p>

        {escrowPublicKey && (
          <p className="mt-2 truncate font-mono text-[11px] text-slate-400">
            Escrow: {escrowPublicKey}
          </p>
        )}

        <div className="mt-4">
          {lease.depositPaid && lease.depositTx ? (
            <div className="flex flex-wrap items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span className="font-semibold">Depozito yatırıldı:</span>
              <ExplorerLink signature={lease.depositTx} />
            </div>
          ) : role === "tenant" ? (
            <button
              type="button"
              onClick={handlePayDeposit}
              disabled={busy !== null}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {busy === "deposit"
                ? "Transfer Onaylanıyor..."
                : `Depozitoyu Yatır (${lease.deposit} tUSDC)`}
            </button>
          ) : (
            <p className="text-xs text-amber-700">
              Depozitoyu yatırmak için rolü &quot;Kiracı&quot; olarak değiştirin.
            </p>
          )}
        </div>
      </section>

      {/* 4. Aylık Kira */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Banknote className="h-5 w-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">
              4. Aylık Kira Ödemesi
            </h2>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
            {lease.currentMonth} / {lease.months}. Ay
          </span>
        </div>

        <div className="mt-3 space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-600">
              Banka Dekont No (opsiyonel)
            </label>
            <input
              type="text"
              placeholder="Örn: TR-2026-000145"
              value={bankReceiptNo}
              onChange={(e) => setBankReceiptNo(e.target.value)}
              disabled={currentMonthPaid || role !== "tenant"}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-emerald-500 focus:outline-none disabled:bg-slate-50"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {role === "tenant" ? (
              <button
                type="button"
                onClick={handlePayRent}
                disabled={busy !== null || currentMonthPaid}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {busy === "rent"
                  ? "Gönderiliyor..."
                  : currentMonthPaid
                  ? `${lease.currentMonth}. Ay Ödendi`
                  : `Kirayı öde (${lease.monthlyRent} tUSDC)`}
              </button>
            ) : (
              <span className="text-xs text-slate-500">
                Kira ödemesi Kiracı rolünden yapılır.
              </span>
            )}

            <button
              type="button"
              onClick={handleAdvanceMonth}
              disabled={busy !== null || lease.currentMonth >= lease.months}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              <FastForward className="h-3.5 w-3.5" />
              Sonraki aya geç (demo)
            </button>
          </div>

          {lease.rentPayments.length > 0 && (
            <div className="mt-3 max-h-36 space-y-1.5 overflow-y-auto border-t border-slate-100 pt-2">
              {lease.rentPayments.map((p) => (
                <div
                  key={`${p.month}-${p.txSignature}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs"
                >
                  <div>
                    <span className="font-semibold text-slate-800">
                      {p.month}. Ay ({p.amount} tUSDC)
                    </span>
                    {p.bankReceiptNo && (
                      <span className="ml-2 text-slate-500">
                        Dekont: {p.bankReceiptNo}
                      </span>
                    )}
                  </div>
                  <ExplorerLink signature={p.txSignature} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
