import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { readLease, writeLease } from "@/lib/store";
import { sendMemoSeal } from "@/lib/solana";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const role = body.role as "landlord" | "tenant";
    const signature = String(body.signature || "").trim();

    if (role !== "landlord" && role !== "tenant") {
      return NextResponse.json({ error: "Geçersiz rol." }, { status: 400 });
    }
    if (!signature) {
      return NextResponse.json({ error: "Cüzdan imzası gerekli." }, { status: 400 });
    }

    const lease = await readLease();
    if (!lease || !lease.contractHash) {
      return NextResponse.json({ error: "Sözleşme taslağı bulunamadı." }, { status: 404 });
    }

    const now = new Date().toISOString();
    if (role === "landlord") {
      lease.landlordSignature = signature;
    } else {
      lease.tenantSignature = signature;
    }

    lease.events.push({
      id: crypto.randomUUID(),
      type: "CONTRACT_SIGNED",
      title: `${role === "landlord" ? "Ev Sahibi" : "Kiracı"} Sözleşmeyi İmzaladı`,
      description: `Cüzdan imzası kaydedildi (${signature.slice(0, 12)}...).`,
      timestamp: now,
      actor: role === "landlord" ? lease.landlordWallet : lease.tenantWallet,
    });

    let sealError: string | null = null;
    if (lease.landlordSignature && lease.tenantSignature && !lease.contractSealTx) {
      try {
        const txSig = await sendMemoSeal({
          kind: "CONTRACT_SEAL",
          leaseId: lease.id,
          sha256: lease.contractHash,
        });
        lease.contractSealTx = txSig;
        lease.events.push({
          id: crypto.randomUUID(),
          type: "CONTRACT_SEALED",
          title: "Sözleşme Hash'i Solana'ya Mühürlendi",
          description: `Memo tx ile SHA-256 özeti zincire yazıldı.`,
          timestamp: new Date().toISOString(),
          txSignature: txSig,
          hash: lease.contractHash,
        });
      } catch (err) {
        sealError = err instanceof Error ? err.message : "Memo mühürleme başarısız.";
      }
    }

    await writeLease(lease);
    return NextResponse.json({ lease, sealError });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "İmza kaydedilemedi." },
      { status: 500 }
    );
  }
}
