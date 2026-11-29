import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { readLease, writeLease } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const txSignature = String(body.txSignature || "").trim();
    if (!txSignature) {
      return NextResponse.json({ error: "txSignature gerekli." }, { status: 400 });
    }

    const lease = await readLease();
    if (!lease) {
      return NextResponse.json({ error: "Aktif kira kaydı bulunamadı." }, { status: 404 });
    }

    lease.depositPaid = true;
    lease.depositTx = txSignature;
    lease.events.push({
      id: crypto.randomUUID(),
      type: "DEPOSIT_PAID",
      title: "Depozito Demo Escrow'a Yatırıldı",
      description: `${lease.deposit} tUSDC güvence bedeli escrow cüzdanına transfer edildi.`,
      timestamp: new Date().toISOString(),
      txSignature,
      actor: lease.tenantWallet,
    });

    await writeLease(lease);
    return NextResponse.json({ lease });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Depozito kaydedilemedi." },
      { status: 500 }
    );
  }
}
