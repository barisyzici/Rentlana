"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { Shield, FileCheck2, Home } from "lucide-react";
import { useRole } from "./RoleContext";

export function Navbar() {
  const pathname = usePathname();
  const { role, setRole } = useRole();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="bg-amber-50 border-b border-amber-200 px-3 py-1.5 text-center text-xs font-medium text-amber-900">
        Prototip. Gerçek hayatta kira bedeli banka/PTT üzerinden ödenmelidir; bu uygulama kanıt ve otomasyon katmanıdır, hukuki tavsiye değildir.
      </div>
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <Shield className="h-4 w-4" />
            </span>
            <span>Kiracı Kalkanı</span>
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
              Devnet
            </span>
          </Link>

          <nav className="flex items-center gap-1 text-sm">
            <Link
              href="/"
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium transition ${
                pathname === "/"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Home className="h-3.5 w-3.5" />
              <span>Kira Akışı</span>
            </Link>
            <Link
              href="/kanit"
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium transition ${
                pathname === "/kanit"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <FileCheck2 className="h-3.5 w-3.5" />
              <span>Kanıt Dosyası</span>
            </Link>
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-medium">
            <button
              type="button"
              onClick={() => setRole("landlord")}
              className={`rounded-md px-2.5 py-1 transition ${
                role === "landlord"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Ev Sahibi
            </button>
            <button
              type="button"
              onClick={() => setRole("tenant")}
              className={`rounded-md px-2.5 py-1 transition ${
                role === "tenant"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Kiracı
            </button>
          </div>

          {mounted ? (
            <WalletMultiButton className="!h-9 !rounded-lg !bg-emerald-600 !px-3 !text-xs !font-semibold hover:!bg-emerald-700" />
          ) : (
            <div className="h-9 w-32 animate-pulse rounded-lg bg-slate-200" />
          )}
        </div>
      </div>
    </header>
  );
}
