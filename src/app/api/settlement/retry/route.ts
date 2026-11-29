import { NextResponse } from "next/server";
import { readLease, writeLease } from "@/lib/store";
import { finalizeSettlement } from "@/lib/settlement";

export async function POST() {
  try {
    const lease = await readLease();
    if (!lease || !lease.damageReport) {
      return NextResponse.json(
        { error: "Aktif kira veya hasar raporu bulunamadı." },
        { status: 404 }
      );
    }

    if (lease.settlement.settled) {
      return NextResponse.json({ lease, onChainError: null });
    }

    const landlordPayout =
      lease.settlement.pendingLandlordPayout ??
      lease.damageReport.cappedDeductionAmount;
    const tenantRefund =
      lease.settlement.pendingTenantRefund ??
      Math.max(0, lease.deposit - landlordPayout);
    const reason = lease.settlement.pendingReason || "Tekrar deneme";

    const res = await finalizeSettlement(
      lease,
      landlordPayout,
      tenantRefund,
      reason
    );
    await writeLease(lease);

    return NextResponse.json({ lease, onChainError: res.onChainError });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Dağıtım tekrar denenemedi." },
      { status: 500 }
    );
  }
}
