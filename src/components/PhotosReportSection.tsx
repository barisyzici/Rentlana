"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, Upload } from "lucide-react";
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
  ctx.fillStyle = "#1e1b4b";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText(title, 28, 56);
  ctx.font = "16px sans-serif";
  ctx.fillStyle = "#475569";
  ctx.fillText(subtitle, 28, 90);
  if (hasMark) {
    ctx.strokeStyle = "#e11d48";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(120, 150);
    ctx.lineTo(340, 220);
    ctx.stroke();
    ctx.fillStyle = "#e11d48";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText("Tespit edilen yüzey hasarı (demo)", 120, 250);
  } else {
    ctx.fillStyle = "#0d9488";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText("Temiz / Hasarsız teslim durumu", 28, 250);
  }
  return canvas.toDataURL("image/jpeg", 0.8);
}

const SEVERITY_MAP = {
  low: { label: "Düşük", cls: "bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-200" },
  medium: { label: "Orta", cls: "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200" },
  high: { label: "Yüksek", cls: "bg-rose-50 text-rose-800 ring-1 ring-inset ring-rose-200" },
};

export function MoveInPhotosContent({
  lease,
  onUpdated,
  onError,
  onSuccess,
}: {
  lease: LeaseData;
  onUpdated: (lease: LeaseData) => void;
  onError: (msg: string | null) => void;
  onSuccess?: (msg: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<Array<{ name: string; room: string; dataUrl: string }>>([]);

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;
    const selected = Array.from(files).slice(0, 5);
    const items = await Promise.all(
      selected.map(async (f, idx) => ({
        name: f.name,
        room: DEFAULT_ROOMS[idx % DEFAULT_ROOMS.length],
        dataUrl: await compressImageToDataUrl(f),
      }))
    );
    setDraft(items);
  };

  const loadDemo = () => {
    setDraft([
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
  };

  const submit = async () => {
    if (busy) return;
    onError(null);
    if (draft.length < 2 || draft.length > 5) {
      onError("Lütfen 2 ile 5 arasında giriş fotoğrafı seçin.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/photos/move-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photos: draft }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onUpdated(data.lease);
      if (data.sealError) {
        onError(`Fotoğraflar kaydedildi ama Memo mühürleme başarısız: ${data.sealError}`);
      } else {
        onSuccess?.("Giriş fotoğrafları SHA-256 ile Solana'ya mühürlendi.");
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : "Giriş fotoğrafları yüklenemedi.");
    } finally {
      setBusy(false);
    }
  };

  if (lease.moveInPhotos.length > 0) {
    return (
      <div className="space-y-3 text-xs">
        <div className="flex flex-wrap items-center gap-2 text-teal-800">
          <CheckCircle2 className="h-4 w-4 text-teal-500" />
          <span className="font-medium">{lease.moveInPhotos.length} giriş fotoğrafı kaydedildi.</span>
          {lease.moveInSealTx && <ExplorerLink signature={lease.moveInSealTx} />}
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {lease.moveInPhotos.map((p, i) => (
            <div key={i} className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              <img src={p.dataUrl} alt={p.room} className="h-24 w-full object-cover" />
              <p className="truncate px-2 py-1 text-[11px] font-medium text-slate-700">{p.room}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 text-xs">
      <div className="flex items-center justify-between">
        <span className="text-slate-600">Taşınmazı teslim alırken 2–5 fotoğraf yükleyin.</span>
        <button
          type="button"
          onClick={loadDemo}
          className="font-medium text-indigo-900 hover:underline"
        >
          Örnek foto yükle
        </button>
      </div>

      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 font-medium text-slate-600 transition hover:bg-slate-100">
        <Upload className="h-4 w-4" />
        <span>2–5 fotoğraf seçin</span>
        <input
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </label>

      {draft.length > 0 && (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {draft.map((p, i) => (
            <div key={i} className="rounded-xl border border-slate-200 p-1.5">
              <img src={p.dataUrl} alt={p.room} className="h-20 w-full rounded-lg object-cover" />
              <input
                type="text"
                value={p.room}
                onChange={(e) => {
                  const next = [...draft];
                  next[i] = { ...next[i], room: e.target.value };
                  setDraft(next);
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-2 py-1 text-[11px]"
              />
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={submit}
        disabled={busy || draft.length < 2}
        className="inline-flex items-center gap-2 rounded-xl bg-indigo-900 px-4 py-2.5 font-semibold text-white transition hover:bg-indigo-800 disabled:opacity-50"
      >
        {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
        <span>{busy ? "Mühürleniyor..." : "Giriş Fotoğraflarını Mühürle"}</span>
      </button>
    </div>
  );
}

export function MoveOutReportContent({
  lease,
  onUpdated,
  onError,
  onSuccess,
}: {
  lease: LeaseData;
  onUpdated: (lease: LeaseData) => void;
  onError: (msg: string | null) => void;
  onSuccess?: (msg: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<Array<{ name: string; room: string; dataUrl: string }>>([]);

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;
    const selected = Array.from(files).slice(0, 5);
    const items = await Promise.all(
      selected.map(async (f, idx) => ({
        name: f.name,
        room: lease.moveInPhotos[idx]?.room || DEFAULT_ROOMS[idx % DEFAULT_ROOMS.length],
        dataUrl: await compressImageToDataUrl(f),
      }))
    );
    setDraft(items);
  };

  const loadDemo = () => {
    setDraft([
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
  };

  const submit = async () => {
    if (busy) return;
    onError(null);
    if (draft.length < 2 || draft.length > 5) {
      onError("Lütfen 2 ile 5 arasında çıkış fotoğrafı seçin.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/photos/move-out", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photos: draft }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onUpdated(data.lease);
      onSuccess?.("AI hasar karşılaştırma raporu oluşturuldu.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "AI hasar raporu oluşturulamadı.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5 text-xs">
      {!lease.damageReport && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-slate-600">Tahliye sırasında 2–5 çıkış fotoğrafı yükleyin.</span>
            <button
              type="button"
              onClick={loadDemo}
              className="font-medium text-indigo-900 hover:underline"
            >
              Örnek foto yükle
            </button>
          </div>

          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 font-medium text-slate-600 transition hover:bg-slate-100">
            <Upload className="h-4 w-4" />
            <span>2–5 çıkış fotoğrafı seçin</span>
            <input
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
          </label>

          {draft.length > 0 && (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {draft.map((p, i) => (
                <div key={i} className="rounded-xl border border-slate-200 p-1.5">
                  <img src={p.dataUrl} alt={p.room} className="h-20 w-full rounded-lg object-cover" />
                  <input
                    type="text"
                    value={p.room}
                    onChange={(e) => {
                      const next = [...draft];
                      next[i] = { ...next[i], room: e.target.value };
                      setDraft(next);
                    }}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-2 py-1 text-[11px]"
                  />
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={submit}
            disabled={busy || lease.moveInPhotos.length < 2 || draft.length < 2}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-900 px-4 py-2.5 font-semibold text-white transition hover:bg-indigo-800 disabled:opacity-50"
          >
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{busy ? "AI Karşılaştırıyor..." : "Çıkış Fotoğraflarını Yükle & Rapor Al"}</span>
          </button>
        </div>
      )}

      {lease.damageReport && (
        <div className="space-y-4">
          {/* Summary Card */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-indigo-900">AI Değerlendirme Özeti</span>
              <span className="text-[11px] text-slate-400">AI önerisi, bağlayıcı değildir</span>
            </div>
            <p className="mt-1.5 leading-relaxed text-slate-600">{lease.damageReport.summary}</p>

            {/* Total Deduction Bar relative to deposit */}
            <div className="mt-3 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-medium">
                <span className="text-slate-600">
                  Önerilen Kesinti: <strong className="text-indigo-900">{lease.damageReport.cappedDeductionAmount} tUSDC</strong> (%{lease.damageReport.totalSuggestedPercent})
                </span>
                <span className="text-slate-500">Depozito: {lease.deposit} tUSDC</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-teal-500 transition-all"
                  style={{
                    width: `${Math.min(
                      100,
                      lease.deposit > 0
                        ? Math.round((lease.damageReport.cappedDeductionAmount / lease.deposit) * 100)
                        : 0
                    )}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Side-by-side Before / After */}
          <div className="space-y-2.5">
            {lease.moveInPhotos.map((inPhoto, idx) => {
              const outPhoto = lease.moveOutPhotos[idx];
              return (
                <div
                  key={idx}
                  className="grid gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-2"
                >
                  <div>
                    <span className="inline-block rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      Giriş · {inPhoto.room}
                    </span>
                    <img
                      src={inPhoto.dataUrl}
                      alt={`Giriş ${inPhoto.room}`}
                      className="mt-1.5 h-36 w-full rounded-xl object-cover"
                    />
                  </div>
                  <div>
                    <span className="inline-block rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-700">
                      Çıkış · {outPhoto?.room || inPhoto.room}
                    </span>
                    {outPhoto ? (
                      <img
                        src={outPhoto.dataUrl}
                        alt={`Çıkış ${outPhoto.room}`}
                        className="mt-1.5 h-36 w-full rounded-xl object-cover"
                      />
                    ) : (
                      <div className="mt-1.5 flex h-36 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                        Karşılık fotoğraf yok
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Findings Rows */}
          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
            {lease.damageReport.items.map((item, idx) => {
              const sev = SEVERITY_MAP[item.severity] || SEVERITY_MAP.low;
              return (
                <div
                  key={idx}
                  className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-semibold text-indigo-900">{item.room}: </span>
                    <span className="text-slate-600">{item.finding}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${sev.cls}`}>
                      {sev.label}
                    </span>
                    <span className="font-semibold text-indigo-900">
                      %{item.suggestedDeductionPercent}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
