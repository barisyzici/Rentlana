import { getCategoryMeta } from "./category";
import type { DamageItem, DamageReport, LeaseCategory, PhotoItem } from "./types";

function getAiConfig() {
  const baseUrl = (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const apiKey = process.env.AI_API_KEY?.trim() || "";
  const model = process.env.AI_MODEL || "gpt-4o-mini";
  return { baseUrl, apiKey, model };
}

const DAMAGE_FOCUS_BY_CATEGORY: Record<LeaseCategory, string> = {
  konut: "duvar, zemin, mobilya ve sabit tesisat",
  arac: "kaporta çizik, göçük, lastik durumu, iç temizlik ve yakıt/km seviyesi",
  gelinlik: "leke, yırtık, dikiş sökülmesi ve boncuk/pul kaybı",
  ekipman: "gövde çizik, kırık, lens/ekran hasarı ve eksik parça/aksesuar",
};

export async function generateContractDraft(params: {
  category?: LeaseCategory;
  address: string;
  landlordWallet: string;
  tenantWallet: string;
  monthlyRent: number;
  deposit: number;
  months: number;
}): Promise<{ text: string; isMock: boolean }> {
  const { baseUrl, apiKey, model } = getAiConfig();
  const category = params.category || "konut";
  const meta = getCategoryMeta(category);

  const tbkLine =
    category === "konut"
      ? params.deposit > params.monthlyRent * 3
        ? " [UYARI: TBK m. 342 uyarınca depozito 3 aylık kira bedelini aşmaktadır!]"
        : " (TBK m. 342 sınırına uygundur)"
      : "";

  const paymentNote =
    category === "konut" ? " (Gerçek hayatta banka/PTT üzerinden ödenmelidir)" : "";

  const fallback = `${meta.label.toUpperCase()} KİRA SÖZLEŞMESİ

1. TARAFLAR
Kiraya Veren Cüzdanı: ${params.landlordWallet}
Kiracı Cüzdanı: ${params.tenantWallet}

2. KİRALANAN (${meta.itemLabel})
Bilgi: ${params.address}

3. SÜRE, KİRA VE GÜVENCE BEDELİ (DEPOZİTO)
Kira Süresi: ${params.months} ${meta.unitCap}
${meta.unitCap}lık Kira Bedeli: ${params.monthlyRent} tUSDC${paymentNote}
Depozito Bedeli: ${params.deposit} tUSDC${tbkLine}

4. TESLİM VE İADE KOŞULLARI
- Teslim anında fotoğraflar çekilir ve SHA-256 özeti Solana ağına mühürlenir.
- İade sırasında (${DAMAGE_FOCUS_BY_CATEGORY[category]}) kontrol edilerek karşılaştırma yapılır.
- Olağan kullanımdan kaynaklanan yıpranmalar kiracıya yüklenemez.`;

  if (!apiKey) {
    return { text: fallback, isMock: true };
  }

  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        messages: [
          {
            role: "system",
            content: `Türk hukuku çerçevesinde ${meta.label} kiralaması için kısa, net Türkçe sözleşme taslağı hazırlayan bir asistansın. ${
              category === "konut" ? "TBK m. 342 depozito sınırına değin. " : ""
            }Hukuki tavsiye olmadığını belirten kısa bir not ekle.`,
          },
          {
            role: "user",
            content: `Kategori: ${meta.label}\n${meta.itemLabel}: ${params.address}\nKiraya Veren Cüzdan: ${params.landlordWallet}\nKiracı Cüzdan: ${params.tenantWallet}\nKira (${meta.unit}): ${params.monthlyRent} tUSDC\nDepozito: ${params.deposit} tUSDC\nSüre: ${params.months} ${meta.unit}`,
          },
        ],
      }),
    });

    if (!res.ok) return { text: fallback, isMock: true };
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content?.trim();
    if (!content) return { text: fallback, isMock: true };
    return { text: content, isMock: false };
  } catch {
    return { text: fallback, isMock: true };
  }
}

const MOCK_ITEMS_BY_CATEGORY: Record<
  LeaseCategory,
  { items: DamageItem[]; summary: string }
