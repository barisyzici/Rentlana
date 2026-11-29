"use client";

import React, { useState } from "react";
import { CheckCircle2, Gavel, Loader2, XCircle } from "lucide-react";
import { ExplorerLink } from "./ExplorerLink";
import type { LeaseData, Role } from "@/lib/types";

const ARBITRATORS = [
  { id: "hakem-1", label: "Hakem 1 (Avukat)" },
  { id: "hakem-2", label: "Hakem 2 (Gayrimenkul Uzmanı)" },
  { id: "hakem-3", label: "Hakem 3 (Topluluk Temsilcisi)" },
];

export function SettlementStepContent({
  lease,
  role,
  onUpdated,
  onError,
  onSuccess,
}: {
  lease: LeaseData;
  role: Role;
  onUpdated: (lease: LeaseData) => void;
  onError: (msg: string | null) => void;
  onSuccess?: (msg: string) => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);

  if (!lease.damageReport) {
    return (
      <p className="text-xs text-slate-500">
        Uzlaşma adımı, çıkış fotoğrafları ve AI hasar raporu oluşturulduktan sonra açılır.
      </p>
    );
  }

  const { landlordChoice, tenantChoice, arbitratorVotes, settled } = lease.settlement;
  const hasRejection = landlordChoice === "reject" || tenantChoice === "reject";
  const myChoice = role === "landlord" ? landlordChoice : tenantChoice;

  const previewLandlord = settled
    ? lease.settlement.landlordPayout || 0
    : lease.damageReport.cappedDeductionAmount;
  const previewTenant = settled
    ? lease.settlement.tenantRefund || 0
    : Math.max(0, lease.deposit - previewLandlord);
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
        onError(`Uzlaşma kaydedildi ancak zincir işleminde uyarı: ${data.onChainError}`);
      } else {
        onSuccess?.(choice === "accept" ? "Rapor onaylandı." : "Rapor reddedildi, hakem oylaması açıldı.");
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
        onError(`Hakem kararı uygulandı ancak zincir işleminde uyarı: ${data.onChainError}`);
      } else {
        onSuccess?.("Hakem oyu kaydedildi.");
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : "Hakem oyu kaydedilemedi.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-4 text-xs">
      {/* Horizontal Split Visualization */}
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

      {!settled && !hasRejection && (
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

      {hasRejection && !settled && (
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

      {settled && (
        <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-teal-950">
          <div className="flex items-center gap-2 font-semibold text-teal-800">
            <CheckCircle2 className="h-4 w-4" />
            <span>Depozito Dağıtımı Tamamlandı</span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-3">
            {lease.settlement.landlordPayoutTx && (
              <ExplorerLink
                signature={lease.settlement.landlordPayoutTx}
                label="Ev Sahibi Ödemesi"
              />
            )}
            {lease.settlement.tenantRefundTx && (
              <ExplorerLink
                signature={lease.settlement.tenantRefundTx}
                label="Kiracı İadesi"
              />
            )}
            {lease.settlement.settlementTx && (
              <ExplorerLink
                signature={lease.settlement.settlementTx}
                label="Uzlaşma Mührü"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
