import Link from "next/link";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Coins,
  Cpu,
  FileSignature,
  Globe,
  Hash,
  Lock,
  Scale,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";

const HOW_IT_WORKS = [
  {
    step: 1,
    title: "Sözleşme ve imza",
    desc: "AI ile Türkçe sözleşme taslağı hazırlanır; ev sahibi ve kiracı cüzdanlarıyla imzalar.",
    icon: FileSignature,
  },
  {
    step: 2,
    title: "Depozito emanete",
    desc: "Güvence bedeli tUSDC olarak emanet (demo escrow) hesabına kilitlenir.",
    icon: Lock,
  },
  {
    step: 3,
    title: "Teslim fotoğrafları mühürlenir",
    desc: "Giriş fotoğraflarının SHA-256 özeti Solana Memo programıyla zincire yazılır.",
    icon: Camera,
  },
  {
    step: 4,
    title: "AI hasar raporu",
    desc: "Tahliye sırasında giriş ve çıkış fotoğrafları yan yana karşılaştırılır.",
    icon: Sparkles,
  },
  {
    step: 5,
    title: "Uzlaşma ve otomatik dağıtım",
    desc: "Tarafların onayı veya 3 hakem oyuyla depozito anında bölüştürülür.",
    icon: Scale,
  },
];

const TECH_STACK = [
  {
    name: "Solana",
    role: "Hızlı ve düşük ücretli işlemler, zincir üstü mühür",
    icon: Globe,
  },
  {
    name: "SPL Token / tUSDC",
    role: "Stablecoin ile ödeme, devnet'te demo",
    icon: Coins,
  },
  {
    name: "Memo programı",
    role: "Sözleşme ve fotoğraf hash'leri zincirde",
    icon: Hash,
  },
  {
    name: "Phantom",
    role: "Cüzdan bağlantısı ve mesaj imzalama",
    icon: Wallet,
  },
  {
    name: "Gemini",
    role: "AI ile sözleşme taslağı ve hasar analizi",
    icon: Cpu,
  },
  {
    name: "Next.js",
    role: "Modern, hızlı ve mobil uyumlu web uygulaması",
    icon: ShieldCheck,
  },
];

const PARTNERS = [
  "Dev3pack Hackathon",
  "Base3 Hub",
  "Solana",
  "Architect",
];

