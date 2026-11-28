"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import bs58 from "bs58";
import {
  AlertTriangle,
  CheckCircle2,
  FileSignature,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useRole } from "@/components/RoleContext";
import { ExplorerLink } from "@/components/ExplorerLink";
import { DepositRentSection } from "@/components/DepositRentSection";
import { PhotosReportSection } from "@/components/PhotosReportSection";
import { SettlementSection } from "@/components/SettlementSection";
import type { LeaseData } from "@/lib/types";

export default function HomePage() {
  const { role } = useRole();
  const { publicKey, signMessage } = useWallet();

  const [lease, setLease] = useState<LeaseData | null>(null);
  const [escrowPublicKey, setEscrowPublicKey] = useState<string | null>(null);
  const [tusdcMint, setTusdcMint] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [address, setAddress] = useState("Caferağa Mah. Moda Cad. No: 42 D: 5, Kadıköy / İstanbul");
  const [landlordWallet, setLandlordWallet] = useState("");
  const [tenantWallet, setTenantWallet] = useState("");
  const [monthlyRent, setMonthlyRent] = useState(1000);
  const [deposit, setDeposit] = useState(2000);
  const [months, setMonths] = useState(12);

  const fetchLease = useCallback(async () => {
    try {
      const res = await fetch("/api/lease");
      const data = await res.json();
      setLease(data.lease || null);
      setEscrowPublicKey(data.escrowPublicKey || null);
      setTusdcMint(data.tusdcMint || null);
    } catch {
      setError("Kira verisi alınamadı.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLease();
  }, [fetchLease]);

  const fillMyWallet = (target: "landlord" | "tenant") => {
    if (!publicKey) {
      setError("Önce sağ üstten Phantom cüzdanınızı bağlayın.");
      return;
    }
    if (target === "landlord") setLandlordWallet(publicKey.toBase58());
    else setTenantWallet(publicKey.toBase58());
  };

  const handleSeed = async () => {
    setBusy("seed");
    setError(null);
    try {
      const res = await fetch("/api/seed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          landlordWallet: role === "landlord" && publicKey ? publicKey.toBase58() : undefined,
          tenantWallet: role === "tenant" && publicKey ? publicKey.toBase58() : undefined,
        }),
      });
      const data = await res.json();
      setLease(data.lease);
    } catch {
      setError("Demo verisi yüklenemedi.");
    } finally {
      setBusy(null);
    }
  };

  const handleReset = async () => {
    setBusy("reset");
    setError(null);
    await fetch("/api/lease", { method: "DELETE" });
    setLease(null);
    setBusy(null);
  };

  const handleCreateLease = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy("create");
    setError(null);
    try {
      const res = await fetch("/api/lease", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          address,
          landlordWallet,
          tenantWallet,
          monthlyRent: Number(monthlyRent),
          deposit: Number(deposit),
          months: Number(months),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Hata oluştu");
      setLease(data.lease);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kira oluşturulamadı.");
    } finally {
      setBusy(null);
    }
  };

  const handleRedraft = async () => {
    setBusy("draft");
    setError(null);
    try {
      const res = await fetch("/api/contract/draft", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setLease(data.lease);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Taslak yenilenemedi.");
    } finally {
      setBusy(null);
    }
  };

  const handleSignContract = async () => {
    if (!lease?.contractHash) return;
    if (!publicKey || !signMessage) {
      setError("İmzalamak için Phantom cüzdanınızı bağlayın (signMessage destekli).");
      return;
    }
    setBusy("sign");
    setError(null);
    try {
      const msg = new TextEncoder().encode(
        `Kiraci Kalkani Sozlesme Onayi\nLease: ${lease.id}\nRol: ${role}\nSHA256: ${lease.contractHash}`
      );
      const sigBytes = await signMessage(msg);
      const signature = bs58.encode(sigBytes);

      const res = await fetch("/api/contract/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, signature }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setLease(data.lease);
      if (data.sealError) {
        setError(`İmza kaydedildi ancak Memo mühürleme başarısız: ${data.sealError}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "İmza işlemi iptal edildi veya başarısız.");
    } finally {
      setBusy(null);
    }
  };

  const tbkExceeded = Number(deposit) > Number(monthlyRent) * 3;

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Yükleniyor...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <h1 className="text-lg font-bold text-slate-900">
            Kira & Depozito Akışı
          </h1>
          <p className="text-xs text-slate-500">
            Aktif Rol:{" "}
            <span className="font-semibold text-emerald-700">
              {role === "landlord" ? "Ev Sahibi" : "Kiracı"}
            </span>
            {lease ? ` · ${lease.address}` : " · Henüz aktif kira yok"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSeed}
            disabled={busy !== null}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {busy === "seed" ? "Yükleniyor..." : "Demo Verisi Yükle"}
          </button>
          {lease && (
            <button
              type="button"
              onClick={handleReset}
              disabled={busy !== null}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Sıfırla
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* STEP 1: Create Lease */}
      {!lease ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">
            1. Yeni Kira Sözleşmesi Oluştur
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Bilgileri girin; AI Türkçe sözleşme taslağı oluştursun.
          </p>

          <form onSubmit={handleCreateLease} className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                Taşınmaz Adresi
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">
                  Ev Sahibi Cüzdanı (Devnet)
                </label>
                <button
                  type="button"
                  onClick={() => fillMyWallet("landlord")}
                  className="text-[11px] font-medium text-emerald-700 hover:underline"
                >
                  Cüzdanımı Doldur
                </button>
              </div>
              <input
                type="text"
                required
                placeholder="Solana public key..."
                value={landlordWallet}
                onChange={(e) => setLandlordWallet(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">
                  Kiracı Cüzdanı (Devnet)
                </label>
                <button
                  type="button"
                  onClick={() => fillMyWallet("tenant")}
                  className="text-[11px] font-medium text-emerald-700 hover:underline"
                >
                  Cüzdanımı Doldur
                </button>
              </div>
              <input
                type="text"
                required
                placeholder="Solana public key..."
                value={tenantWallet}
                onChange={(e) => setTenantWallet(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Aylık Kira (tUSDC)
              </label>
              <input
                type="number"
                min={1}
                required
                value={monthlyRent}
                onChange={(e) => setMonthlyRent(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Depozito (tUSDC)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={deposit}
                  onChange={(e) => setDeposit(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Süre (Ay)
                </label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  required
                  value={months}
                  onChange={(e) => setMonths(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            {tbkExceeded && (
              <div className="sm:col-span-2 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <strong>TBK Madde 342 Uyarısı:</strong> Konut ve çatılı işyeri kiralarında güvence bedeli (depozito) <strong>3 aylık kira bedelini ({monthlyRent * 3} tUSDC)</strong> aşamaz.
                </div>
              </div>
            )}

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={busy !== null}
                className="w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 sm:w-auto"
              >
                {busy === "create" ? "Sözleşme Hazırlanıyor..." : "Kira Oluştur & AI Sözleşme Taslağı Üret"}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <>
          {/* Lease Summary */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="grid gap-3 text-xs sm:grid-cols-4">
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-slate-500">Aylık Kira</span>
                <p className="mt-1 text-base font-bold text-slate-900">
                  {lease.monthlyRent} tUSDC
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-slate-500">Depozito (Demo Escrow)</span>
                <p className="mt-1 text-base font-bold text-slate-900">
                  {lease.deposit} tUSDC
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-slate-500">Dönem</span>
                <p className="mt-1 text-base font-bold text-slate-900">
                  {lease.currentMonth} / {lease.months}. Ay
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-slate-500">Sözleşme Mührü</span>
                <p className="mt-1 text-sm font-semibold">
                  {lease.contractSealTx ? (
                    <span className="text-emerald-700">Mühürlendi</span>
                  ) : (
                    <span className="text-amber-700">İmza Bekliyor</span>
                  )}
                </p>
              </div>
            </div>

            {lease.deposit > lease.monthlyRent * 3 && (
              <div className="mt-3 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  TBK m. 342 Uyarısı: Depozito tutarı 3 aylık kira sınırını ({lease.monthlyRent * 3} tUSDC) aşıyor.
                </span>
              </div>
            )}
          </section>

          {/* STEP 2: Contract Draft + Sign + Memo Seal */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileSignature className="h-5 w-5 text-emerald-600" />
                <h2 className="text-base font-bold text-slate-900">
                  2. AI Sözleşme Taslağı, İmza ve Mühür
                </h2>
              </div>
              {!lease.contractSealTx && (
                <button
                  type="button"
                  onClick={handleRedraft}
                  disabled={busy !== null}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Taslağı Yenile
                </button>
              )}
            </div>

            <pre className="mt-4 max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 font-sans text-xs leading-relaxed text-slate-800">
              {lease.contractText}
            </pre>

            {lease.contractHash && (
              <p className="mt-2 font-mono text-[11px] text-slate-500">
                SHA-256: {lease.contractHash}
              </p>
            )}

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-xs">
                <div>
                  <span className="font-semibold text-slate-800">Ev Sahibi İmzası</span>
                  <p className="font-mono text-[11px] text-slate-500">
                    {lease.landlordWallet.slice(0, 8)}...
                  </p>
                </div>
                {lease.landlordSignature ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" /> İmzalandı
                  </span>
                ) : (
                  <span className="text-amber-700">Bekliyor</span>
                )}
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-xs">
                <div>
                  <span className="font-semibold text-slate-800">Kiracı İmzası</span>
                  <p className="font-mono text-[11px] text-slate-500">
                    {lease.tenantWallet.slice(0, 8)}...
                  </p>
                </div>
                {lease.tenantSignature ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" /> İmzalandı
                  </span>
                ) : (
                  <span className="text-amber-700">Bekliyor</span>
                )}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              {!lease.contractSealTx ? (
                <button
                  type="button"
                  onClick={handleSignContract}
                  disabled={
                    busy !== null ||
                    (role === "landlord" && Boolean(lease.landlordSignature)) ||
                    (role === "tenant" && Boolean(lease.tenantSignature))
                  }
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {busy === "sign"
                    ? "İmzalanıyor..."
                    : role === "landlord"
                    ? lease.landlordSignature
                      ? "Ev Sahibi İmzaladı"
                      : "Ev Sahibi Olarak İmzala (signMessage)"
                    : lease.tenantSignature
                    ? "Kiracı İmzaladı"
                    : "Kiracı Olarak İmzala (signMessage)"}
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span className="font-semibold">Sözleşme Solana Devnet&apos;e mühürlendi:</span>
                  <ExplorerLink signature={lease.contractSealTx} />
                </div>
              )}
            </div>
          </section>

          <DepositRentSection
            lease={lease}
            role={role}
            escrowPublicKey={escrowPublicKey}
            tusdcMint={tusdcMint}
            onUpdated={setLease}
            onError={setError}
          />

          <PhotosReportSection
            lease={lease}
            onUpdated={setLease}
            onError={setError}
          />

          <SettlementSection
            lease={lease}
            role={role}
            onUpdated={setLease}
            onError={setError}
          />
        </>
      )}
    </div>
  );
}
