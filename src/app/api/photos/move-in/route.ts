import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { readLease, sha256Hex, writeLease } from "@/lib/store";
import { sendMemoSeal } from "@/lib/solana";
import type { PhotoItem } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawPhotos = Array.isArray(body.photos) ? body.photos : [];

    if (rawPhotos.length < 2 || rawPhotos.length > 5) {
      return NextResponse.json(
        { error: "Lütfen en az 2, en fazla 5 giriş fotoğrafı yükleyin." },
        { status: 400 }
      );
    }

    const lease = await readLease();
    if (!lease) {
      return NextResponse.json({ error: "Aktif kira kaydı bulunamadı." }, { status: 404 });
    }

    const photos: PhotoItem[] = rawPhotos.map(
      (p: { name?: string; room?: string; dataUrl?: string }, idx: number) => {
        const dataUrl = String(p.dataUrl || "");
        return {
          name: String(p.name || `giris-${idx + 1}.jpg`),
          room: String(p.room || `Oda ${idx + 1}`),
          dataUrl,
          sha256: sha256Hex(dataUrl),
        };
      }
    );

    const combinedHash = sha256Hex(photos.map((p) => p.sha256).join("|"));
    lease.moveInPhotos = photos;
    lease.moveInHash = combinedHash;

    let sealError: string | null = null;
    try {
      const txSig = await sendMemoSeal({
        kind: "MOVE_IN_PHOTOS",
        leaseId: lease.id,
        sha256: combinedHash,
      });
      lease.moveInSealTx = txSig;
      lease.events.push({
        id: crypto.randomUUID(),
        type: "MOVE_IN_SEALED",
        title: "Giriş Fotoğrafları Mühürlendi",
        description: `${photos.length} adet giriş fotoğrafı tek SHA-256 özetiyle zincire mühürlendi.`,
        timestamp: new Date().toISOString(),
        txSignature: txSig,
        hash: combinedHash,
      });
    } catch (err) {
      sealError = err instanceof Error ? err.message : "Memo mühürleme başarısız.";
      lease.events.push({
        id: crypto.randomUUID(),
        type: "MOVE_IN_SEALED",
        title: "Giriş Fotoğrafları Kaydedildi (Mühür Bekliyor)",
        description: `${photos.length} adet fotoğraf hash'lendi: ${combinedHash.slice(0, 16)}...`,
        timestamp: new Date().toISOString(),
        hash: combinedHash,
      });
    }

    await writeLease(lease);
    return NextResponse.json({ lease, sealError });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Giriş fotoğrafları kaydedilemedi." },
      { status: 500 }
    );
  }
}
