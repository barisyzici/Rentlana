import crypto from "crypto";
import { sha256Hex } from "./store";
import { sendMemoSeal, transferFromEscrow } from "./solana";
import type { LeaseData } from "./types";

export async function finalizeSettlement(
  lease: LeaseData,
  landlordPayout: number,
  tenantRefund: number,
  reason: string
): Promise<{ onChainError: string | null }> {
  const now = new Date().toISOString();
  const payloadStr = JSON.stringify({
    leaseId: lease.id,
    landlordPayout,
    tenantRefund,
    reason,
    ts: now,
  });
  const settlementHash = sha256Hex(payloadStr);

  lease.settlement.settled = true;
  lease.settlement.landlordPayout = landlordPayout;
  lease.settlement.tenantRefund = tenantRefund;
  lease.settlement.settlementHash = settlementHash;

  const errors: string[] = [];

  if (landlordPayout > 0) {
    try {
      lease.settlement.landlordPayoutTx = await transferFromEscrow(
        lease.landlordWallet,
        landlordPayout
      );
    } catch (err) {
      errors.push(
        `Ev sahibi transferi: ${err instanceof Error ? err.message : "Başarısız"}`
      );
    }
  }

  if (tenantRefund > 0) {
    try {
      lease.settlement.tenantRefundTx = await transferFromEscrow(
        lease.tenantWallet,
        tenantRefund
      );
    } catch (err) {
      errors.push(
        `Kiracı iadesi: ${err instanceof Error ? err.message : "Başarısız"}`
      );
    }
  }

  try {
    lease.settlement.settlementTx = await sendMemoSeal({
      kind: "SETTLEMENT_SEAL",
      leaseId: lease.id,
      sha256: settlementHash,
    });
  } catch (err) {
    errors.push(
      `Memo mührü: ${err instanceof Error ? err.message : "Başarısız"}`
    );
  }

  lease.events.push({
    id: crypto.randomUUID(),
    type: "DEPOSIT_SETTLED",
    title: "Depozito Uzlaşması Tamamlandı",
    description: `${reason}. Ev Sahibi: ${landlordPayout} tUSDC, Kiracı İadesi: ${tenantRefund} tUSDC.`,
    timestamp: now,
    txSignature:
      lease.settlement.settlementTx ||
      lease.settlement.tenantRefundTx ||
      lease.settlement.landlordPayoutTx,
    hash: settlementHash,
  });

  return { onChainError: errors.length > 0 ? errors.join(" | ") : null };
}
