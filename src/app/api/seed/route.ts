import { NextRequest, NextResponse } from "next/server";
import { PublicKey } from "@solana/web3.js";
import { createSeedLease } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const landlordWallet = String(body?.landlordWallet || "").trim();
    const tenantWallet = String(body?.tenantWallet || "").trim();

    if (!landlordWallet || !tenantWallet) {
      return NextResponse.json(
        { error: "Ev sahibi ve kiracı Solana adresleri zorunludur." },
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

    const demoType = body?.demoType === "arac" ? "arac" : "konut";
    const lease = await createSeedLease(landlordWallet, tenantWallet, demoType);
    return NextResponse.json({ lease });
  } catch {
    return NextResponse.json(
      { error: "Geçerli bir Solana adresi girin" },
      { status: 400 }
    );
  }
}
