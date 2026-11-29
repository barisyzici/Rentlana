import type { Metadata } from "next";
import "./globals.css";
import { WalletProvider } from "@/components/WalletProvider";
import { RoleProvider } from "@/components/RoleContext";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Rentlana — Her kiralamada güven.",
  description:
    "Sözleşme, emanet depozito, teslim fotoğrafları ve AI hasar raporu; hepsi Solana üzerinde şeffaf ve doğrulanabilir.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="h-full antialiased">
      <body className="min-h-full bg-slate-50 font-sans text-slate-900">
        <WalletProvider>
          <RoleProvider>
            <div className="flex min-h-screen flex-col">
              <Navbar />
              <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
                {children}
              </main>
            </div>
          </RoleProvider>
        </WalletProvider>
      </body>
    </html>
  );
}
