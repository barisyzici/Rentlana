"use client";

import React, { useState } from "react";
import { CheckCircle2, Gavel, Scale, XCircle } from "lucide-react";
import { ExplorerLink } from "./ExplorerLink";
import type { LeaseData, Role } from "@/lib/types";

const ARBITRATORS = [
  { id: "hakem-1", label: "Hakem 1 (Avukat)" },
  { id: "hakem-2", label: "Hakem 2 (Gayrimenkul Uzmanı)" },
  { id: "hakem-3", label: "Hakem 3 (Topluluk Temsilcisi)" },
];

export function SettlementSection({
  lease,
  role,
  onUpdated,
  onError,
}: {
  lease: LeaseData;
  role: Role;
  onUpdated: (lease: LeaseData) => void;
  onError: (msg: string | null) => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);

  if (!lease.damageReport) return null;

  const { landlordChoice, tenantChoice, arbitratorVotes, settled } = lease.settlement;
  const hasRejection = landlordChoice === "reject" || tenantChoice === "reject";
  const myChoice = role === "landlord" ? landlordChoice : tenantChoice;

  const respond = async (choice: "accept" | "reject") => {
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
        onError(`Uzlaşma kaydedildi ancak zincir işleminde uyarı: ${data.onChainError}`);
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
        onError(`Hakem kararı uygulandı ancak zincir işleminde uyarı: ${data.onChainError}`);
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : "Hakem oyu kaydedilemedi.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-2">
        <Scale className="h-5 w-5 text-emerald-600" />
        <h2 className="text-base font-bold text-slate-900">
          7. Depozito Uzlaşması ve Hakem Tahkimi
        </h2>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-xs">
          <span className="font-semibold text-slate-800">Ev Sahibi Kararı</span>
          <span className="font-semibold">
            {landlordChoice === "accept" ? (
              <span className="text-emerald-700">Kabul Etti</span>
            ) : landlordChoice === "reject" ? (
              <span className="text-red-700">Reddetti</span>
            ) : (
              <span className="text-amber-700">Bekliyor</span>
            )}
          </span>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-xs">
          <span className="font-semibold text-slate-800">Kiracı Kararı</span>
          <span className="font-semibold">
            {tenantChoice === "accept" ? (
              <span className="text-emerald-700">Kabul Etti</span>
            ) : tenantChoice === "reject" ? (
              <span className="text-red-700">Reddetti</span>
            ) : (
              <span className="text-amber-700">Bekliyor</span>
            )}
          </span>
        </div>
      </div>

      {!settled && !hasRejection && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => respond("accept")}
            disabled={busy !== null || myChoice === "accept"}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <CheckCircle2 className="h-4 w-4" />
            {role === "landlord" ? "Ev Sahibi" : "Kiracı"} Olarak Kabul Et
          </button>
          <button
            type="button"
            onClick={() => respond("reject")}
            disabled={busy !== null}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
          >
            <XCircle className="h-4 w-4" />
            Reddet (Hakeme Git)
          </button>
        </div>
      )}

      {/* Hakem Oylaması */}
      {hasRejection && !settled && (
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/60 p-4">
          <div className="flex items-center gap-2">
            <Gavel className="h-4 w-4 text-amber-700" />
            <h3 className="text-sm font-bold text-amber-950">
              Hakem Oylaması (Çoğunluk 2/3 Karar Verir)
            </h3>
          </div>
          <p className="mt-1 text-xs text-amber-900">
            Taraflardan biri raporu reddetti. 3 demo hakemin oylarıyla depozito dağılımı belirlenir.
          </p>

          <div className="mt-3 space-y-2">
            {ARBITRATORS.map((arb) => {
              const vote = arbitratorVotes.find((v) => v.arbitratorId === arb.id);
              return (
                <div
                  key={arb.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-white p-2.5 text-xs"
                >
                  <span className="font-semibold text-slate-800">{arb.label}</span>
                  {vote ? (
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-700">
                      Oy:{" "}
                      {vote.decision === "approve_report"
                        ? "AI Raporunu Onayla"
                        : "Tam İade"}
                    </span>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => voteArbitrator(arb.id, arb.label, "approve_report")}
                        disabled={busy !== null}
                        className="rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                      >
                        Raporu Onayla
                      </button>
                      <button
                        type="button"
                        onClick={() => voteArbitrator(arb.id, arb.label, "full_refund")}
                        disabled={busy !== null}
                        className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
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

      {/* Settled Result */}
      {settled && (
        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-950">
          <div className="flex items-center gap-2 font-bold text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            <span>Depozito Dağıtımı Tamamlandı</span>
          </div>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <div>
              Ev Sahibi Payı: <strong>{lease.settlement.landlordPayout} tUSDC</strong>
              {lease.settlement.landlordPayoutTx && (
                <div className="mt-1">
                  <ExplorerLink signature={lease.settlement.landlordPayoutTx} />
                </div>
              )}
            </div>
            <div>
              Kiracı İadesi: <strong>{lease.settlement.tenantRefund} tUSDC</strong>
              {lease.settlement.tenantRefundTx && (
                <div className="mt-1">
                  <ExplorerLink signature={lease.settlement.tenantRefundTx} />
                </div>
              )}
            </div>
          </div>
          {lease.settlement.settlementTx && (
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-emerald-200 pt-2">
              <span className="font-semibold">Uzlaşma Memo Mührü:</span>
              <ExplorerLink signature={lease.settlement.settlementTx} />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
