"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, FileCheck2, Hash } from "lucide-react";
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
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Kanıt dosyası yükleniyor...
      </div>
    );
  }

  if (!lease) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <FileCheck2 className="mx-auto h-10 w-10 text-slate-300" />
        <h1 className="mt-3 text-lg font-bold text-slate-900">
          Henüz Kayıtlı Kanıt Yok
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Önce kira akışı sayfasından yeni bir sözleşme oluşturun veya Demo Verisi Yükle butonunu kullanın.
        </p>
        <Link
          href="/"
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kira Akışına Dön
        </Link>
      </div>
    );
  }

  const events = [...lease.events].reverse();

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-5 w-5 text-emerald-600" />
            <h1 className="text-lg font-bold text-slate-900">
              Kanıt Dosyası — Zaman Çizelgesi
            </h1>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kira Akışına Dön
          </Link>
        </div>

        <div className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-2">
          <div>
            <span className="text-slate-500">Taşınmaz:</span>
            <p className="font-semibold text-slate-900">{lease.address}</p>
          </div>
          <div>
            <span className="text-slate-500">Kira / Depozito:</span>
            <p className="font-semibold text-slate-900">
              {lease.monthlyRent} tUSDC/ay · {lease.deposit} tUSDC depozito
            </p>
          </div>
          <div className="truncate">
            <span className="text-slate-500">Ev Sahibi:</span>
            <p className="font-mono text-[11px] text-slate-700">{lease.landlordWallet}</p>
          </div>
          <div className="truncate">
            <span className="text-slate-500">Kiracı:</span>
            <p className="font-mono text-[11px] text-slate-700">{lease.tenantWallet}</p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900">
          Olaylar ve Zincir Kayıtları ({events.length})
        </h2>

        <ol className="mt-4 space-y-4 border-l-2 border-emerald-200 pl-4">
          {events.map((ev) => (
            <li key={ev.id} className="relative">
              <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-emerald-600 ring-4 ring-white" />
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900">{ev.title}</span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                    <Clock className="h-3 w-3" />
                    {new Date(ev.timestamp).toLocaleString("tr-TR")}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-700">{ev.description}</p>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {ev.txSignature && <ExplorerLink signature={ev.txSignature} />}
                  {ev.hash && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-200/70 px-2 py-1 font-mono text-[11px] text-slate-700">
                      <Hash className="h-3 w-3" />
                      {ev.hash.slice(0, 16)}...
                    </span>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
