import { DamageReport, PhotoItem } from "./types";

function getAiConfig() {
  const baseUrl = (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const apiKey = process.env.AI_API_KEY?.trim() || "";
  const model = process.env.AI_MODEL || "gpt-4o-mini";
  return { baseUrl, apiKey, model };
}

export async function generateContractDraft(params: {
  address: string;
  landlordWallet: string;
  tenantWallet: string;
  monthlyRent: number;
  deposit: number;
  months: number;
}): Promise<{ text: string; isMock: boolean }> {
  const { baseUrl, apiKey, model } = getAiConfig();

  const fallback = `KONUT KİRA SÖZLEŞMESİ

1. TARAFLAR
Kiraya Veren (Ev Sahibi) Cüzdanı: ${params.landlordWallet}
Kiracı Cüzdanı: ${params.tenantWallet}

2. KİRALANAN TAŞINMAZ
Adres: ${params.address}

3. SÜRE, KİRA VE GÜVENCE BEDELİ (DEPOZİTO)
Kira Süresi: ${params.months} Ay
Aylık Kira Bedeli: ${params.monthlyRent} tUSDC (Gerçek hayatta banka/PTT üzerinden ödenmelidir)
Depozito Bedeli: ${params.deposit} tUSDC${
    params.deposit > params.monthlyRent * 3
      ? " [UYARI: TBK m. 342 uyarınca depozito 3 aylık kira bedelini aşmaktadır!]"
      : " (TBK m. 342 sınırına uygundur)"
  }

4. TESLİM VE TAHLİYE KOŞULLARI
- Taşınmaz teslim edilirken giriş fotoğrafları çekilir ve SHA-256 özeti Solana ağına mühürlenir.
- Tahliye sırasında çıkış fotoğrafları ile karşılaştırma yapılır; olağan yıpranma kiracıya yüklenemez.
- Uyuşmazlık halinde taraflar hakem oylaması sürecine başvurabilir.`;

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
            content:
              "Türk Borçlar Kanunu (TBK) çerçevesinde kısa, net ve sade Türkçe konut kira sözleşmesi taslağı hazırlayan bir asistansın. Hukuki tavsiye olmadığını belirten kısa bir not ekle.",
          },
          {
            role: "user",
            content: `Aşağıdaki bilgilerle kısa bir Türkçe kira sözleşmesi taslağı yaz:\nAdres: ${params.address}\nEv Sahibi Cüzdan: ${params.landlordWallet}\nKiracı Cüzdan: ${params.tenantWallet}\nAylık Kira: ${params.monthlyRent} tUSDC\nDepozito: ${params.deposit} tUSDC\nSüre: ${params.months} ay`,
          },
        ],
      }),
    });

    if (!res.ok) {
      return { text: fallback, isMock: true };
    }
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content?.trim();
    if (!content) {
      return { text: fallback, isMock: true };
    }
    return { text: content, isMock: false };
  } catch {
    return { text: fallback, isMock: true };
  }
}

export async function generateDamageReport(params: {
  moveInPhotos: PhotoItem[];
  moveOutPhotos: PhotoItem[];
  deposit: number;
}): Promise<DamageReport> {
  const { baseUrl, apiKey, model } = getAiConfig();

  const buildMockReport = (): DamageReport => {
    const items = [
      {
        room: params.moveOutPhotos[0]?.room || "Salon",
        finding: "Duvar yüzeyinde olağan kullanım dışı sürtünme ve lokal boya kalkması tespit edildi.",
        severity: "low" as const,
        suggestedDeductionPercent: 10,
      },
      {
        room: params.moveOutPhotos[1]?.room || "Mutfak",
        finding: "Tezgah kenarında küçük bir çatlak/çizik mevcut; profesyonel tamir gerekebilir.",
        severity: "medium" as const,
        suggestedDeductionPercent: 15,
      },
    ];
    const totalSuggestedPercent = Math.min(
      100,
      items.reduce((acc, i) => acc + i.suggestedDeductionPercent, 0)
    );
    const cappedDeductionAmount = Math.min(
      params.deposit,
      Math.round((params.deposit * totalSuggestedPercent) / 100)
    );
    return {
      items,
      summary:
        "Giriş ve çıkış fotoğrafları karşılaştırıldığında salonda hafif boya izi ve mutfak tezgahında orta düzey yüzey hasarı görülmektedir. Olağan yıpranma hariç tutularak depozitonun %25'i oranında kesinti önerilir.",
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
        text: `Giriş (move-in) ve çıkış (move-out) fotoğraflarını karşılaştır. Sadece JSON döndür:
{
  "items": [{"room": "string", "finding": "Türkçe açıklama", "severity": "low|medium|high", "suggestedDeductionPercent": number}],
  "summary": "Türkçe genel özet"
}
Toplam suggestedDeductionPercent 0-100 arasında olmalıdır. Olağan yıpranmayı (normal wear and tear) hasar sayma.`,
      },
    ];

    for (const p of params.moveInPhotos.slice(0, 5)) {
      contentParts.push({ type: "text", text: `Giriş Fotoğrafı (${p.room}):` });
      contentParts.push({ type: "image_url", image_url: { url: p.dataUrl } });
    }
    for (const p of params.moveOutPhotos.slice(0, 5)) {
      contentParts.push({ type: "text", text: `Çıkış Fotoğrafı (${p.room}):` });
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
