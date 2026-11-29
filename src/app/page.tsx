import Link from "next/link";
import {
  ArrowRight,
  Camera,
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
  { name: "Solana", role: "Hızlı ve düşük ücretli işlemler, zincir üstü mühür", icon: Globe },
  { name: "SPL Token / tUSDC", role: "Stablecoin ile ödeme, devnet'te demo", icon: Coins },
  { name: "Memo programı", role: "Sözleşme ve fotoğraf hash'leri zincirde", icon: Hash },
  { name: "Phantom", role: "Cüzdan bağlantısı ve mesaj imzalama", icon: Wallet },
  { name: "Gemini", role: "AI ile sözleşme taslağı ve hasar analizi", icon: Cpu },
  { name: "Next.js", role: "Modern, hızlı ve mobil uyumlu web uygulaması", icon: ShieldCheck },
];

const PARTNERS = ["Dev3pack Hackathon", "Base3 Hub", "Solana", "Architect"];

export default function LandingPage() {
  return (
    <div className="space-y-20 pb-16">
      {/* 1. HERO */}
      <section className="pt-8 lg:grid lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          {/* eyebrow */}
          <span className="inline-flex items-center gap-1.5 border border-[#E4DFD3] px-2.5 py-1 font-mono text-[11px] text-[#14181F]/50">
            <Lock className="h-3 w-3" />
            Solana Devnet · Kanıt &amp; Emanet Katmanı
          </span>

          <h1 className="mt-5 font-serif text-[clamp(52px,8vw,88px)] font-normal leading-none tracking-tight text-[#14181F]">
            Rentlana
          </h1>
          <p className="mt-3 font-serif text-2xl italic text-[#14181F]/60">
            Her kiralamada güven.
          </p>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-[#14181F]/60">
            Sözleşme, emanet depozito, teslim fotoğrafları ve AI hasar raporu — Solana üzerinde şeffaf ve doğrulanabilir.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/kiralama"
              className="inline-flex items-center gap-2 bg-[#14181F] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0F5132]"
            >
              <span>Başlayalım</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#nasil-calisir"
              className="inline-flex items-center gap-2 border border-[#E4DFD3] px-5 py-3 text-sm font-semibold text-[#14181F] transition hover:border-[#14181F]"
            >
              <span>Nasıl çalışır</span>
            </a>
          </div>
        </div>

        {/* Product mockup — receipt/document style */}
        <div className="mt-10 lg:col-span-5 lg:mt-0">
          <div className="border border-[#E4DFD3] bg-white p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#14181F]/40">Örnek</p>
                <h2 className="mt-0.5 text-sm font-semibold text-[#14181F]">
                  Kadıköy / Moda · 12 Ay
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 border border-[#14181F] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#14181F]">
                <Lock className="h-2.5 w-2.5" />
                Zincirde mühürlü
              </span>
            </div>

            {/* amounts */}
            <div className="mt-4 grid grid-cols-2 gap-px border border-[#E4DFD3] bg-[#E4DFD3]">
              <div className="bg-white p-3">
                <p className="font-mono text-[10px] text-[#14181F]/40">Aylık Kira</p>
                <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#14181F]">
                  1.000 tUSDC
                </p>
              </div>
              <div className="bg-white p-3">
                <p className="font-mono text-[10px] text-[#14181F]/40">Emanet Depozito</p>
                <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#0F5132]">
                  2.000 tUSDC
                </p>
              </div>
            </div>

            {/* events */}
            <div className="mt-3 space-y-1.5">
              {[
                { label: "Sözleşme SHA-256 Mührü", status: "Tamamlandı", ok: true },
                { label: "Giriş Fotoğrafları (4 adet)", status: "Mühürlü", ok: true },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between border border-[#E4DFD3] px-3 py-2 font-mono text-[11px]"
                >
                  <span className="text-[#14181F]/60">{row.label}</span>
                  <span className={row.ok ? "text-[#0F5132]" : "text-[#14181F]/40"}>
                    {row.status}
                  </span>
                </div>
              ))}
              <div className="border border-[#E4DFD3] px-3 py-2 font-mono text-[11px] text-[#14181F]/30">
                Tx: 3xMk…9Pq2
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PROBLEM → ÇÖZÜM */}
      <section className="border-t border-[#E4DFD3] pt-16">
        <div className="grid gap-px border border-[#E4DFD3] bg-[#E4DFD3] md:grid-cols-2">
          <div className="bg-white p-8">
            <span className="border border-[#C2410C] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#C2410C]">
              Problem
            </span>
            <h2 className="mt-4 text-xl font-semibold tracking-tight text-[#14181F]">
              Depozito iadesi kavgası
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#14181F]/60">
              Ev sahibi &quot;hasar var&quot; der, kiracı &quot;yoktu&quot; der, kanıt yok. Mahkemeye taşımak zor, sonuç belirsiz.
            </p>
          </div>
          <div className="bg-white p-8">
            <span className="border border-[#0F5132] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#0F5132]">
              Çözüm
            </span>
            <h2 className="mt-4 text-xl font-semibold tracking-tight text-[#14181F]">
              Rentlana kanıtı baştan oluşturur.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#14181F]/60">
              Sözleşme ve giriş fotoğrafları teslim anında mühürlenir, depozito emanette bekler, çıkışta AI karşılaştırması devreye girer.
            </p>
          </div>
        </div>
      </section>

      {/* 3. NASIL ÇALIŞIR */}
      <section id="nasil-calisir" className="scroll-mt-24">
        <div className="mb-10">
          <h2 className="font-serif text-4xl font-normal tracking-tight text-[#14181F]">
            Nasıl çalışır?
          </h2>
          <p className="mt-2 text-sm text-[#14181F]/50">
            Kiralama başlangıcından depozito iadesine kadar 5 şeffaf adım.
          </p>
        </div>

        <div className="grid gap-px border border-[#E4DFD3] bg-[#E4DFD3] sm:grid-cols-2 lg:grid-cols-5">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="flex flex-col bg-white p-5">
                <span className="font-serif text-6xl font-normal leading-none text-[#14181F]/8 tabular-nums">
                  {item.step}
                </span>
                <Icon className="mt-3 h-4 w-4 text-[#14181F]/40" />
                <h3 className="mt-3 text-sm font-semibold text-[#14181F]">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#14181F]/50">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. ALTYAPI */}
      <section id="altyapi" className="scroll-mt-24">
        <div className="mb-10">
          <h2 className="font-serif text-4xl font-normal tracking-tight text-[#14181F]">
            Altyapı
          </h2>
          <p className="mt-2 text-sm text-[#14181F]/50">
            Hızlı doğrulama, düşük işlem maliyeti ve yapay zeka destekli analiz.
          </p>
        </div>

        <div className="divide-y divide-[#E4DFD3] border border-[#E4DFD3]">
          {TECH_STACK.map((tech) => {
            const Icon = tech.icon;
            return (
              <div key={tech.name} className="flex items-center gap-4 bg-white px-5 py-4">
                <Icon className="h-4 w-4 shrink-0 text-[#14181F]/30" />
                <span className="w-36 shrink-0 text-sm font-semibold text-[#14181F]">
                  {tech.name}
                </span>
                <span className="text-sm text-[#14181F]/50">{tech.role}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. HACKATHON ORTAKLARI */}
      <section id="ortaklar" className="scroll-mt-24 border-t border-[#E4DFD3] pt-10">
        <p className="text-xs uppercase tracking-widest text-[#14181F]/40">
          Bu proje şu hackathon için geliştirildi
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {PARTNERS.map((partner) => (
            <span
              key={partner}
              className="border border-[#E4DFD3] px-4 py-2 text-xs font-semibold text-[#14181F]"
            >
              {partner}
            </span>
          ))}
        </div>
        <p className="mt-4 text-xs text-[#14181F]/40">
          Dev3pack Global Hackathon (27-29 Kasım) için geliştirilmiştir.
        </p>
      </section>

      {/* 6. YOL HARİTASI */}
      <section>
        <div className="mb-10">
          <h2 className="font-serif text-4xl font-normal tracking-tight text-[#14181F]">
            Yol Haritası
          </h2>
        </div>

        <div className="grid gap-px border border-[#E4DFD3] bg-[#E4DFD3] md:grid-cols-3">
          <div className="border-l-2 border-l-[#0F5132] bg-white p-6">
            <span className="font-mono text-[10px] font-semibold text-[#0F5132]">Şimdi</span>
            <h3 className="mt-3 text-sm font-semibold text-[#14181F]">Konut kiralama</h3>
            <p className="mt-1 text-xs text-[#14181F]/50">
              Sözleşme mührü, demo escrow depozito, giriş/çıkış fotoğraf kanıtı ve AI hasar raporu.
            </p>
          </div>
          <div className="bg-white p-6 opacity-60">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold text-[#14181F]/40">Sıradaki</span>
              <span className="border border-[#E4DFD3] px-1.5 py-0.5 font-mono text-[10px] text-[#14181F]/30">
                Yakında
              </span>
            </div>
            <h3 className="mt-3 text-sm font-semibold text-[#14181F]">Araç, Gelinlik ve Ekipman</h3>
            <p className="mt-1 text-xs text-[#14181F]/50">
              Günlük kiralamalara özel teslim kontrol listeleri ve hasar modelleri.
            </p>
          </div>
          <div className="bg-white p-6 opacity-60">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold text-[#14181F]/40">Sonra</span>
              <span className="border border-[#E4DFD3] px-1.5 py-0.5 font-mono text-[10px] text-[#14181F]/30">
                Yakında
              </span>
            </div>
            <h3 className="mt-3 text-sm font-semibold text-[#14181F]">Lisanslı ödeme entegrasyonu</h3>
            <p className="mt-1 text-xs text-[#14181F]/50">
              Banka/PTT ve yerel ödeme kuruluşlarıyla tam uyumlu emanet akışı.
            </p>
          </div>
        </div>
      </section>

      {/* 7. CTA BAND */}
      <section className="flex flex-wrap items-center justify-between gap-6 bg-[#14181F] px-8 py-10 text-white">
        <div>
          <h2 className="font-serif text-3xl font-normal tracking-tight">
            Depozito kavgasına son.
          </h2>
          <p className="mt-2 text-sm text-white/50">
            Solana Devnet üzerinde dakikalar içinde örnek bir kiralama akışı deneyin.
          </p>
        </div>
        <Link
          href="/kiralama"
          className="inline-flex items-center gap-2 bg-[#0F5132] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0F5132]/80"
        >
          <span>Başlayalım</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      {/* 8. FOOTER */}
      <footer className="border-t border-[#E4DFD3] pt-8 text-xs text-[#14181F]/40">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-serif text-sm font-normal text-[#14181F]">Rentlana</span>
            <span className="mx-2">·</span>
            <span>Her kiralamada güven.</span>
          </div>
          <span className="border border-[#E4DFD3] px-2.5 py-1 font-mono text-[11px]">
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
