import { NextResponse } from "next/server";
import { readLease, writeLease } from "@/lib/store";

export async function POST() {
  const lease = readLease();
  if (!lease) {
    return NextResponse.json({ error: "Aktif kira kaydı bulunamadı." }, { status: 404 });
  }

  if (lease.currentMonth < lease.months) {
    lease.currentMonth += 1;
    writeLease(lease);
  }

  return NextResponse.json({ lease });
}
