import { NextRequest, NextResponse } from "next/server";
import { createSeedLease } from "@/lib/store";

export async function POST(req: NextRequest) {
  let landlordWallet: string | undefined;
  let tenantWallet: string | undefined;
  try {
    const body = await req.json();
    landlordWallet = body?.landlordWallet;
    tenantWallet = body?.tenantWallet;
  } catch {
    // optional body
  }
  const lease = createSeedLease(landlordWallet, tenantWallet);
  return NextResponse.json({ lease });
}
