"use client";

import React, { useState } from "react";
import { Camera, CheckCircle2, Sparkles, Upload } from "lucide-react";
import { ExplorerLink } from "./ExplorerLink";
import type { LeaseData } from "@/lib/types";

const DEFAULT_ROOMS = ["Salon", "Mutfak", "Yatak Odası", "Banyo", "Koridor"];

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Dosya okunamadı"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Görsel yüklenemedi"));
      img.onload = () => {
        const maxW = 720;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas desteklenmiyor"));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function makeDemoPhotoDataUrl(title: string, subtitle: string, bg: string, hasMark: boolean): string {
  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 480, 320);
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText(title, 28, 56);
  ctx.font = "16px sans-serif";
  ctx.fillStyle = "#475569";
  ctx.fillText(subtitle, 28, 90);
  if (hasMark) {
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(120, 150);
    ctx.lineTo(340, 220);
    ctx.stroke();
    ctx.fillStyle = "#dc2626";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText("Tespit edilen yüzey hasarı (demo)", 120, 250);
  } else {
    ctx.fillStyle = "#059669";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText("Temiz / Hasarsız teslim durumu", 28, 250);
  }
  return canvas.toDataURL("image/jpeg", 0.8);
}

const SEVERITY_MAP = {
  low: { label: "Düşük", cls: "bg-emerald-100 text-emerald-800" },
  medium: { label: "Orta", cls: "bg-amber-100 text-amber-800" },
  high: { label: "Yüksek", cls: "bg-red-100 text-red-800" },
};

