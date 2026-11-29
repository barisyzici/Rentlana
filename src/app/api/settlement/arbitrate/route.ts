import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { readLease, writeLease } from "@/lib/store";
import { finalizeSettlement } from "@/lib/settlement";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const arbitratorId = String(body.arbitratorId || "").trim();
    const label = String(body.label || arbitratorId).trim();
    const decision = body.decision as "approve_report" | "full_refund";

    if (!arbitratorId || (decision !== "approve_report" && decision !== "full_refund")) {
      return NextResponse.json({ error: "Geçersiz hakem oyu." }, { status: 400 });
    }

    const lease = await readLease();
    if (!lease || !lease.damageReport) {
      return NextResponse.json({ error: "Hasar raporu bulunamadı." }, { status: 404 });
    }
    if (lease.settlement.settled) {
      return NextResponse.json({ lease, onChainError: null });
    }

    const existingIdx = lease.settlement.arbitratorVotes.findIndex(
      (v) => v.arbitratorId === arbitratorId
    );
    const vote = {
      arbitratorId,
      label,
      decision,
      votedAt: new Date().toISOString(),
    };

    if (existingIdx >= 0) lease.settlement.arbitratorVotes[existingIdx] = vote;
    else lease.settlement.arbitratorVotes.push(vote);

    lease.events.push({
      id: crypto.randomUUID(),
      type: "ARBITRATION_VOTED",
      title: `${label} Oy Kullandı`,
      description:
        decision === "approve_report"
          ? "Karar: AI hasar raporu uygulansın"
          : "Karar: Depozito kiracıya tam iade edilsin",
      timestamp: vote.votedAt,
    });

    const approveCount = lease.settlement.arbitratorVotes.filter(
      (v) => v.decision === "approve_report"
    ).length;
    const refundCount = lease.settlement.arbitratorVotes.filter(
      (v) => v.decision === "full_refund"
    ).length;

    let onChainError: string | null = null;
    if (approveCount >= 2 || refundCount >= 2) {
      const isReportApproved = approveCount >= 2;
      const landlordPayout = isReportApproved
        ? lease.damageReport.cappedDeductionAmount
        : 0;
      const tenantRefund = Math.max(0, lease.deposit - landlordPayout);
      const res = await finalizeSettlement(
        lease,
        landlordPayout,
        tenantRefund,
        `Hakem çoğunluk kararı (${approveCount}-${refundCount})`
      );
      onChainError = res.onChainError;
    }

    await writeLease(lease);
    return NextResponse.json({ lease, onChainError });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Hakem oyu kaydedilemedi." },
      { status: 500 }
    );
  }
}
