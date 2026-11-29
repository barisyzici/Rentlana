"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, FileCheck2, Hash, Lock } from "lucide-react";
import { ExplorerLink } from "@/components/ExplorerLink";
import type { LeaseData } from "@/lib/types";

export default function KanitPage() {
  const [lease, setLease] = useState<LeaseData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/lease")
      .then((r) => r.json())
      .then((d) => setLease(d.lease || null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-32 animate-pulse border border-[#E4DFD3] bg-white" />
        <div className="h-64 animate-pulse border border-[#E4DFD3] bg-white" />
      </div>
    );
  }

  if (!lease) {
    return (
      <div className="border border-[#E4DFD3] bg-white p-10 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#E4DFD3] text-[#14181F]/40">
          <FileCheck2 className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-serif text-xl font-normal tracking-tight text-[#14181F]">
          Henüz kayıtlı kanıt bulunmuyor
        </h1>
        <p className="mt-1 text-xs text-[#14181F]/50">
          Kira akışı sayfasından yeni bir kiralama başlatın veya Demo&apos;yu dene butonunu kullanın.
        </p>
        <Link
          href="/kiralama"
          className="mt-5 inline-flex items-center gap-1.5 bg-[#14181F] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0F5132]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kira Akışına Dön</span>
        </Link>
      </div>
    );
  }

  const events = [...lease.events].reverse();

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="border border-[#E4DFD3] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FileCheck2 className="h-5 w-5 text-[#0F5132]" />
            <h1 className="font-serif text-xl font-normal tracking-tight text-[#14181F]">
              Kanıt Dosyası
            </h1>
          </div>
          <Link
            href="/kiralama"
            className="inline-flex items-center gap-1.5 border border-[#E4DFD3] px-3.5 py-2 text-xs font-semibold text-[#14181F] transition hover:border-[#14181F]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kira Akışına Dön</span>
          </Link>
        </div>

        {/* Lease metadata */}
        <div className="mt-5 grid gap-4 border border-[#E4DFD3] p-4 font-mono text-xs sm:grid-cols-2">
          <div>
            <span className="text-[#14181F]/40">Taşınmaz</span>
            <p className="mt-0.5 font-semibold text-[#14181F]">{lease.address}</p>
          </div>
          <div>
            <span className="text-[#14181F]/40">Kira / Depozito</span>
            <p className="mt-0.5 tabular-nums text-[#14181F]">
              {lease.monthlyRent} tUSDC/ay · {lease.deposit} tUSDC depozito
            </p>
          </div>
          <div className="truncate">
            <span className="text-[#14181F]/40">Ev Sahibi</span>
            <p className="mt-0.5 text-[11px] text-[#14181F]/60">{lease.landlordWallet}</p>
          </div>
          <div className="truncate">
            <span className="text-[#14181F]/40">Kiracı</span>
            <p className="mt-0.5 text-[11px] text-[#14181F]/60">{lease.tenantWallet}</p>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="border border-[#E4DFD3] bg-white p-6">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-[#14181F]/40">
          Zaman Çizelgesi — {events.length} kayıt
        </h2>

        <ol className="mt-6 space-y-0 border-l border-[#E4DFD3] pl-6">
          {events.map((ev) => {
            const isSealed = Boolean(ev.txSignature);
            return (
              <li key={ev.id} className="relative pb-6 last:pb-0">
                {/* dot */}
                <span
                  className={`absolute -left-[25px] top-1 flex h-3 w-3 items-center justify-center ${
                    isSealed ? "bg-[#14181F]" : "bg-[#0F5132]"
                  }`}
                >
                  {isSealed ? <Lock className="h-1.5 w-1.5 text-white" /> : null}
                </span>

                <div className="border border-[#E4DFD3] bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#14181F]">{ev.title}</span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#14181F]/40">
                      <Clock className="h-3 w-3" />
                      {new Date(ev.timestamp).toLocaleString("tr-TR")}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#14181F]/50">{ev.description}</p>

                  {(ev.txSignature || ev.hash) && (
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      {ev.txSignature && <ExplorerLink signature={ev.txSignature} />}
                      {ev.hash && (
                        <span className="inline-flex items-center gap-1 border border-[#E4DFD3] px-2 py-1 font-mono text-[10px] text-[#14181F]/50">
                          <Hash className="h-3 w-3" />
                          {ev.hash.slice(0, 16)}...
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
