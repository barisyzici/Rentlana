import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { readLease, sha256Hex, writeLease } from "@/lib/store";
import { generateDamageReport } from "@/lib/ai";
import type { PhotoItem } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawPhotos = Array.isArray(body.photos) ? body.photos : [];

    if (rawPhotos.length < 2 || rawPhotos.length > 5) {
      return NextResponse.json(
        { error: "Lütfen en az 2, en fazla 5 çıkış fotoğrafı yükleyin." },
        { status: 400 }
      );
    }

    const lease = await readLease();
    if (!lease) {
      return NextResponse.json({ error: "Aktif kira kaydı bulunamadı." }, { status: 404 });
    }
    if (lease.moveInPhotos.length < 2) {
      return NextResponse.json(
        { error: "Önce en az 2 giriş fotoğrafı yüklenmelidir." },
        { status: 400 }
      );
    }

    const moveOutPhotos: PhotoItem[] = rawPhotos.map(
      (p: { name?: string; room?: string; dataUrl?: string }, idx: number) => {
        const dataUrl = String(p.dataUrl || "");
        return {
          name: String(p.name || `cikis-${idx + 1}.jpg`),
          room: String(p.room || lease.moveInPhotos[idx]?.room || `Oda ${idx + 1}`),
          dataUrl,
          sha256: sha256Hex(dataUrl),
        };
      }
    );

    const report = await generateDamageReport({
      category: lease.category || "konut",
      moveInPhotos: lease.moveInPhotos,
      moveOutPhotos,
      deposit: lease.deposit,
    });

    lease.moveOutPhotos = moveOutPhotos;
    lease.damageReport = report;
    lease.settlement.landlordChoice = undefined;
    lease.settlement.tenantChoice = undefined;
    lease.settlement.arbitratorVotes = [];
    lease.events.push({
      id: crypto.randomUUID(),
      type: "MOVE_OUT_REPORTED",
      title: "AI Hasar Karşılaştırma Raporu Oluşturuldu",
      description: `Önerilen kesinti: %${report.totalSuggestedPercent} (${report.cappedDeductionAmount} tUSDC / ${lease.deposit} tUSDC).`,
      timestamp: report.generatedAt,
    });

    await writeLease(lease);
    return NextResponse.json({ lease });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Hasar raporu oluşturulamadı." },
      { status: 500 }
    );
  }
}
