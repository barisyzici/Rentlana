"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PublicKey } from "@solana/web3.js";
import { getAccount, getAssociatedTokenAddress } from "@solana/spl-token";
import { useConnection } from "@solana/wallet-adapter-react";
import {
  AlertTriangle,
  CheckCircle2,
  FileCheck2,
  Gavel,
  Loader2,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { ExplorerLink } from "./ExplorerLink";
import type { LeaseData, Role } from "@/lib/types";

const ARBITRATORS = [
  { id: "hakem-1", label: "Hakem 1 (Avukat)" },
  { id: "hakem-2", label: "Hakem 2 (Gayrimenkul Uzmanı)" },
  { id: "hakem-3", label: "Hakem 3 (Topluluk Temsilcisi)" },
];

const TUSDC_DECIMALS = 6;

function fmtAmount(n?: number): string {
  if (n === undefined) return "—";
  return n.toLocaleString("tr-TR", { maximumFractionDigits: 2 });
}

export function SettlementStepContent({
  lease,
  role,
  tusdcMint,
  onUpdated,
  onError,
  onSuccess,
}: {
  lease: LeaseData;
  role: Role;
  tusdcMint?: string | null;
  onUpdated: (lease: LeaseData) => void;
  onError: (msg: string | null) => void;
  onSuccess?: (msg: string) => void;
}) {
  const { connection } = useConnection();
  const [busy, setBusy] = useState<string | null>(null);
  const [balances, setBalances] = useState<{
    landlord?: number;
    tenant?: number;
    loading: boolean;
  }>({ loading: false });

  const {
    landlordChoice,
    tenantChoice,
    arbitratorVotes,
    settled,
    settlementError,
  } = lease.settlement;

  const fetchLiveBalances = useCallback(async () => {
    if (!tusdcMint) return;
    setBalances((b) => ({ ...b, loading: true }));
    const readOne = async (ownerAddr: string): Promise<number> => {
      try {
        const mint = new PublicKey(tusdcMint);
        const owner = new PublicKey(ownerAddr);
        const ata = await getAssociatedTokenAddress(mint, owner);
        const acc = await getAccount(connection, ata);
        return Number(acc.amount) / 10 ** TUSDC_DECIMALS;
      } catch {
        return 0;
      }
    };
    const [landlordBal, tenantBal] = await Promise.all([
      readOne(lease.landlordWallet),
      readOne(lease.tenantWallet),
    ]);
    setBalances({ landlord: landlordBal, tenant: tenantBal, loading: false });
  }, [connection, lease.landlordWallet, lease.tenantWallet, tusdcMint]);

  useEffect(() => {
    if (settled || settlementError) {
      fetchLiveBalances();
    }
  }, [settled, settlementError, fetchLiveBalances]);

  if (!lease.damageReport) {
    return (
      <p className="text-xs text-slate-500">
        Uzlaşma adımı, çıkış fotoğrafları ve AI hasar raporu oluşturulduktan sonra açılır.
      </p>
    );
  }

  const hasRejection = landlordChoice === "reject" || tenantChoice === "reject";
  const myChoice = role === "landlord" ? landlordChoice : tenantChoice;

  const previewLandlord =
    lease.settlement.landlordPayout ?? lease.damageReport.cappedDeductionAmount;
  const previewTenant =
    lease.settlement.tenantRefund ?? Math.max(0, lease.deposit - previewLandlord);
  const landlordPct =
    lease.deposit > 0 ? Math.round((previewLandlord / lease.deposit) * 100) : 0;
  const tenantPct = 100 - landlordPct;

  const respond = async (choice: "accept" | "reject") => {
    if (busy !== null) return;
    onError(null);
    setBusy(choice);
    try {
      const res = await fetch("/api/settlement/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, choice }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onUpdated(data.lease);
      if (data.onChainError) {
        onError(`Dağıtım başarısız: ${data.onChainError}`);
      } else {
        onSuccess?.(
          choice === "accept"
            ? "Rapor onaylandı."
            : "Rapor reddedildi, hakem oylaması açıldı."
        );
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : "Yanıt gönderilemedi.");
    } finally {
      setBusy(null);
    }
  };

  const voteArbitrator = async (
    arbitratorId: string,
    label: string,
    decision: "approve_report" | "full_refund"
  ) => {
    if (busy !== null) return;
    onError(null);
    setBusy(`${arbitratorId}-${decision}`);
    try {
      const res = await fetch("/api/settlement/arbitrate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ arbitratorId, label, decision }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onUpdated(data.lease);
      if (data.onChainError) {
        onError(`Dağıtım başarısız: ${data.onChainError}`);
      } else {
        onSuccess?.("Hakem oyu kaydedildi.");
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : "Hakem oyu kaydedilemedi.");
    } finally {
      setBusy(null);
    }
  };

  const retrySettlement = async () => {
    if (busy !== null || settled) return;
    onError(null);
    setBusy("retry");
    try {
      const res = await fetch("/api/settlement/retry", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onUpdated(data.lease);
      if (data.onChainError) {
        onError(`Dağıtım tekrar başarısız: ${data.onChainError}`);
      } else {
        onSuccess?.("Depozito dağıtımı tamamlandı.");
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : "Dağıtım tekrar denenemedi.");
    } finally {
      setBusy(null);
    }
  };

  const showResultCard = settled || Boolean(settlementError);

  return (
    <div className="space-y-4 text-xs">
      {/* Horizontal Split Preview */}
      {!showResultCard && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <div className="flex items-center justify-between font-medium">
            <span className="text-indigo-900">Ev Sahibi: {previewLandlord} tUSDC</span>
            <span className="text-teal-700">Kiracı İadesi: {previewTenant} tUSDC</span>
          </div>
          <div className="mt-2 flex h-3 w-full overflow-hidden rounded-full bg-slate-200">
            {landlordPct > 0 && (
              <div className="bg-indigo-900 transition-all" style={{ width: `${landlordPct}%` }} />
            )}
            {tenantPct > 0 && (
              <div className="bg-teal-500 transition-all" style={{ width: `${tenantPct}%` }} />
            )}
          </div>
        </div>
      )}

      <div className="grid gap-2.5 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5">
          <span className="font-semibold text-indigo-900">Ev Sahibi</span>
          <span className="font-medium">
            {landlordChoice === "accept" ? (
              <span className="text-teal-700">Kabul etti</span>
            ) : landlordChoice === "reject" ? (
              <span className="text-rose-700">Reddetti</span>
            ) : (
              <span className="text-slate-500">Bekliyor</span>
            )}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5">
          <span className="font-semibold text-indigo-900">Kiracı</span>
          <span className="font-medium">
            {tenantChoice === "accept" ? (
              <span className="text-teal-700">Kabul etti</span>
            ) : tenantChoice === "reject" ? (
              <span className="text-rose-700">Reddetti</span>
            ) : (
              <span className="text-slate-500">Bekliyor</span>
            )}
          </span>
        </div>
      </div>

      {!showResultCard && !hasRejection && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => respond("accept")}
            disabled={busy !== null || myChoice === "accept"}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-900 px-4 py-2.5 font-semibold text-white transition hover:bg-indigo-800 disabled:opacity-50"
          >
            {busy === "accept" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5" />
            )}
            <span>{role === "landlord" ? "Ev Sahibi" : "Kiracı"} Olarak Kabul Et</span>
          </button>
          <button
            type="button"
            onClick={() => respond("reject")}
            disabled={busy !== null}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-4 py-2.5 font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50"
          >
            {busy === "reject" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <XCircle className="h-3.5 w-3.5" />
            )}
            <span>Reddet (Hakeme Git)</span>
          </button>
        </div>
      )}

      {hasRejection && !showResultCard && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
          <div className="flex items-center gap-2 font-semibold text-amber-900">
            <Gavel className="h-4 w-4" />
            <span>Hakem Oylaması (Çoğunluk 2/3 Karar Verir)</span>
          </div>
          <div className="mt-3 space-y-2">
            {ARBITRATORS.map((arb) => {
              const vote = arbitratorVotes.find((v) => v.arbitratorId === arb.id);
              return (
                <div
                  key={arb.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-white p-2.5"
                >
                  <span className="font-semibold text-indigo-900">{arb.label}</span>
                  {vote ? (
                    <span className="rounded-full bg-teal-50 px-2.5 py-0.5 font-medium text-teal-700">
                      {vote.decision === "approve_report" ? "AI Raporu" : "Tam İade"}
                    </span>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => voteArbitrator(arb.id, arb.label, "approve_report")}
                        disabled={busy !== null}
                        className="rounded-lg bg-indigo-900 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-800 disabled:opacity-50"
                      >
                        Raporu Onayla
                      </button>
                      <button
                        type="button"
                        onClick={() => voteArbitrator(arb.id, arb.label, "full_refund")}
                        disabled={busy !== null}
                        className="rounded-lg bg-teal-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
                      >
                        Tam İade
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Prominent Depozito Sonucu Card */}
      {showResultCard && (
        <div
          className={`rounded-2xl border p-5 shadow-sm ${
            settled
              ? "border-teal-200 bg-teal-50/60"
              : "border-rose-200 bg-rose-50/60"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {settled ? (
                <CheckCircle2 className="h-5 w-5 text-teal-600" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-rose-600" />
              )}
              <h3
                className={`text-sm font-semibold tracking-tight ${
                  settled ? "text-teal-800" : "text-rose-800"
                }`}
              >
                {settled ? "Depozito dağıtıldı ✓" : "Dağıtım başarısız"}
              </h3>
            </div>

            {!settled && (
              <button
                type="button"
                onClick={retrySettlement}
                disabled={busy !== null || settled}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-800 disabled:opacity-50"
              >
                {busy === "retry" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                <span>{busy === "retry" ? "Deneniyor..." : "Tekrar dene"}</span>
              </button>
            )}
          </div>

          {!settled && settlementError && (
            <p className="mt-2 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs text-rose-700">
              {settlementError}
            </p>
          )}

          {/* Split Breakdown + Bar */}
          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3.5">
            <div className="grid gap-2 text-xs sm:grid-cols-3">
              <div>
                <span className="text-slate-500">Toplam Depozito</span>
                <p className="font-semibold text-indigo-900">{lease.deposit} tUSDC</p>
              </div>
              <div>
                <span className="text-slate-500">Ev Sahibi (Hasar Kesintisi)</span>
                <p className="font-semibold text-indigo-900">{previewLandlord} tUSDC</p>
              </div>
              <div>
                <span className="text-slate-500">Kiracı İadesi</span>
                <p className="font-semibold text-teal-700">{previewTenant} tUSDC</p>
              </div>
            </div>
            <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-slate-200">
              {landlordPct > 0 && (
                <div className="bg-indigo-900 transition-all" style={{ width: `${landlordPct}%` }} />
              )}
              {tenantPct > 0 && (
                <div className="bg-teal-500 transition-all" style={{ width: `${tenantPct}%` }} />
              )}
            </div>
          </div>

          {/* Güncel Bakiye (RPC) */}
          <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-indigo-900">Güncel bakiye (Devnet RPC)</span>
              <button
                type="button"
                onClick={fetchLiveBalances}
                disabled={balances.loading}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700 hover:underline disabled:opacity-50"
              >
                <RefreshCw className={`h-3 w-3 ${balances.loading ? "animate-spin" : ""}`} />
                <span>Yenile</span>
              </button>
            </div>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <div className="rounded-lg bg-slate-50 px-3 py-2">
                <span className="text-[11px] text-slate-500">Kiracı tUSDC</span>
                <p className="font-mono text-xs font-semibold text-indigo-900">
                  {fmtAmount(lease.settlement.tenantPreBalance)} → {fmtAmount(balances.tenant)} tUSDC
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 px-3 py-2">
                <span className="text-[11px] text-slate-500">Ev Sahibi tUSDC</span>
                <p className="font-mono text-xs font-semibold text-indigo-900">
                  {fmtAmount(lease.settlement.landlordPreBalance)} → {fmtAmount(balances.landlord)} tUSDC
                </p>
              </div>
            </div>
          </div>

          {/* Explorer Links & Kanıt Dosyasına Git */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {lease.settlement.landlordPayoutTx && (
                <ExplorerLink
                  signature={lease.settlement.landlordPayoutTx}
                  label="Ev Sahibi Tx"
                />
              )}
              {lease.settlement.tenantRefundTx && (
                <ExplorerLink
                  signature={lease.settlement.tenantRefundTx}
                  label="Kiracı İade Tx"
                />
              )}
              {lease.settlement.settlementTx && (
                <ExplorerLink
                  signature={lease.settlement.settlementTx}
                  label="Uzlaşma Mührü"
                />
              )}
            </div>

            <Link
              href="/kanit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-800"
            >
              <FileCheck2 className="h-3.5 w-3.5" />
              <span>Kanıt dosyasına git</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
