"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { ArrowRight, FileCheck2, Home, X } from "lucide-react";
import { useRole } from "./RoleContext";

export function Navbar() {
  const pathname = usePathname();
  const isLanding = pathname === "/";
  const { role, setRole } = useRole();
  const [mounted, setMounted] = useState(false);
  const [showBanner, setShowBanner] = useState(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold tracking-tight text-indigo-900"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-900 text-white shadow-sm">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4 text-teal-400"
                aria-hidden="true"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </span>
            <span className="text-lg">Rentlana</span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
              Devnet
            </span>
          </Link>

          {isLanding ? (
            <nav className="hidden items-center gap-5 text-sm font-medium text-slate-600 sm:flex">
              <a href="#nasil-calisir" className="transition hover:text-indigo-900">
                Nasıl çalışır
              </a>
              <a href="#altyapi" className="transition hover:text-indigo-900">
                Altyapı
              </a>
              <a href="#ortaklar" className="transition hover:text-indigo-900">
                Ortaklar
              </a>
            </nav>
          ) : (
            <nav className="flex items-center gap-1 text-sm">
              <Link
                href="/kiralama"
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-medium transition ${
                  pathname === "/kiralama"
                    ? "bg-indigo-900 text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-indigo-900"
                }`}
              >
                <Home className="h-3.5 w-3.5" />
                <span>Kira Akışı</span>
              </Link>
              <Link
                href="/kanit"
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-medium transition ${
                  pathname === "/kanit"
                    ? "bg-indigo-900 text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-indigo-900"
                }`}
              >
                <FileCheck2 className="h-3.5 w-3.5" />
                <span>Kanıt Dosyası</span>
              </Link>
            </nav>
          )}
        </div>

        {isLanding ? (
          <Link
            href="/kiralama"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-900 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-800"
          >
            <span>Başlayalım</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-xs font-medium">
              <button
                type="button"
                onClick={() => setRole("landlord")}
                className={`rounded-lg px-3 py-1.5 transition ${
                  role === "landlord"
                    ? "bg-white text-indigo-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Ev Sahibi
              </button>
              <button
                type="button"
                onClick={() => setRole("tenant")}
                className={`rounded-lg px-3 py-1.5 transition ${
                  role === "tenant"
                    ? "bg-white text-indigo-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Kiracı
              </button>
            </div>

            {mounted ? (
              <WalletMultiButton className="!h-9 !rounded-xl !bg-indigo-900 !px-3.5 !text-xs !font-semibold hover:!bg-indigo-800" />
            ) : (
              <div className="h-9 w-32 animate-pulse rounded-xl bg-slate-200" />
            )}
          </div>
        )}
      </div>

      {!isLanding && showBanner && (
        <div className="border-t border-slate-200 bg-slate-50 px-4 py-1 text-[11px] text-slate-500">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-2">
            <p className="truncate">
              Prototip. Bu uygulama kanıt ve otomasyon katmanıdır, hukuki tavsiye değildir.
            </p>
            <button
              type="button"
              onClick={() => setShowBanner(false)}
              aria-label="Uyarıyı kapat"
              className="shrink-0 rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
