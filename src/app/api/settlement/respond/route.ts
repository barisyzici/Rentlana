import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { readLease, writeLease } from "@/lib/store";
import { finalizeSettlement } from "@/lib/settlement";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const role = body.role as "landlord" | "tenant";
    const choice = body.choice as "accept" | "reject";

    if ((role !== "landlord" && role !== "tenant") || (choice !== "accept" && choice !== "reject")) {
      return NextResponse.json({ error: "Geçersiz seçim." }, { status: 400 });
    }

    const lease = await readLease();
    if (!lease || !lease.damageReport) {
      return NextResponse.json(
        { error: "Önce AI hasar raporu oluşturulmalıdır." },
        { status: 404 }
      );
    }
    if (lease.settlement.settled) {
      return NextResponse.json({ lease, onChainError: null });
    }

    if (role === "landlord") lease.settlement.landlordChoice = choice;
    else lease.settlement.tenantChoice = choice;

    lease.events.push({
      id: crypto.randomUUID(),
      type: "SETTLEMENT_ACCEPTED",
      title: `${role === "landlord" ? "Ev Sahibi" : "Kiracı"} Raporu ${
        choice === "accept" ? "Onayladı" : "Reddetti"
      }`,
      description:
        choice === "accept"
          ? "AI hasar raporu ve kesinti tutarı kabul edildi."
          : "Rapor reddedildi; hakem oylaması süreci açıldı.",
      timestamp: new Date().toISOString(),
    });

    let onChainError: string | null = null;
    if (
      lease.settlement.landlordChoice === "accept" &&
      lease.settlement.tenantChoice === "accept"
    ) {
      const landlordPayout = lease.damageReport.cappedDeductionAmount;
      const tenantRefund = Math.max(0, lease.deposit - landlordPayout);
      const res = await finalizeSettlement(
        lease,
        landlordPayout,
        tenantRefund,
        "Tarafların ortak onayı"
      );
      onChainError = res.onChainError;
    }

    await writeLease(lease);
    return NextResponse.json({ lease, onChainError });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Uzlaşma yanıtı kaydedilemedi." },
      { status: 500 }
    );
  }
}
