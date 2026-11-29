import { NextResponse } from "next/server";
import crypto from "crypto";
import { readLease, sha256Hex, writeLease } from "@/lib/store";
import { generateContractDraft } from "@/lib/ai";

export async function POST() {
  const lease = await readLease();
  if (!lease) {
    return NextResponse.json({ error: "Aktif kira kaydı bulunamadı." }, { status: 404 });
  }

  const draft = await generateContractDraft({
    category: lease.category || "konut",
    address: lease.address,
    landlordWallet: lease.landlordWallet,
    tenantWallet: lease.tenantWallet,
    monthlyRent: lease.monthlyRent,
    deposit: lease.deposit,
    months: lease.months,
  });

  const now = new Date().toISOString();
  lease.contractText = draft.text;
  lease.contractHash = sha256Hex(draft.text);
  lease.landlordSignature = undefined;
  lease.tenantSignature = undefined;
  lease.contractSealTx = undefined;
  lease.events.push({
    id: crypto.randomUUID(),
    type: "CONTRACT_DRAFTED",
    title: "Sözleşme Taslağı Yenilendi",
    description: `SHA-256: ${lease.contractHash.slice(0, 16)}...`,
    timestamp: now,
    hash: lease.contractHash,
  });

  await writeLease(lease);
  return NextResponse.json({ lease });
}
