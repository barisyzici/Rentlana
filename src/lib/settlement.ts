import crypto from "crypto";
import { PublicKey } from "@solana/web3.js";
import { getAccount, getAssociatedTokenAddress } from "@solana/spl-token";
import { sha256Hex } from "./store";
import {
  getConnection,
  getTusdcMint,
  sendMemoSeal,
  transferFromEscrow,
  TUSDC_DECIMALS,
} from "./solana";
import type { LeaseData } from "./types";

async function readTusdcBalanceSafe(ownerAddress: string): Promise<number | undefined> {
  try {
    const connection = getConnection();
    const mint = getTusdcMint();
    const owner = new PublicKey(ownerAddress);
    const ata = await getAssociatedTokenAddress(mint, owner);
    const acc = await getAccount(connection, ata);
    return Number(acc.amount) / 10 ** TUSDC_DECIMALS;
  } catch {
    return 0;
  }
}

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
  const settlementHash = lease.settlement.settlementHash || sha256Hex(payloadStr);

  lease.settlement.pendingLandlordPayout = landlordPayout;
  lease.settlement.pendingTenantRefund = tenantRefund;
  lease.settlement.pendingReason = reason;
  lease.settlement.landlordPayout = landlordPayout;
  lease.settlement.tenantRefund = tenantRefund;
  lease.settlement.settlementHash = settlementHash;

  if (lease.settlement.landlordPreBalance === undefined) {
    lease.settlement.landlordPreBalance = await readTusdcBalanceSafe(lease.landlordWallet);
  }
  if (lease.settlement.tenantPreBalance === undefined) {
    lease.settlement.tenantPreBalance = await readTusdcBalanceSafe(lease.tenantWallet);
  }

  const errors: string[] = [];

  if (landlordPayout > 0 && !lease.settlement.landlordPayoutTx) {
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

  if (tenantRefund > 0 && !lease.settlement.tenantRefundTx) {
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

  if (!lease.settlement.settlementTx) {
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
  }

  const transfersDone =
    (landlordPayout <= 0 || Boolean(lease.settlement.landlordPayoutTx)) &&
    (tenantRefund <= 0 || Boolean(lease.settlement.tenantRefundTx));

  if (transfersDone && errors.length === 0) {
    lease.settlement.settled = true;
    lease.settlement.settlementError = undefined;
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
    return { onChainError: null };
  }

  const errorMsg = errors.join(" | ") || "Dağıtım işlemi tamamlanamadı.";
  lease.settlement.settled = false;
  lease.settlement.settlementError = errorMsg;
  return { onChainError: errorMsg };
}