> = {
  konut: {
    items: [
      {
        room: "Salon",
        finding: "Duvar yüzeyinde lokal sürtünme izi ve boya kalkması tespit edildi.",
        severity: "low",
        suggestedDeductionPercent: 10,
      },
      {
        room: "Mutfak",
        finding: "Zemin/mobilya kenarında küçük çizik mevcut.",
        severity: "medium",
        suggestedDeductionPercent: 15,
      },
    ],
    summary:
      "Giriş ve çıkış fotoğrafları karşılaştırıldığında duvar ve mobilya yüzeylerinde hafif-orta düzey hasar görülmektedir. Depozitonun %25'i oranında kesinti önerilir.",
  },
  arac: {
    items: [
      {
        room: "Sağ Ön Çamurluk",
        finding: "Kaporta üzerinde yaklaşık 12 cm yüzeysel çizik ve küçük göçük tespit edildi.",
        severity: "medium",
        suggestedDeductionPercent: 20,
      },
      {
        room: "İç Mekan & Yakıt",
        finding: "Koltukta hafif leke ve yakıt seviyesinde 1/4 eksik (km farkı normal).",
        severity: "low",
        suggestedDeductionPercent: 10,
      },
    ],
    summary:
      "Araç teslim/iade karşılaştırmasında kaporta çiziği, iç temizlik ihtiyacı ve yakıt eksiği tespit edildi; lastiklerde sorun yok. Depozitonun %30'u oranında kesinti önerilir.",
  },
  gelinlik: {
    items: [
      {
        room: "Etek Ucu",
        finding: "Tül katmanında çıkarılabilir leke ve 3 cm küçük yırtık tespit edildi.",
        severity: "medium",
        suggestedDeductionPercent: 20,
      },
      {
        room: "Üst Beden & Dikiş",
        finding: "Arka fermuar yanında hafif dikiş gevşemesi ve birkaç boncuk kaybı mevcut.",
        severity: "low",
        suggestedDeductionPercent: 10,
      },
    ],
    summary:
      "Gelinlik kontrolünde etek ucunda leke/yırtık ve üst bedende küçük boncuk kaybı saptandı. Kuru temizleme ve tadilat için %30 kesinti önerilir.",
  },
  ekipman: {
    items: [
      {
        room: "Gövde",
        finding: "Dış kasada darbe kaynaklı yüzeysel çizik tespit edildi.",
        severity: "low",
        suggestedDeductionPercent: 10,
      },
      {
        room: "Aksesuar Seti",
        finding: "Taşıma çantasındaki yedek batarya/kablo parçası eksik görünüyor.",
        severity: "high",
        suggestedDeductionPercent: 25,
      },
    ],
    summary:
      "Ekipman iadesinde gövde çiziği ve eksik parça tespit edildi; ana ünitede kırık yok. Depozitonun %35'i oranında kesinti önerilir.",
  },
};

export async function generateDamageReport(params: {
  category?: LeaseCategory;
  moveInPhotos: PhotoItem[];
  moveOutPhotos: PhotoItem[];
  deposit: number;
}): Promise<DamageReport> {
  const { baseUrl, apiKey, model } = getAiConfig();
  const category = params.category || "konut";
  const focus = DAMAGE_FOCUS_BY_CATEGORY[category];

  const buildMockReport = (): DamageReport => {
    const preset = MOCK_ITEMS_BY_CATEGORY[category] || MOCK_ITEMS_BY_CATEGORY.konut;
    const totalSuggestedPercent = Math.min(
      100,
      preset.items.reduce((acc, i) => acc + i.suggestedDeductionPercent, 0)
    );
    const cappedDeductionAmount = Math.min(
      params.deposit,
      Math.round((params.deposit * totalSuggestedPercent) / 100)
    );
    return {
      items: preset.items,
      summary: preset.summary,
      totalSuggestedPercent,
      cappedDeductionAmount,
      generatedAt: new Date().toISOString(),
      isMock: true,
    };
  };

  if (!apiKey) {
    return buildMockReport();
  }

  try {
    const contentParts: Array<Record<string, unknown>> = [
      {
        type: "text",
        text: `Kategori: ${getCategoryMeta(category).label}. Giriş ve çıkış fotoğraflarını özellikle şu açılardan karşılaştır: ${focus}. Sadece JSON döndür:
{
  "items": [{"room": "string", "finding": "Türkçe açıklama", "severity": "low|medium|high", "suggestedDeductionPercent": number}],
  "summary": "Türkçe genel özet"
}
Toplam suggestedDeductionPercent 0-100 arasında olmalıdır. Olağan yıpranmayı hasar sayma.`,
      },
    ];

    for (const p of params.moveInPhotos.slice(0, 5)) {
      contentParts.push({ type: "text", text: `Giriş (${p.room}):` });
      contentParts.push({ type: "image_url", image_url: { url: p.dataUrl } });
    }
    for (const p of params.moveOutPhotos.slice(0, 5)) {
      contentParts.push({ type: "text", text: `Çıkış (${p.room}):` });
      contentParts.push({ type: "image_url", image_url: { url: p.dataUrl } });
    }

    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [{ role: "user", content: contentParts }],
      }),
    });

    if (!res.ok) return buildMockReport();
    const data = await res.json();
    const rawJson = data?.choices?.[0]?.message?.content;
    if (!rawJson) return buildMockReport();

    const parsed = JSON.parse(rawJson);
    const items = Array.isArray(parsed.items) ? parsed.items : [];
    const totalSuggestedPercent = Math.min(
      100,
      Math.max(
        0,
        items.reduce(
          (sum: number, it: { suggestedDeductionPercent?: number }) =>
            sum + (Number(it.suggestedDeductionPercent) || 0),
          0
        )
      )
    );
    const cappedDeductionAmount = Math.min(
      params.deposit,
      Math.round((params.deposit * totalSuggestedPercent) / 100)
    );

    return {
      items,
      summary: String(parsed.summary || "Hasar karşılaştırması tamamlandı."),
      totalSuggestedPercent,
      cappedDeductionAmount,
      generatedAt: new Date().toISOString(),
      isMock: false,
    };
  } catch {
    return buildMockReport();
  }
}
