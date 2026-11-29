import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { PublicKey } from "@solana/web3.js";
import { clearLease, readLease, sha256Hex, writeLease } from "@/lib/store";
import { getEscrowKeypair } from "@/lib/solana";
import { generateContractDraft } from "@/lib/ai";
import type { LeaseCategory, LeaseData } from "@/lib/types";

const VALID_CATEGORIES: LeaseCategory[] = ["konut", "arac", "gelinlik", "ekipman"];

export async function GET() {
  const lease = await readLease();
  let escrowPublicKey: string | null = null;
  try {
    escrowPublicKey = getEscrowKeypair().publicKey.toBase58();
  } catch {
    escrowPublicKey = null;
  }
  return NextResponse.json({
    lease,
    escrowPublicKey,
    tusdcMint: process.env.NEXT_PUBLIC_TUSDC_MINT?.trim() || null,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawCat = String(body.category || "konut") as LeaseCategory;
    const category: LeaseCategory = VALID_CATEGORIES.includes(rawCat) ? rawCat : "konut";
    const address = String(body.address || "").trim();
    const landlordWallet = String(body.landlordWallet || "").trim();
    const tenantWallet = String(body.tenantWallet || "").trim();
    const monthlyRent = Number(body.monthlyRent);
    const deposit = Number(body.deposit);
    const months = Number(body.months);

    if (!address || !landlordWallet || !tenantWallet || !monthlyRent || !deposit || !months) {
      return NextResponse.json(
        { error: "Tüm kira alanları zorunludur." },
        { status: 400 }
      );
    }

    try {
      new PublicKey(landlordWallet);
      new PublicKey(tenantWallet);
    } catch {
      return NextResponse.json(
        { error: "Geçerli bir Solana adresi girin" },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const draft = await generateContractDraft({
      category,
      address,
      landlordWallet,
      tenantWallet,
      monthlyRent,
      deposit,
      months,
    });
    const contractHash = sha256Hex(draft.text);

    const lease: LeaseData = {
      id: `lease-${Date.now()}`,
      category,
      address,
      landlordWallet,
      tenantWallet,
      monthlyRent,
      deposit,
      months,
      currentMonth: 1,
      createdAt: now,
      contractText: draft.text,
      contractHash,
      depositPaid: false,
      rentPayments: [],
      moveInPhotos: [],
      moveOutPhotos: [],
      settlement: {
        arbitratorVotes: [],
        settled: false,
      },
      events: [
        {
          id: crypto.randomUUID(),
          type: "LEASE_CREATED",
          title: "Kira Kaydı Oluşturuldu",
          description: `${address} için ${months} aylık kira (${monthlyRent} tUSDC/ay, depozito ${deposit} tUSDC).`,
          timestamp: now,
        },
        {
          id: crypto.randomUUID(),
          type: "CONTRACT_DRAFTED",
          title: draft.isMock ? "Sözleşme Taslağı Hazırlandı (Demo AI)" : "Sözleşme Taslağı Hazırlandı (AI)",
          description: `SHA-256: ${contractHash.slice(0, 16)}...`,
          timestamp: now,
          hash: contractHash,
        },
      ],
    };

    await writeLease(lease);
    return NextResponse.json({
      lease,
      tbk342Warning: category === "konut" && deposit > monthlyRent * 3,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Kira oluşturulamadı." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  await clearLease();
  return NextResponse.json({ ok: true });
}
