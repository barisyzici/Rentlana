import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { readLease, writeLease } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const txSignature = String(body.txSignature || "").trim();
    const bankReceiptNo = body.bankReceiptNo ? String(body.bankReceiptNo).trim() : undefined;
    const month = Number(body.month);

    if (!txSignature || !month) {
      return NextResponse.json(
        { error: "txSignature ve month alanları zorunludur." },
        { status: 400 }
      );
    }

    const lease = await readLease();
    if (!lease) {
      return NextResponse.json({ error: "Aktif kira kaydı bulunamadı." }, { status: 404 });
    }

    const paidAt = new Date().toISOString();
    lease.rentPayments.push({
      month,
      amount: lease.monthlyRent,
      txSignature,
      bankReceiptNo: bankReceiptNo || undefined,
      paidAt,
    });

    lease.events.push({
      id: crypto.randomUUID(),
      type: "RENT_PAID",
      title: `${month}. Ay Kirası Ödendi`,
      description: `${lease.monthlyRent} tUSDC ev sahibine gönderildi.${
        bankReceiptNo ? ` Banka dekont no: ${bankReceiptNo}` : ""
      }`,
      timestamp: paidAt,
      txSignature,
      actor: lease.tenantWallet,
    });

    await writeLease(lease);
    return NextResponse.json({ lease });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Kira ödemesi kaydedilemedi." },
      { status: 500 }
    );
  }
}
