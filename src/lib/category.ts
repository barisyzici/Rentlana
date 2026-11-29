import type { LeaseCategory } from "./types";

export const CATEGORY_META: Record<
  LeaseCategory,
  {
    label: string;
    itemLabel: string;
    itemPlaceholder: string;
    rentLabel: string;
    durationLabel: string;
    unit: string;
    unitCap: string;
  }
> = {
  konut: {
    label: "Konut",
    itemLabel: "Taşınmaz Adresi",
    itemPlaceholder: "Caferağa Mah. Moda Cad. No: 42 D: 5, Kadıköy / İstanbul",
    rentLabel: "Aylık Kira Bedeli (tUSDC)",
    durationLabel: "Süre (Ay)",
    unit: "ay",
    unitCap: "Ay",
  },
  arac: {
    label: "Araç",
    itemLabel: "Plaka / Model",
    itemPlaceholder: "34 RNT 2022 · 2022 Renault Clio",
    rentLabel: "Günlük Kira Bedeli (tUSDC)",
    durationLabel: "Süre (Gün)",
    unit: "gün",
    unitCap: "Gün",
  },
  gelinlik: {
    label: "Gelinlik & Kıyafet",
    itemLabel: "Ürün Adı / Beden",
    itemPlaceholder: "Fransız Dantelli A-Kesim Gelinlik · 38 Beden",
    rentLabel: "Günlük Kira Bedeli (tUSDC)",
    durationLabel: "Süre (Gün)",
    unit: "gün",
    unitCap: "Gün",
  },
  ekipman: {
    label: "Ekipman",
    itemLabel: "Ürün / Seri No",
    itemPlaceholder: "Sony A7 IV Gövde + 24-70mm Lens · SN: 441982",
    rentLabel: "Günlük Kira Bedeli (tUSDC)",
    durationLabel: "Süre (Gün)",
    unit: "gün",
    unitCap: "Gün",
  },
};

export function getCategoryMeta(category?: LeaseCategory) {
  return CATEGORY_META[category || "konut"] || CATEGORY_META.konut;
}