export default function LandingPage() {
  return (
    <div className="space-y-16 pb-12">
      {/* 1. HERO */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-teal-400/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-indigo-900/10 blur-3xl"
        />

        <div className="relative grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700 ring-1 ring-inset ring-teal-200">
              <Lock className="h-3 w-3" />
              <span>Solana Devnet · Kanıt & Emanet Katmanı</span>
            </span>

            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-indigo-900 sm:text-5xl">
              Rentlana
            </h1>
            <p className="mt-2 text-xl font-medium tracking-tight text-teal-600 sm:text-2xl">
              Her kiralamada güven.
            </p>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Sözleşme, emanet depozito, teslim fotoğrafları ve AI hasar raporu; hepsi Solana üzerinde şeffaf ve doğrulanabilir.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/kiralama"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800"
              >
                <span>Başlayalım</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#nasil-calisir"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-indigo-900 transition hover:bg-slate-50"
              >
                <span>Nasıl çalışır</span>
              </a>
            </div>
          </div>

          {/* Product Mockup Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-medium text-slate-500">
                    Örnek Konut Kirası
                  </span>
                  <h2 className="text-sm font-semibold text-indigo-900">
                    Kadıköy / Moda · 12 Ay
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-medium text-indigo-900 ring-1 ring-inset ring-indigo-200">
                  <Lock className="h-3 w-3" />
                  <span>Zincirde mühürlü</span>
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <span className="text-[11px] text-slate-500">Aylık Kira</span>
                  <p className="mt-0.5 font-semibold text-indigo-900">1.000 tUSDC</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <span className="text-[11px] text-slate-500">Emanet Depozito</span>
                  <p className="mt-0.5 font-semibold text-teal-700">2.000 tUSDC</p>
                </div>
              </div>

              <div className="mt-3 space-y-2 text-xs">
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2">
                  <span className="text-slate-600">Sözleşme SHA-256 Mührü</span>
                  <span className="inline-flex items-center gap-1 font-medium text-teal-600">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Tamamlandı
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2">
                  <span className="text-slate-600">Giriş Fotoğrafları (4 adet)</span>
                  <span className="inline-flex items-center gap-1 font-medium text-teal-600">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Mühürlü
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PROBLEM -> ÇÖZÜM */}
      <section className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <span className="inline-block rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-200">
            Problem
          </span>
          <h2 className="mt-3 text-lg font-semibold tracking-tight text-indigo-900">
            Depozito iadesi kavgası
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Depozito iadesi kavgası: ev sahibi &quot;hasar var&quot; der, kiracı &quot;yoktu&quot; der, kanıt yok.
          </p>
        </div>

        <div className="rounded-2xl border border-teal-200 bg-white p-6 shadow-sm ring-1 ring-teal-500/10">
          <span className="inline-block rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-700 ring-1 ring-inset ring-teal-200">
            Çözüm
          </span>
          <h2 className="mt-3 text-lg font-semibold tracking-tight text-indigo-900">
            Rentlana kanıtı baştan oluşturur.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Sözleşme ve giriş fotoğrafları teslim anında mühürlenir, depozito emanette bekler, çıkışta AI karşılaştırması ve şeffaf uzlaşma devreye girer.
          </p>
        </div>
      </section>

      {/* 3. NASIL ÇALIŞIR */}
      <section id="nasil-calisir" className="scroll-mt-24 space-y-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-indigo-900">
            Nasıl çalışır?
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Kiralama başlangıcından depozito iadesine kadar 5 şeffaf adım.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-300"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-900 text-xs font-semibold text-white">
                    {item.step}
                  </span>
                  <Icon className="h-4 w-4 text-teal-600" />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-indigo-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. ALTYAPI */}
      <section id="altyapi" className="scroll-mt-24 space-y-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-indigo-900">
            Altyapı
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Hızlı doğrulama, düşük işlem maliyeti ve yapay zeka destekli analiz.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TECH_STACK.map((tech) => {
            const Icon = tech.icon;
            return (
              <div
                key={tech.name}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-indigo-900">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="text-sm font-semibold text-indigo-900">
                    {tech.name}
                  </h3>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                  {tech.role}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. HACKATHON ORTAKLARI */}
      <section
        id="ortaklar"
        className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8"
      >
        <h2 className="text-lg font-semibold tracking-tight text-indigo-900">
          Bu proje şu hackathon için geliştirildi
        </h2>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {PARTNERS.map((partner) => (
            <span
              key={partner}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold tracking-tight text-indigo-900"
            >
              {partner}
            </span>
          ))}
        </div>
        <p className="mt-4 text-xs text-slate-500">
          Dev3pack Global Hackathon (27-29 Kasım) için geliştirilmiştir.
        </p>
      </section>

      {/* 6. YOL HARİTASI */}
      <section className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-indigo-900">
            Yol Haritası
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-teal-500 bg-white p-5 shadow-sm ring-1 ring-teal-500/20">
            <span className="inline-block rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700">
              Şimdi
            </span>
            <h3 className="mt-3 text-sm font-semibold text-indigo-900">
              Konut kiralama
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Sözleşme mührü, demo escrow depozito, giriş/çıkış fotoğraf kanıtı ve AI hasar raporu.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 opacity-75 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                Sıradaki
              </span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                Yakında
              </span>
            </div>
            <h3 className="mt-3 text-sm font-semibold text-indigo-900">
              Araç, Gelinlik ve Kıyafet, Ekipman
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Günlük kiralamalara özel teslim kontrol listeleri ve hasar modelleri.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 opacity-75 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                Sonra
              </span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                Yakında
              </span>
            </div>
            <h3 className="mt-3 text-sm font-semibold text-indigo-900">
              Lisanslı ödeme entegrasyonu
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Banka/PTT ve yerel ödeme kuruluşlarıyla tam uyumlu emanet akışı.
            </p>
          </div>
        </div>
      </section>

      {/* 7. CTA BAND */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-indigo-900 p-7 text-white shadow-sm sm:p-9">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            Depozito kavgasına son.
          </h2>
          <p className="mt-1 text-xs text-indigo-200">
            Solana Devnet üzerinde dakikalar içinde örnek bir kiralama akışı deneyin.
          </p>
        </div>
        <Link
          href="/kiralama"
          className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-400"
        >
          <span>Başlayalım</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      {/* 8. FOOTER */}
      <footer className="border-t border-slate-200 pt-8 text-xs text-slate-500">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-semibold text-indigo-900">Rentlana</span>
            <span className="mx-2 text-slate-300">·</span>
            <span>Her kiralamada güven.</span>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
            Devnet demo
          </span>
        </div>
        <p className="mt-3 leading-relaxed">
          Prototip. Gerçek hayatta kira bedeli banka/PTT üzerinden ödenmelidir; bu uygulama kanıt ve otomasyon katmanıdır, hukuki tavsiye değildir.
        </p>
      </footer>
    </div>
  );
}
