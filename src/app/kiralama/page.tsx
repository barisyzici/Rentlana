"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PublicKey } from "@solana/web3.js";
import { useWallet } from "@solana/wallet-adapter-react";
import bs58 from "bs58";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Car,
  CheckCircle2,
  FileCheck2,
  Loader2,
  RefreshCw,
  Shirt,
  Sparkles,
  Trash2,
  Wrench,
  X,
} from "lucide-react";
import { useRole } from "@/components/RoleContext";
import { ExplorerLink } from "@/components/ExplorerLink";
import { StepCard } from "@/components/StepCard";
import { Toast } from "@/components/Toast";
import {
  WalletAddressInput,
  isValidSolanaAddress,
  shortenAddress,
} from "@/components/WalletAddressInput";
import { DepositStepContent, RentStepContent } from "@/components/DepositRentSection";
import { MoveInPhotosContent, MoveOutReportContent } from "@/components/PhotosReportSection";
import { SettlementStepContent } from "@/components/SettlementSection";
import { getCategoryMeta } from "@/lib/category";
import type { LeaseCategory, LeaseData } from "@/lib/types";

const CATEGORIES: Array<{
  id: LeaseCategory;
  label: string;
  desc: string;
  icon: typeof Building2;
  active: boolean;
}> = [
  { id: "konut", label: "Konut", desc: "Ev ve daire kiralamaları", icon: Building2, active: true },
  { id: "arac", label: "Araç", desc: "Bireysel araç paylaşımı", icon: Car, active: false },
  { id: "gelinlik", label: "Gelinlik & Kıyafet", desc: "Özel gün kiralama", icon: Shirt, active: false },
  { id: "ekipman", label: "Ekipman", desc: "Kamera, ses ve aletler", icon: Wrench, active: false },
];

