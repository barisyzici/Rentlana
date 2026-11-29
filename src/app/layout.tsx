import type { Metadata } from "next";
import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { WalletProvider } from "@/components/WalletProvider";
import { RoleProvider } from "@/components/RoleContext";
import { Navbar } from "@/components/Navbar";

const instrumentSerif = Instrument_Serif({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-serif",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Rentlana — Her kiralamada güven.",
  description:
    "Depozito iadesinde kimin haklı olduğunu kimse tahmin etmesin. Sözleşme, emanet ve teslim fotoğrafları Solana üzerinde baştan hazır.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`${instrumentSerif.variable} ${inter.variable} ${jetbrainsMono.variable} h-full`}
    >
      <body className="min-h-full bg-[#F6F3EC] font-sans text-[#14181F]">
        <WalletProvider>
          <RoleProvider>
            <div className="flex min-h-screen flex-col">
              <Navbar />
              <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
                {children}
              </main>
            </div>
          </RoleProvider>
        </WalletProvider>
      </body>
    </html>
  );
}