export function PhotosReportSection({
  lease,
  onUpdated,
  onError,
}: {
  lease: LeaseData;
  onUpdated: (lease: LeaseData) => void;
  onError: (msg: string | null) => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [moveInDraft, setMoveInDraft] = useState<
    Array<{ name: string; room: string; dataUrl: string }>
  >([]);
  const [moveOutDraft, setMoveOutDraft] = useState<
    Array<{ name: string; room: string; dataUrl: string }>
  >([]);

  const handleFiles = async (
    files: FileList | null,
    setter: React.Dispatch<
      React.SetStateAction<Array<{ name: string; room: string; dataUrl: string }>>
    >
  ) => {
    if (!files) return;
    const selected = Array.from(files).slice(0, 5);
    const items = await Promise.all(
      selected.map(async (f, idx) => ({
        name: f.name,
        room: DEFAULT_ROOMS[idx % DEFAULT_ROOMS.length],
        dataUrl: await compressImageToDataUrl(f),
      }))
    );
    setter(items);
  };

  const loadDemoPhotos = (type: "in" | "out") => {
    if (type === "in") {
      setMoveInDraft([
        {
          name: "giris-salon.jpg",
          room: "Salon",
          dataUrl: makeDemoPhotoDataUrl("Salon - Giriş", "Teslim Anı Duvar", "#f1f5f9", false),
        },
        {
          name: "giris-mutfak.jpg",
          room: "Mutfak",
          dataUrl: makeDemoPhotoDataUrl("Mutfak - Giriş", "Teslim Anı Tezgah", "#f8fafc", false),
        },
      ]);
    } else {
      setMoveOutDraft([
        {
          name: "cikis-salon.jpg",
          room: "Salon",
          dataUrl: makeDemoPhotoDataUrl("Salon - Çıkış", "Tahliye Duvar", "#fef2f2", true),
        },
        {
          name: "cikis-mutfak.jpg",
          room: "Mutfak",
          dataUrl: makeDemoPhotoDataUrl("Mutfak - Çıkış", "Tahliye Tezgah", "#fffbeb", true),
        },
      ]);
    }
  };

  const submitMoveIn = async () => {
    onError(null);
    if (moveInDraft.length < 2 || moveInDraft.length > 5) {
      onError("Lütfen 2 ile 5 arasında giriş fotoğrafı seçin.");
      return;
    }
    setBusy("in");
    try {
      const res = await fetch("/api/photos/move-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photos: moveInDraft }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onUpdated(data.lease);
      if (data.sealError) {
        onError(`Fotoğraflar kaydedildi ama Memo mühürleme başarısız: ${data.sealError}`);
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : "Giriş fotoğrafları yüklenemedi.");
    } finally {
      setBusy(null);
    }
  };

  const submitMoveOut = async () => {
    onError(null);
    if (moveOutDraft.length < 2 || moveOutDraft.length > 5) {
      onError("Lütfen 2 ile 5 arasında çıkış fotoğrafı seçin.");
      return;
    }
    setBusy("out");
    try {
      const res = await fetch("/api/photos/move-out", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photos: moveOutDraft }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onUpdated(data.lease);
    } catch (err) {
      onError(err instanceof Error ? err.message : "AI hasar raporu oluşturulamadı.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* 5 & 6 Upload Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Move-In */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Camera className="h-5 w-5 text-emerald-600" />
              <h2 className="text-base font-bold text-slate-900">
                5. Giriş Fotoğrafları (2–5 adet)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => loadDemoPhotos("in")}
              className="text-xs font-medium text-emerald-700 hover:underline"
            >
              Demo Foto Yükle
            </button>
          </div>

          {lease.moveInPhotos.length > 0 ? (
            <div className="mt-3 space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>{lease.moveInPhotos.length} giriş fotoğrafı kaydedildi.</span>
                {lease.moveInSealTx && <ExplorerLink signature={lease.moveInSealTx} />}
              </div>
              {lease.moveInHash && (
                <p className="truncate font-mono text-[11px] text-slate-400">
                  Hash: {lease.moveInHash}
                </p>
              )}
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-xs font-medium text-slate-600 hover:bg-slate-100">
                <Upload className="h-4 w-4" />
                <span>2–5 fotoğraf seçin</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFiles(e.target.files, setMoveInDraft)}
                />
              </label>

              {moveInDraft.length > 0 && (
                <div className="grid grid-cols-2 gap-2">
                  {moveInDraft.map((p, i) => (
                    <div key={i} className="rounded-lg border border-slate-200 p-1.5">
                      <img
                        src={p.dataUrl}
                        alt={p.room}
                        className="h-20 w-full rounded object-cover"
                      />
                      <input
                        type="text"
                        value={p.room}
                        onChange={(e) => {
                          const next = [...moveInDraft];
                          next[i] = { ...next[i], room: e.target.value };
                          setMoveInDraft(next);
                        }}
                        className="mt-1 w-full rounded border border-slate-200 px-1.5 py-0.5 text-[11px]"
                      />
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={submitMoveIn}
                disabled={busy !== null || moveInDraft.length < 2}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {busy === "in" ? "Mühürleniyor..." : "Giriş Fotoğraflarını Mühürle"}
              </button>
            </div>
          )}
        </section>

        {/* Move-Out */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-emerald-600" />
              <h2 className="text-base font-bold text-slate-900">
                6. Çıkış Fotoğrafları & AI Rapor
              </h2>
            </div>
            <button
              type="button"
              onClick={() => loadDemoPhotos("out")}
              className="text-xs font-medium text-emerald-700 hover:underline"
            >
              Demo Foto Yükle
            </button>
          </div>

          <div className="mt-3 space-y-3">
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-xs font-medium text-slate-600 hover:bg-slate-100">
              <Upload className="h-4 w-4" />
              <span>2–5 çıkış fotoğrafı seçin</span>
              <input
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFiles(e.target.files, setMoveOutDraft)}
              />
            </label>

            {moveOutDraft.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {moveOutDraft.map((p, i) => (
                  <div key={i} className="rounded-lg border border-slate-200 p-1.5">
                    <img
                      src={p.dataUrl}
                      alt={p.room}
                      className="h-20 w-full rounded object-cover"
                    />
                    <input
                      type="text"
                      value={p.room}
                      onChange={(e) => {
                        const next = [...moveOutDraft];
                        next[i] = { ...next[i], room: e.target.value };
                        setMoveOutDraft(next);
                      }}
                      className="mt-1 w-full rounded border border-slate-200 px-1.5 py-0.5 text-[11px]"
                    />
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={submitMoveOut}
              disabled={busy !== null || lease.moveInPhotos.length < 2 || moveOutDraft.length < 2}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {busy === "out"
                ? "AI Karşılaştırıyor..."
                : "Çıkış Fotoğraflarını Yükle & Hasar Raporu Al"}
            </button>
          </div>
        </section>
      </div>

      {/* Side-by-side Comparison + AI Damage Report */}
      {lease.damageReport && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900">
              Giriş / Çıkış Karşılaştırma ve Hasar Raporu
            </h3>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
              AI önerisi, bağlayıcı değildir
            </span>
          </div>

          {/* Side-by-side photos */}
          <div className="mt-4 space-y-3">
            {lease.moveInPhotos.map((inPhoto, idx) => {
              const outPhoto = lease.moveOutPhotos[idx];
              return (
                <div
                  key={idx}
                  className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-2"
                >
                  <div>
                    <span className="text-[11px] font-semibold uppercase text-slate-500">
                      Giriş — {inPhoto.room}
                    </span>
                    <img
                      src={inPhoto.dataUrl}
                      alt={`Giriş ${inPhoto.room}`}
                      className="mt-1 h-40 w-full rounded-lg object-cover"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold uppercase text-slate-500">
                      Çıkış — {outPhoto?.room || inPhoto.room}
                    </span>
                    {outPhoto ? (
                      <img
                        src={outPhoto.dataUrl}
                        alt={`Çıkış ${outPhoto.room}`}
                        className="mt-1 h-40 w-full rounded-lg object-cover"
                      />
                    ) : (
                      <div className="mt-1 flex h-40 items-center justify-center rounded-lg bg-slate-200 text-xs text-slate-500">
                        Karşılık fotoğraf yok
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Report Items */}
          <div className="mt-5 space-y-2">
            {lease.damageReport.items.map((item, idx) => {
              const sev = SEVERITY_MAP[item.severity] || SEVERITY_MAP.low;
              return (
                <div
                  key={idx}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-xs"
                >
                  <div>
                    <span className="font-bold text-slate-900">{item.room}: </span>
                    <span className="text-slate-700">{item.finding}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 font-semibold ${sev.cls}`}>
                      {sev.label}
                    </span>
                    <span className="font-semibold text-slate-800">
                      %{item.suggestedDeductionPercent}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 rounded-xl bg-slate-900 p-4 text-xs text-white">
            <p className="leading-relaxed text-slate-200">{lease.damageReport.summary}</p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-700 pt-3">
              <span>
                Toplam Önerilen Kesinti: <strong>%{lease.damageReport.totalSuggestedPercent}</strong>
              </span>
              <span>
                Depozito Tavanlı Kesinti:{" "}
                <strong className="text-emerald-400">
                  {lease.damageReport.cappedDeductionAmount} tUSDC
                </strong>{" "}
                (Maks. {lease.deposit} tUSDC)
              </span>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
