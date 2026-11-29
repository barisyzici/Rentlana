import fs from "fs";
import path from "path";
import crypto from "crypto";
import type { LeaseCategory, LeaseData } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "lease.json");

export function sha256Hex(input: string): string {
  return crypto.createHash("sha256").update(input, "utf8").digest("hex");
}

export function readLease(): LeaseData | null {
  try {
    if (!fs.existsSync(DATA_FILE)) return null;
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(raw) as LeaseData;
  } catch {
    return null;
  }
}

export function writeLease(lease: LeaseData): LeaseData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(lease, null, 2), "utf8");
  return lease;
}

export function clearLease(): void {
  if (fs.existsSync(DATA_FILE)) {
    fs.unlinkSync(DATA_FILE);
  }
}

export function createSeedLease(
  landlordWallet: string,
  tenantWallet: string,
  demoType: "konut" | "arac" = "konut"
): LeaseData {
  const now = new Date().toISOString();
  const landlord = landlordWallet.trim();
  const tenant = tenantWallet.trim();
  const isArac = demoType === "arac";

  const category: LeaseCategory = isArac ? "arac" : "konut";
  const address = isArac
    ? "34 RNT 2022 · 2022 Renault Clio"
    : "Caferağa Mah. Moda Cad. No: 42 D: 5, Kadıköy / İstanbul";
  const monthlyRent = isArac ? 500 : 1000;
  const deposit = isArac ? 1000 : 2000;
  const months = isArac ? 3 : 12;

  const sampleContract = isArac
    ? `ARAÇ KİRA SÖZLEŞMESİ (DEMO)

1. TARAFLAR
Kiraya Veren Cüzdanı: ${landlord}
Kiracı Cüzdanı: ${tenant}

2. KİRALANAN ARAÇ (Plaka / Model)
Bilgi: ${address}

3. KİRA SÜRESİ VE BEDELİ
Süre: ${months} Gün
Günlük Kira Bedeli: ${monthlyRent} tUSDC
Depozito (Güvence Bedeli): ${deposit} tUSDC

4. ÖZEL HÜKÜMLER
- Araç teslim anındaki fotoğraflarla belgelenmiştir.
- İade sırasında kaporta çizik/göçük, lastik, iç temizlik ve yakıt/km kontrol edilir.`
    : `KONUT KİRA SÖZLEŞMESİ (DEMO)

1. TARAFLAR
Kiraya Veren (Ev Sahibi) Cüzdanı: ${landlord}
Kiracı Cüzdanı: ${tenant}

2. KİRALANAN TAŞINMAZ
Adres: ${address}

3. KİRA SÜRESİ VE BEDELİ
Süre: ${months} Ay
Aylık Kira Bedeli: ${monthlyRent} tUSDC (Gerçek hayatta banka/PTT kanalıyla ödenir)
Depozito (Güvence Bedeli): ${deposit} tUSDC (TBK m. 342 uyarınca 3 aylık kira sınırının altındadır)

4. ÖZEL HÜKÜMLER
- Taşınmaz teslim anındaki fotoğraflarla belgelenmiştir.
- Tahliye sonunda giriş/çıkış fotoğrafları karşılaştırılarak hasar tespiti yapılır.`;

  const contractHash = sha256Hex(sampleContract);

  const seed: LeaseData = {
    id: `lease-demo-${demoType}`,
    category,
    address,
    landlordWallet: landlord,
    tenantWallet: tenant,
    monthlyRent,
    deposit,
    months,
    currentMonth: 1,
    createdAt: now,
    contractText: sampleContract,
    contractHash,
    depositPaid: false,
    rentPayments: [],
    moveInPhotos: [],
    moveOutPhotos: [],
    settlement: {
      arbitratorVotes: [],
      settled: false,
    },
    events: [
      {
        id: crypto.randomUUID(),
        type: "LEASE_CREATED",
        title: isArac ? "Demo Araç Kirası Oluşturuldu" : "Demo Konut Kirası Oluşturuldu",
        description: `${address} için ${months} ${isArac ? "günlük" : "aylık"} örnek kiralama yüklendi.`,
        timestamp: now,
      },
      {
        id: crypto.randomUUID(),
        type: "CONTRACT_DRAFTED",
        title: "Sözleşme Taslağı Hazırlandı",
        description: `Sözleşme özeti SHA-256: ${contractHash.slice(0, 16)}...`,
        timestamp: now,
        hash: contractHash,
      },
    ],
  };

  return writeLease(seed);
}
