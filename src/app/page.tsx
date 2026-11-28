"use client";

import { useRole } from "@/components/RoleContext";
import { useWallet } from "@solana/wallet-adapter-react";

export default function HomePage() {
  const { role } = useRole();
  const { publicKey } = useWallet();

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">
          Kiracı Kalkanı — Solana Devnet MVP
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Aktif Rol:{" "}
          <span className="font-semibold text-emerald-700">
            {role === "landlord" ? "Ev Sahibi" : "Kiracı"}
          </span>
          {" · "}
          Cüzdan:{" "}
          <span className="font-mono text-xs text-slate-700">
            {publicKey ? publicKey.toBase58() : "Bağlı değil"}
          </span>
        </p>
        <p className="mt-3 text-sm text-slate-500">
          Proje iskeleti, Phantom cüzdan bağlantısı ve Devnet setup scripti hazır.
        </p>
      </section>
    </div>
  );
}