export default function HomePage() {
  const { role } = useRole();
  const { publicKey, signMessage } = useWallet();
  const formRef = useRef<HTMLElement | null>(null);

  const [lease, setLease] = useState<LeaseData | null>(null);
  const [escrowPublicKey, setEscrowPublicKey] = useState<string | null>(null);
  const [tusdcMint, setTusdcMint] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [demoOtherWallet, setDemoOtherWallet] = useState("");

  const [category, setCategory] = useState<LeaseCategory>("konut");
  const [address, setAddress] = useState("Caferağa Mah. Moda Cad. No: 42 D: 5, Kadıköy / İstanbul");
  const [landlordWallet, setLandlordWallet] = useState("");
  const [tenantWallet, setTenantWallet] = useState("");
  const [monthlyRent, setMonthlyRent] = useState(1000);
  const [deposit, setDeposit] = useState(2000);
  const [months, setMonths] = useState(12);

  const showError = useCallback((msg: string | null) => {
    if (msg) setToast({ type: "error", message: msg });
  }, []);

  const showSuccess = useCallback((msg: string) => {
    setToast({ type: "success", message: msg });
  }, []);

  const fetchLease = useCallback(async () => {
    try {
      const res = await fetch("/api/lease");
      const data = await res.json();
      setLease(data.lease || null);
      setEscrowPublicKey(data.escrowPublicKey || null);
      setTusdcMint(data.tusdcMint || null);
    } catch {
      showError("Kira verisi alınamadı.");
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchLease();
  }, [fetchLease]);

  useEffect(() => {
    if (!publicKey) return;
    const addr = publicKey.toBase58();
    if (role === "landlord") {
      setLandlordWallet(addr);
    } else {
      setTenantWallet(addr);
    }
  }, [publicKey, role]);

  const handleCategoryChange = (nextCat: LeaseCategory) => {
    setCategory(nextCat);
    setAddress(getCategoryMeta(nextCat).itemPlaceholder);
  };

  const openDemoModal = () => {
    setToast(null);
    if (!publicKey) {
      showError("Demo başlatmak için önce Phantom cüzdanınızı bağlayın.");
      return;
    }
    try {
      const saved = localStorage.getItem("rentlana_last_other_wallet") || "";
      if (saved && saved !== publicKey.toBase58()) {
        setDemoOtherWallet(saved);
      } else {
        const fallback = role === "tenant" ? landlordWallet : tenantWallet;
        if (fallback && fallback !== publicKey.toBase58()) setDemoOtherWallet(fallback);
      }
    } catch {
      // ignore storage errors
    }
    setDemoModalOpen(true);
  };

  const handleStartDemo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!publicKey) {
      showError("Phantom cüzdanınızı bağlayın.");
      return;
    }
    const connectedAddr = publicKey.toBase58();
    const otherAddr = demoOtherWallet.trim();
    if (!isValidSolanaAddress(otherAddr)) {
      showError("Geçerli bir Solana adresi girin");
      return;
    }
    if (connectedAddr === otherAddr) {
      showError("Ev sahibi ve kiracı adresleri farklı olmalıdır.");
      return;
    }

    const landlordAddr = role === "landlord" ? connectedAddr : otherAddr;
    const tenantAddr = role === "tenant" ? connectedAddr : otherAddr;

    try {
      localStorage.setItem("rentlana_last_other_wallet", otherAddr);
    } catch {
      // ignore
    }

    setBusy("seed-konut");
    try {
      const res = await fetch("/api/seed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          landlordWallet: landlordAddr,
          tenantWallet: tenantAddr,
          demoType: "konut",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Demo verisi yüklenemedi.");
      setLease(data.lease);
      setDemoModalOpen(false);
      showSuccess("Demo kira sözleşmesi yüklendi.");
    } catch (err) {
      showError(err instanceof Error ? err.message : "Demo verisi yüklenemedi.");
    } finally {
      setBusy(null);
    }
  };

  const handleReset = async () => {
    setBusy("reset");
    await fetch("/api/lease", { method: "DELETE" });
    setLease(null);
    setBusy(null);
    showSuccess("Kira kaydı sıfırlandı.");
  };

  const handleCreateLease = async (e: React.FormEvent) => {
    e.preventDefault();
    setToast(null);
    try {
      new PublicKey(landlordWallet.trim());
      new PublicKey(tenantWallet.trim());
    } catch {
      showError("Geçerli bir Solana adresi girin");
      return;
    }
    setBusy("create");
    try {
      const res = await fetch("/api/lease", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          address: address.trim(),
          landlordWallet: landlordWallet.trim(),
          tenantWallet: tenantWallet.trim(),
          monthlyRent: Number(monthlyRent),
          deposit: Number(deposit),
          months: Number(months),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Kira oluşturulamadı.");
      setLease(data.lease);
      showSuccess("Sözleşme taslağı oluşturuldu.");
    } catch (err) {
      showError(err instanceof Error ? err.message : "Kira oluşturulamadı.");
    } finally {
      setBusy(null);
    }
  };

  const handleRedraft = async () => {
    setBusy("draft");
    try {
      const res = await fetch("/api/contract/draft", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setLease(data.lease);
      showSuccess("Sözleşme taslağı yenilendi.");
    } catch (err) {
      showError(err instanceof Error ? err.message : "Taslak yenilenemedi.");
    } finally {
      setBusy(null);
    }
  };

  const handleSignContract = async () => {
    if (!lease?.contractHash) return;
    if (!publicKey || !signMessage) {
      showError("İmzalamak için Phantom cüzdanınızı bağlayın (signMessage destekli).");
      return;
    }
    setBusy("sign");
    try {
      const msg = new TextEncoder().encode(
        `Rentlana Sozlesme Onayi\nLease: ${lease.id}\nRol: ${role}\nSHA256: ${lease.contractHash}`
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
        showError(`İmza kaydedildi ancak Memo mühürleme başarısız: ${data.sealError}`);
      } else {
        showSuccess("İmza kaydedildi.");
      }
    } catch (err) {
      showError(err instanceof Error ? err.message : "İmza işlemi iptal edildi.");
    } finally {
      setBusy(null);
    }
  };

  const formMeta = getCategoryMeta(category);
  const leaseMeta = getCategoryMeta(lease?.category);
  const tbkExceeded = category === "konut" && Number(deposit) > Number(monthlyRent) * 3;
  const bothWalletsValid =
    isValidSolanaAddress(landlordWallet) && isValidSolanaAddress(tenantWallet);
  const walletsDifferent =
    landlordWallet.trim() !== tenantWallet.trim();
  const canSubmitLease = bothWalletsValid && walletsDifferent;

  // Determine active step for stepper highlight
  const activeStep: number = !lease
    ? 1
    : !lease.contractSealTx
    ? 2
    : !lease.depositPaid
    ? 3
    : lease.rentPayments.length === 0
    ? 4
    : lease.moveInPhotos.length < 2
    ? 5
    : !lease.damageReport
    ? 6
    : !lease.settlement.settled
    ? 7
    : 8;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      {demoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold tracking-tight text-indigo-900">
                Demo Verisi Yükle (Konut)
              </h2>
              <button
                type="button"
                onClick={() => setDemoModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Bağlı cüzdanınız ({publicKey ? shortenAddress(publicKey.toBase58()) : ""}) aktif rol ({role === "landlord" ? "Ev Sahibi" : "Kiracı"}) olarak atanır. Diğer tarafın cüzdan adresini girin.
            </p>

            <form onSubmit={handleStartDemo} className="mt-4 space-y-4">
              <WalletAddressInput
                label={role === "landlord" ? "Kiracı cüzdan adresi" : "Ev sahibi cüzdan adresi"}
                value={demoOtherWallet}
                onChange={setDemoOtherWallet}
                onCopy={showSuccess}
                onPasteError={showError}
              />

              {publicKey && demoOtherWallet.trim() === publicKey.toBase58() && (
                <p className="text-xs text-rose-600">
                  Ev sahibi ve kiracı adresleri farklı olmalıdır.
                </p>
              )}

              <div className="rounded-xl bg-slate-50 p-3 text-[11px] text-slate-600">
                <strong className="text-indigo-900">Kendi iki hesabımı kullan:</strong> Phantom içinde ikinci bir hesap oluşturup adresini kopyalayarak buraya yapıştırabilirsiniz.
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDemoModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  disabled={
                    busy !== null ||
                    !isValidSolanaAddress(demoOtherWallet) ||
                    (publicKey ? demoOtherWallet.trim() === publicKey.toBase58() : true)
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-800 disabled:opacity-50"
                >
                  {busy === "seed-konut" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Demo&apos;yu başlat</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Landing Hero */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700 ring-1 ring-inset ring-teal-200">
            Solana Devnet · Demo Escrow
          </span>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-indigo-900 sm:text-4xl">
            Her kiralamada güven.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Solana üzerinde mühürlenen sözleşmeler, demo escrow depozito koruması, giriş/çıkış fotoğraf kanıtı ve AI destekli hasar tahkimi.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {!lease ? (
              <button
                type="button"
                onClick={() => formRef.current?.scrollIntoView({ behavior: "smooth" })}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800"
              >
                <span>Kiralama başlat</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleReset}
                disabled={busy !== null}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-indigo-900 transition hover:bg-slate-50 disabled:opacity-50"
              >
                {busy === "reset" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
                <span>Yeni Kiralama Başlat (Sıfırla)</span>
              </button>
            )}
            <button
              type="button"
              onClick={openDemoModal}
              disabled={busy !== null}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-indigo-900 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4 text-teal-500" />
              <span>Demo Verisi Yükle</span>
            </button>
          </div>
        </div>

        {/* Category Cards */}
        <div className="mt-6 grid gap-3 sm:grid-cols-4">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const selected = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                disabled={!cat.active}
                onClick={cat.active ? () => handleCategoryChange(cat.id) : undefined}
                className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition ${
                  !cat.active
                    ? "cursor-not-allowed border-slate-200 bg-slate-50/40 opacity-60"
                    : selected
                    ? "border-teal-500 bg-teal-50/40 ring-1 ring-teal-500/20"
                    : "border-slate-200 bg-slate-50/50 hover:bg-slate-50"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <Icon className={`h-4 w-4 ${selected ? "text-teal-600" : "text-indigo-900"}`} />
                  {!cat.active && (
                    <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                      Yakında
                    </span>
                  )}
                </div>
                <span className="mt-2 text-xs font-semibold text-indigo-900">{cat.label}</span>
                <span className="mt-0.5 text-[11px] text-slate-500">{cat.desc}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Skeleton Loader */}
      {loading ? (
        <div className="space-y-4">
          <div className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          <div className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        </div>
      ) : !lease ? (
        /* Create Lease Form */
        <section
          ref={formRef}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-indigo-900">
                Kira Sözleşmesi Oluştur ({formMeta.label})
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Bilgileri doldurun; AI sizin için Türkçe sözleşme taslağı hazırlasın.
              </p>
            </div>
            <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-xs font-medium">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  disabled={!c.active}
                  onClick={c.active ? () => handleCategoryChange(c.id) : undefined}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition ${
                    !c.active
                      ? "cursor-not-allowed text-slate-400 opacity-60"
                      : category === c.id
                      ? "bg-white text-indigo-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <span>{c.label}</span>
                  {!c.active && (
                    <span className="rounded-full bg-slate-200 px-1.5 py-0.2 text-[9px] text-slate-500">
                      Yakında
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleCreateLease} className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-indigo-900">
                {formMeta.itemLabel}
              </label>
              <input
                type="text"
                required
                placeholder={formMeta.itemPlaceholder}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:border-teal-500 focus:outline-none"
              />
            </div>

            <WalletAddressInput
              label="Ev sahibi cüzdan adresi"
              helperText="Kira ödemelerini alacak ev sahibi Devnet adresi."
              value={landlordWallet}
              onChange={setLandlordWallet}
              isConnectedWallet={role === "landlord"}
              onCopy={showSuccess}
              onPasteError={showError}
            />

            <WalletAddressInput
              label="Kiracı cüzdan adresi"
              helperText="Depozito ve kira ödemesini yapacak kiracı Devnet adresi."
              value={tenantWallet}
              onChange={setTenantWallet}
              isConnectedWallet={role === "tenant"}
              onCopy={showSuccess}
              onPasteError={showError}
            />

            {bothWalletsValid && !walletsDifferent && (
              <div className="sm:col-span-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
                Ev sahibi ve kiracı cüzdan adresleri aynı olamaz. Lütfen farklı bir ikinci adres girin.
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-indigo-900">
                {formMeta.rentLabel}
              </label>
              <input
                type="number"
                min={1}
                required
                value={monthlyRent}
                onChange={(e) => setMonthlyRent(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:border-teal-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-indigo-900">
                  Depozito (tUSDC)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={deposit}
                  onChange={(e) => setDeposit(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:border-teal-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-indigo-900">
                  {formMeta.durationLabel}
                </label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  required
                  value={months}
                  onChange={(e) => setMonths(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:border-teal-500 focus:outline-none"
                />
              </div>
            </div>

            {tbkExceeded && (
              <div className="sm:col-span-2 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <strong>TBK Madde 342 Uyarısı:</strong> Güvence bedeli 3 aylık kira bedelini ({monthlyRent * 3} tUSDC) aşamaz.
                </div>
              </div>
            )}

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={busy !== null || !canSubmitLease}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-800 disabled:opacity-50"
              >
                {busy === "create" && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{busy === "create" ? "Hazırlanıyor..." : "Kira Oluştur & Taslak Üret"}</span>
              </button>
            </div>
          </form>
        </section>
      ) : (
        /* Vertical Stepper */
        <div className="pt-2">
          {/* 1. Sözleşme */}
          <StepCard
            stepNumber={1}
            title="Sözleşme"
            description={`${leaseMeta.label} · ${lease.address} · ${lease.months} ${leaseMeta.unit} · ${lease.monthlyRent} tUSDC/${leaseMeta.unit}`}
            status={lease.contractText ? "completed" : "pending"}
            isActive={activeStep === 1}
          >
            <div className="space-y-3 text-xs">
              <div className="flex justify-end">
                {!lease.contractSealTx && (
                  <button
                    type="button"
                    onClick={handleRedraft}
                    disabled={busy !== null}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 font-medium text-indigo-900 hover:bg-slate-50 disabled:opacity-50"
                  >
                    {busy === "draft" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="h-3.5 w-3.5" />
                    )}
                    <span>Taslağı Yenile</span>
                  </button>
                )}
              </div>
              <pre className="max-h-64 overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 font-sans leading-relaxed text-slate-700">
                {lease.contractText}
              </pre>
              {lease.contractHash && (
                <p className="font-mono text-[11px] text-slate-400">
                  SHA-256: {lease.contractHash}
                </p>
              )}
            </div>
          </StepCard>

          {/* 2. İmza */}
          <StepCard
            stepNumber={2}
            title="İmza & Mühür"
            description="İki tarafın cüzdan imzası sonrası sözleşme Solana'ya mühürlenir."
            status={lease.contractSealTx ? "sealed" : "pending"}
            isActive={activeStep === 2}
          >
            <div className="space-y-3 text-xs">
              <div className="grid gap-2.5 sm:grid-cols-2">
                <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
                  <div>
                    <span className="font-semibold text-indigo-900">Ev Sahibi</span>
                    <p className="font-mono text-[11px] text-slate-400">
                      {lease.landlordWallet.slice(0, 8)}...
                    </p>
                  </div>
                  {lease.landlordSignature ? (
                    <span className="inline-flex items-center gap-1 font-medium text-teal-700">
                      <CheckCircle2 className="h-4 w-4" /> İmzalandı
                    </span>
                  ) : (
                    <span className="text-slate-500">Bekliyor</span>
                  )}
                </div>
                <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
                  <div>
                    <span className="font-semibold text-indigo-900">Kiracı</span>
                    <p className="font-mono text-[11px] text-slate-400">
                      {lease.tenantWallet.slice(0, 8)}...
                    </p>
                  </div>
                  {lease.tenantSignature ? (
                    <span className="inline-flex items-center gap-1 font-medium text-teal-700">
                      <CheckCircle2 className="h-4 w-4" /> İmzalandı
                    </span>
                  ) : (
                    <span className="text-slate-500">Bekliyor</span>
                  )}
                </div>
              </div>

              {!lease.contractSealTx ? (
                <button
                  type="button"
                  onClick={handleSignContract}
                  disabled={
                    busy !== null ||
                    (role === "landlord" && Boolean(lease.landlordSignature)) ||
                    (role === "tenant" && Boolean(lease.tenantSignature))
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-900 px-4 py-2.5 font-semibold text-white transition hover:bg-indigo-800 disabled:opacity-50"
                >
                  {busy === "sign" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>
                    {busy === "sign"
                      ? "İmzalanıyor..."
                      : role === "landlord"
                      ? lease.landlordSignature
                        ? "Ev Sahibi İmzaladı"
                        : "Ev Sahibi Olarak İmzala"
                      : lease.tenantSignature
                      ? "Kiracı İmzaladı"
                      : "Kiracı Olarak İmzala"}
                  </span>
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2 text-indigo-900">
                  <CheckCircle2 className="h-4 w-4 text-teal-500" />
                  <span className="font-medium">Sözleşme zincire mühürlendi:</span>
                  <ExplorerLink signature={lease.contractSealTx} />
                </div>
              )}
            </div>
          </StepCard>

          {/* 3. Depozito */}
          <StepCard
            stepNumber={3}
            title="Depozito"
            description={`${lease.deposit} tUSDC güvence bedeli (Demo escrow)`}
            status={lease.depositPaid ? "completed" : "pending"}
            isActive={activeStep === 3}
          >
            <DepositStepContent
              lease={lease}
              role={role}
              escrowPublicKey={escrowPublicKey}
              tusdcMint={tusdcMint}
              onUpdated={setLease}
              onError={showError}
              onSuccess={showSuccess}
            />
          </StepCard>

          {/* 4. Kira */}
          <StepCard
            stepNumber={4}
            title="Kira"
            description={`${lease.currentMonth} / ${lease.months}. ${leaseMeta.unitCap} · ${lease.rentPayments.length} ödeme kaydedildi`}
            status={lease.rentPayments.length > 0 ? "completed" : "pending"}
            badgeLabel={lease.rentPayments.length > 0 ? `${lease.rentPayments.length} Ödeme` : "Bekliyor"}
            isActive={activeStep === 4}
          >
            <RentStepContent
              lease={lease}
              role={role}
              tusdcMint={tusdcMint}
              onUpdated={setLease}
              onError={showError}
              onSuccess={showSuccess}
            />
          </StepCard>

          {/* 5. Giriş Fotoğrafları */}
          <StepCard
            stepNumber={5}
            title="Giriş Fotoğrafları"
            description="Teslim anı 2–5 fotoğrafın SHA-256 özeti zincire mühürlenir."
            status={lease.moveInSealTx ? "sealed" : lease.moveInPhotos.length >= 2 ? "completed" : "pending"}
            isActive={activeStep === 5}
          >
            <MoveInPhotosContent
              lease={lease}
              onUpdated={setLease}
              onError={showError}
              onSuccess={showSuccess}
            />
          </StepCard>

          {/* 6. Çıkış & AI Rapor */}
          <StepCard
            stepNumber={6}
            title="Çıkış & AI Rapor"
            description="Giriş ve çıkış fotoğrafları yan yana karşılaştırılır."
            status={lease.damageReport ? "completed" : "pending"}
            isActive={activeStep === 6}
          >
            <MoveOutReportContent
              lease={lease}
              onUpdated={setLease}
              onError={showError}
              onSuccess={showSuccess}
            />
          </StepCard>

          {/* 7. Uzlaşma */}
          <StepCard
            stepNumber={7}
            title="Uzlaşma"
            description="Tarafların onayı veya 3 hakemli oylama ile depozito dağıtımı."
            status={lease.settlement.settlementTx ? "sealed" : lease.settlement.settled ? "completed" : "pending"}
            badgeLabel={
              lease.settlement.settlementError && !lease.settlement.settled
                ? "Beklemede"
                : undefined
            }
            isActive={activeStep === 7}
          >
            <SettlementStepContent
              lease={lease}
              role={role}
              tusdcMint={tusdcMint}
              onUpdated={setLease}
              onError={showError}
              onSuccess={showSuccess}
            />
          </StepCard>

          {/* 8. Kanıt Dosyası */}
          <StepCard
            stepNumber={8}
            title="Kanıt Dosyası"
            description="Tüm olayların zaman çizelgesi ve Solana Explorer doğrulama linkleri."
            status={lease.events.length > 0 ? "completed" : "pending"}
            badgeLabel={`${lease.events.length} Kayıt`}
            isActive={activeStep === 8}
            isLast
          >
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <p className="text-slate-600">
                Sözleşme mühürleri, ödemeler, fotoğraf özetleri ve uzlaşma kayıtlarını tek ekranda inceleyin.
              </p>
              <Link
                href="/kanit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-900 px-4 py-2.5 font-semibold text-white transition hover:bg-indigo-800"
              >
                <FileCheck2 className="h-3.5 w-3.5" />
                <span>Kanıt Dosyasını Aç</span>
              </Link>
            </div>
          </StepCard>
        </div>
      )}
    </div>
  );
}
