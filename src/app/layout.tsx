import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { WalletProvider } from "@/components/WalletProvider";
import { RoleProvider } from "@/components/RoleContext";
import { Navbar } from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Kiracı Kalkanı | Solana Devnet Kira & Depozito Koruması",
  description:
    "Solana Devnet üzerinde kira sözleşmesi mühürleme, demo escrow depozito ve AI destekli hasar tahkimi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="h-full antialiased">
      <body className={`${inter.className} min-h-full bg-slate-50 text-slate-900`}>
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
