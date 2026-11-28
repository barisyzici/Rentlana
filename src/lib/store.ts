import fs from "fs";
import path from "path";
import crypto from "crypto";
import { LeaseData } from "./types";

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

export function createSeedLease(landlordWallet?: string, tenantWallet?: string): LeaseData {
  const now = new Date().toISOString();
  const landlord = landlordWallet || "DemoLandlord1111111111111111111111111111111";
  const tenant = tenantWallet || "DemoTenant111111111111111111111111111111111";

  const sampleContract = `KONUT KİRA SÖZLEŞMESİ (DEMO)

1. TARAFLAR
Kiraya Veren (Ev Sahibi): ${landlord}
Kiracı: ${tenant}

2. KİRALANAN TAŞINMAZ
Adres: Caferağa Mah. Moda Cad. No: 42 D: 5, Kadıköy / İstanbul

3. KİRA SÜRESİ VE BEDELİ
Süre: 12 Ay
Aylık Kira Bedeli: 1000 tUSDC (Gerçek hayatta banka/PTT kanalıyla ödenir)
Depozito (Güvence Bedeli): 2000 tUSDC (TBK m. 342 uyarınca 3 aylık kira sınırının altındadır)

4. ÖZEL HÜKÜMLER
- Taşınmaz teslim anındaki fotoğraflarla belgelenmiştir.
- Tahliye sonunda giriş/çıkış fotoğrafları karşılaştırılarak hasar tespiti yapılır.
- Olağan kullanımdan kaynaklanan yıpranmalar kiracıya yüklenemez.`;

  const contractHash = sha256Hex(sampleContract);

  const seed: LeaseData = {
    id: "lease-demo-1",
    address: "Caferağa Mah. Moda Cad. No: 42 D: 5, Kadıköy / İstanbul",
    landlordWallet: landlord,
    tenantWallet: tenant,
    monthlyRent: 1000,
    deposit: 2000,
    months: 12,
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
        title: "Demo Kira Kaydı Oluşturuldu",
        description: "Kadıköy / İstanbul adresi için 12 aylık örnek kira sözleşmesi yüklendi.",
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
