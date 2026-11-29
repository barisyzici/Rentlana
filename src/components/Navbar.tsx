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
    <header className="sticky top-0 z-40 border-b border-[#E4DFD3] bg-[#F6F3EC]">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 tracking-tight text-[#14181F]"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5 text-[#0F5132]"
              aria-hidden="true"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
            <span className="font-serif text-xl font-normal">Rentlana</span>
            <span className="font-mono rounded border border-[#E4DFD3] px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-[#14181F]/50">
              Devnet
            </span>
          </Link>

          {isLanding ? (
            <nav className="hidden items-center gap-5 text-sm text-[#14181F]/60 sm:flex">
              <a href="#nasil-calisir" className="transition hover:text-[#14181F]">
                Nasıl çalışır
              </a>
              <a href="#altyapi" className="transition hover:text-[#14181F]">
                Altyapı
              </a>
              <a href="#ortaklar" className="transition hover:text-[#14181F]">
                Ortaklar
              </a>
            </nav>
          ) : (
            <nav className="flex items-center gap-1 text-sm">
              <Link
                href="/kiralama"
                className={`flex items-center gap-1.5 rounded px-3 py-1.5 text-sm transition ${
                  pathname === "/kiralama"
                    ? "bg-[#14181F] text-white"
                    : "text-[#14181F]/60 hover:text-[#14181F]"
                }`}
              >
                <Home className="h-3.5 w-3.5" />
                <span>Kira Akışı</span>
              </Link>
              <Link
                href="/kanit"
                className={`flex items-center gap-1.5 rounded px-3 py-1.5 text-sm transition ${
                  pathname === "/kanit"
                    ? "bg-[#14181F] text-white"
                    : "text-[#14181F]/60 hover:text-[#14181F]"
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
            className="inline-flex items-center gap-1.5 rounded bg-[#14181F] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0F5132]"
          >
            <span>Başlayalım</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded border border-[#E4DFD3] p-0.5 text-xs font-medium">
              <button
                type="button"
                onClick={() => setRole("landlord")}
                className={`rounded px-3 py-1.5 transition ${
                  role === "landlord"
                    ? "bg-[#14181F] text-white"
                    : "text-[#14181F]/50 hover:text-[#14181F]"
                }`}
              >
                Ev Sahibi
              </button>
              <button
                type="button"
                onClick={() => setRole("tenant")}
                className={`rounded px-3 py-1.5 transition ${
                  role === "tenant"
                    ? "bg-[#14181F] text-white"
                    : "text-[#14181F]/50 hover:text-[#14181F]"
                }`}
              >
                Kiracı
              </button>
            </div>

            {mounted ? (
              <WalletMultiButton className="!h-9 !rounded !bg-[#14181F] !px-3.5 !text-xs !font-semibold hover:!bg-[#0F5132]" />
            ) : (
              <div className="h-9 w-32 animate-pulse rounded border border-[#E4DFD3] bg-[#EFEAE0]" />
            )}
          </div>
        )}
      </div>

      {!isLanding && showBanner && (
        <div className="border-t border-[#E4DFD3] px-4 py-1 text-[11px] text-[#14181F]/40">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-2">
            <p className="truncate">
              Prototip. Bu uygulama kanıt ve otomasyon katmanıdır, hukuki tavsiye değildir.
            </p>
            <button
              type="button"
              onClick={() => setShowBanner(false)}
              aria-label="Uyarıyı kapat"
              className="shrink-0 rounded p-0.5 hover:text-[#14181F]"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
