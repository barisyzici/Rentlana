"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock, FileCheck2, Hash, Lock } from "lucide-react";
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
        <div className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (!lease) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-indigo-900">
          <FileCheck2 className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-lg font-semibold tracking-tight text-indigo-900">
          Henüz kayıtlı kanıt bulunmuyor
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          Kira akışı sayfasından yeni bir kiralama başlatın veya Demo&apos;yu dene butonunu kullanın.
        </p>
        <Link
          href="/kiralama"
          className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-indigo-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-800"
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
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FileCheck2 className="h-5 w-5 text-teal-600" />
            <h1 className="text-lg font-semibold tracking-tight text-indigo-900">
              Kanıt Dosyası
            </h1>
          </div>
          <Link
            href="/kiralama"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-indigo-900 transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kira Akışına Dön</span>
          </Link>
        </div>

        <div className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-2">
          <div>
            <span className="text-slate-500">Taşınmaz</span>
            <p className="mt-0.5 font-semibold text-indigo-900">{lease.address}</p>
          </div>
          <div>
            <span className="text-slate-500">Kira / Depozito</span>
            <p className="mt-0.5 font-semibold text-indigo-900">
              {lease.monthlyRent} tUSDC/ay · {lease.deposit} tUSDC depozito
            </p>
          </div>
          <div className="truncate">
            <span className="text-slate-500">Ev Sahibi</span>
            <p className="mt-0.5 font-mono text-[11px] text-slate-600">{lease.landlordWallet}</p>
          </div>
          <div className="truncate">
            <span className="text-slate-500">Kiracı</span>
            <p className="mt-0.5 font-mono text-[11px] text-slate-600">{lease.tenantWallet}</p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold tracking-tight text-indigo-900">
          Zaman Çizelgesi ({events.length} Kayıt)
        </h2>

        <ol className="mt-5 space-y-4 border-l-2 border-teal-200 pl-5">
          {events.map((ev) => {
            const isSealed = Boolean(ev.txSignature);
            return (
              <li key={ev.id} className="relative">
                <span
                  className={`absolute -left-[29px] top-1 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-white ${
                    isSealed ? "bg-indigo-900 text-white" : "bg-teal-500 text-white"
                  }`}
                >
                  {isSealed ? <Lock className="h-2.5 w-2.5" /> : <CheckCircle2 className="h-2.5 w-2.5" />}
                </span>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-indigo-900">{ev.title}</span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                      <Clock className="h-3 w-3" />
                      {new Date(ev.timestamp).toLocaleString("tr-TR")}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{ev.description}</p>

                  {(ev.txSignature || ev.hash) && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      {ev.txSignature && <ExplorerLink signature={ev.txSignature} />}
                      {ev.hash && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/70 px-2.5 py-1 font-mono text-[11px] text-slate-600">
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
