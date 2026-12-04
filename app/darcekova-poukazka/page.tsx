import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import VoucherCardMock from "@/components/VoucherCardMock";
import { og } from "@/lib/seo";
import {
  VOUCHER_SHOP_URL,
  deliveryLabel,
  formatEur,
  getVoucherOffer,
  monthsLabel,
  packageDescription,
  packageLook,
  packageTitle,
  paymentLabel,
  type VoucherOffer,
} from "@/lib/voucherShop";

/** The offer comes from the shop; re-read it at most once an hour. */
export const revalidate = 3600;

const DESCRIPTION =
  "Darujte fotenie novorodenca, rodinky alebo tehuľky v Nitre. Darčeková poukážka MDFOTO s vlastným venovaním – kúpite ju online za pár minút.";

export const metadata: Metadata = {
  title: "Darčeková poukážka na fotenie",
  description: DESCRIPTION,
  alternates: { canonical: "/darcekova-poukazka" },
  openGraph: og({
    title: "Darčeková poukážka na fotenie | MDFOTO",
    description: DESCRIPTION,
    url: "/darcekova-poukazka",
    image: "/images/rodinky-deti/mdfoto-rodinne-fotenie (24).jpg",
    imageAlt: "Darčeková poukážka na fotenie – MDFOTO",
  }),
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Domov", item: "https://mdfoto.sk" },
    {
      "@type": "ListItem",
      position: 2,
      name: "Darčeková poukážka",
      item: "https://mdfoto.sk/darcekova-poukazka",
    },
  ],
};

const SHOP_LABEL = VOUCHER_SHOP_URL.replace(/^https?:\/\//, "");

/** "a, b alebo c" */
function orList(items: string[]): string {
  return items.length < 2
    ? items.join("")
    : `${items.slice(0, -1).join(", ")} alebo ${items[items.length - 1]}`;
}

/** How the voucher reaches the buyer, in a sentence or two. */
function deliveryText(offer: VoucherOffer): string {
  const { payment, delivery } = offer;
  const email = `Poukážka príde e-mailom ${
    payment.card ? "hneď po zaplatení" : "po pripísaní platby"
  }.`;
  const printed: string[] = [];
  if (delivery.pickup) printed.push("vyzdvihnúť v ateliéri");
  if (delivery.postFee !== null) {
    printed.push(
      delivery.postFee > 0
        ? `nechať poslať poštou (${formatEur(delivery.postFee)})`
        : "nechať poslať poštou"
    );
  }
  return printed.length
    ? `${email} Vytlačenú si ju môžete ${orList(printed)}.`
    : email;
}

function paymentStep(p: VoucherOffer["payment"]): { title: string; text: string } {
  if (p.card && p.transfer) {
    return {
      title: "Zaplaťte kartou alebo prevodom",
      text: "Kartou je zaplatené hneď. Pri prevode dostanete platobné údaje aj QR kód PAY by square.",
    };
  }
  if (p.transfer) {
    return {
      title: "Zaplaťte prevodom",
      text: "Platobné údaje aj QR kód PAY by square dostanete hneď po odoslaní objednávky.",
    };
  }
  return {
    title: "Zaplaťte kartou",
    text: "Kartou, cez Apple Pay alebo Google Pay – bezpečne cez platobnú bránu Stripe.",
  };
}

export default async function DarcekovaPoukazkaPage() {
  const offer = await getVoucherOffer();
  const packages = [...offer.packages].sort(
    (a, b) => packageLook(a.name).order - packageLook(b.name).order || a.price - b.price
  );
  const minPrice = Math.min(...packages.map((p) => p.price));
  const validity = monthsLabel(offer.validityMonths);
  const hasPrinted = offer.delivery.pickup || offer.delivery.postFee !== null;

  const highlights = [
    paymentLabel(offer.payment),
    deliveryLabel(offer.delivery),
    `Platí ${validity}`,
  ];

  const steps = [
    {
      title: "Vyberte fotenie a balík",
      text: "Novorodenecké, rodinné alebo tehotenské fotenie – podľa toho, komu poukážku darujete.",
    },
    {
      title: "Zvoľte motív a venovanie",
      text: "Univerzálny, vianočný, narodeninový alebo zamilovaný motív a pár osobných slov pre obdarovaného.",
    },
    paymentStep(offer.payment),
    {
      title: "Darujte",
      text: `${deliveryText(offer)} Termín fotenia si obdarovaný dohodne s Majkou.`,
    },
  ];

  const faqs = [
    {
      q: "Ako dlho poukážka platí?",
      a: `${validity.charAt(0).toUpperCase()}${validity.slice(1)} odo dňa zaplatenia. Posledný deň platnosti je uvedený priamo na poukážke.`,
    },
    {
      q: "Ako ju obdarovaný uplatní?",
      a: "Ozve sa Majke telefonicky alebo e-mailom, dohodnú si termín fotenia a uvedie kód poukážky. Poukážka platí na jedno fotenie a uplatniť ju môže ktokoľvek, kto má jej kód.",
    },
    {
      q: "Čo ak si obdarovaný vyberie väčší balík alebo viac fotiek?",
      a: "Balík aj počet fotiek sa dá zmeniť po dohode s Majkou. Rozdiel v cene sa doplatí priamo u nej.",
    },
    {
      q: "Ako poukážku dostanem?",
      a: hasPrinted
        ? `${deliveryText(offer)} Vytlačená poukážka je pripravená najneskôr do 5 pracovných dní od zaplatenia.`
        : deliveryText(offer),
    },
    {
      q: "Prečo sa poukážka kupuje na fotkynavyber.sk?",
      a: "Je to systém, v ktorom MDFOTO poukážky vystavuje a overuje a v ktorom si po fotení vyberáte fotky. Predávajúcim je DOMAN s.r.o., fotkynavyber.sk nákup len technicky zabezpečuje.",
    },
    {
      q: "Môžem od kúpy odstúpiť?",
      a: "Áno, do 14 dní od nákupu aj bez udania dôvodu. Formulár „Odstúpiť od zmluvy“ nájdete priamo na stránke s poukážkami.",
    },
  ];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={faqSchema} />

      {/* ─── HERO ─────────────────────────────────────────────────── */}
      <section className="pt-28 md:pt-36 pb-16 md:pb-24">
        <div className="container-wide grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-16 items-center">
          <div className="space-y-6">
            <nav aria-label="Breadcrumb">
              <ol className="flex items-center gap-1.5 text-xs text-charcoal-400">
                <li>
                  <Link href="/" className="hover:text-charcoal-800 transition-colors">
                    Domov
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li aria-current="page" className="text-charcoal-700">
                  Darčeková poukážka
                </li>
              </ol>
            </nav>
            <p className="section-label">Darčeková poukážka · Nitra &amp; okolie</p>
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl leading-[1.1] text-charcoal-800 text-balance">
              Darujte spomienky,{" "}
              <em className="text-rose-dark">ktoré nestratia hodnotu</em>
            </h1>
            <p className="text-lg text-charcoal-600 leading-relaxed max-w-xl">
              Poukážka na fotenie novorodenca, rodinky alebo tehuľky. Vyberiete
              balík, motív poukážky a venovanie – celé to zaberie pár minút.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href={VOUCHER_SHOP_URL}
                className="btn-primary inline-flex items-center justify-center gap-3 whitespace-nowrap"
              >
                Kúpiť poukážku
                <ArrowRight size={16} aria-hidden />
              </a>
              <a href="#ako-to-funguje" className="btn-outline text-center whitespace-nowrap">
                Ako to funguje
              </a>
            </div>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-charcoal-600">
              {highlights.map((h) => (
                <li key={h} className="flex items-center gap-2">
                  <Check size={15} className="text-rose-dark shrink-0" aria-hidden />
                  {h}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative min-h-[440px] sm:min-h-[540px]">
            <div className="absolute top-0 right-0 w-[86%] h-[360px] sm:h-[460px] overflow-hidden">
              <Image
                src="/images/rodinky-deti/mdfoto-rodinne-fotenie (24).jpg"
                alt="Tri dievčatká v ružových šatách sa smejú na fotení v ateliéri"
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 90vw, 45vw"
              />
            </div>
            <VoucherCardMock
              className="absolute left-0 bottom-0 w-[min(340px,84%)] -rotate-2"
              subtitle="na rodinné fotenie"
              recipient="Lucku, Emku a Sofiu"
              footer={["Kód 7K3M-Q9TR", `Platí ${validity}`]}
            />
          </div>
        </div>
      </section>

      {/* ─── PACKAGES ─────────────────────────────────────────────── */}
      <section className="bg-cream-200 py-20 md:py-24">
        <div className="container-wide">
          <div className="text-center mb-14">
            <p className="section-label mb-3">Na čo poukážka platí</p>
            <h2 className="section-heading">Vyberte fotenie, ktoré darujete</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {packages.map((p) => {
              const look = packageLook(p.name);
              return (
                <article key={p.id} className="bg-cream-50 flex flex-col">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image
                      src={look.src}
                      alt={look.alt}
                      fill
                      className="object-cover"
                      style={{ objectPosition: look.objectPosition }}
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  </div>
                  <div className="p-6 md:p-7 flex flex-col gap-3 flex-1">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-serif text-xl text-charcoal-800">
                        {packageTitle(p.name)}
                      </h3>
                      <span className="font-serif text-xl text-rose-dark whitespace-nowrap">
                        {formatEur(p.price)}
                      </span>
                    </div>
                    {p.description && (
                      <p className="text-sm text-charcoal-600 leading-relaxed">
                        {packageDescription(p.description)}
                      </p>
                    )}
                    <a
                      href={VOUCHER_SHOP_URL}
                      className="mt-auto self-start inline-flex items-center gap-2 min-h-[44px] text-xs tracking-widest uppercase text-charcoal-800 hover:text-rose-dark transition-colors"
                    >
                      Darovať tento balík
                      <ArrowRight size={14} aria-hidden />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>

          <p className="text-center text-sm text-charcoal-600 mt-10 max-w-2xl mx-auto leading-relaxed">
            Poukážky sú od {formatEur(minPrice)}. Ostatné balíky a doplatky
            nájdete v{" "}
            <Link href="/cennik" className="underline hover:text-rose-dark transition-colors">
              cenníku
            </Link>
            .
          </p>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─────────────────────────────────────────── */}
      <section id="ako-to-funguje" className="py-20 md:py-28 scroll-mt-16 md:scroll-mt-20">
        <div className="container-wide">
          <div className="text-center mb-14">
            <p className="section-label mb-3">Ako to funguje</p>
            <h2 className="section-heading">Poukážku máte za pár minút</h2>
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {steps.map((s, i) => (
              <li key={s.title} className="border-t border-rose-muted pt-5 space-y-3">
                <span aria-hidden className="block font-serif italic text-4xl leading-none text-rose-dark">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="font-serif text-xl text-charcoal-800">{s.title}</h3>
                <p className="text-sm text-charcoal-600 leading-relaxed">{s.text}</p>
              </li>
            ))}
          </ol>

          <div className="text-center mt-14">
            <a
              href={VOUCHER_SHOP_URL}
              className="btn-primary inline-flex items-center justify-center gap-3"
            >
              Vybrať poukážku
              <ArrowRight size={16} aria-hidden />
            </a>
          </div>
        </div>
      </section>

      {/* ─── QUOTE + SAFE PURCHASE ────────────────────────────────── */}
      <section className="bg-charcoal-800">
        <div className="container-wide py-20 md:py-24 grid grid-cols-1 lg:grid-cols-5 gap-12 items-center">
          <figure className="lg:col-span-3 space-y-5">
            <blockquote className="font-serif italic text-2xl md:text-3xl leading-relaxed text-cream-100">
              &bdquo;Fotografia je nádherným darom, ktorý nadobúda na hodnote
              časom… pretože čas môžeme zastaviť len vďaka fotografiám.&ldquo;
            </blockquote>
            <figcaption className="text-xs tracking-widest text-rose-light">
              – MAJKA DOMANOVÁ
            </figcaption>
          </figure>

          <div className="lg:col-span-2 border border-charcoal-600 p-8 space-y-4">
            <p className="section-label text-rose-light">Bezpečný nákup</p>
            <p className="text-sm text-cream-300 leading-relaxed">
              Poukážky predávame cez fotkynavyber.sk – ten istý systém, v ktorom
              si po fotení vyberáte fotky.
              {offer.payment.card && " Platbu kartou spracuje zabezpečená platobná brána Stripe."}{" "}
              Obchodné podmienky aj formulár na odstúpenie od zmluvy nájdete
              priamo pri objednávke.
            </p>
            <a
              href={VOUCHER_SHOP_URL}
              className="inline-flex items-center gap-3 px-8 py-3.5 bg-cream-100 text-charcoal-800 text-sm tracking-widest uppercase font-sans whitespace-nowrap hover:bg-rose-light transition-colors duration-300"
            >
              Kúpiť poukážku
              <ArrowRight size={16} aria-hidden />
            </a>
            <p className="text-xs text-charcoal-300 break-all">{SHOP_LABEL}</p>
          </div>
        </div>
      </section>

      {/* ─── FAQ ──────────────────────────────────────────────────── */}
      <section className="py-20 md:py-28">
        <div className="container-narrow">
          <div className="text-center mb-12">
            <p className="section-label mb-3">Časté otázky</p>
            <h2 className="section-heading">Čo vás môže zaujímať</h2>
          </div>

          <div className="space-y-3">
            {faqs.map((item, i) => (
              <details key={item.q} open={i === 0} className="border border-cream-300 p-5 group">
                <summary className="font-serif text-lg text-charcoal-800 cursor-pointer list-none flex justify-between items-center gap-4">
                  <span>{item.q}</span>
                  <span className="flex-shrink-0 text-rose-dark text-xl font-sans group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm text-charcoal-700 leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>

          <p className="text-center text-sm text-charcoal-600 mt-10">
            Iná otázka? Zavolajte na{" "}
            <a href="tel:+421948505587" className="underline hover:text-rose-dark transition-colors">
              0948 505 587
            </a>{" "}
            alebo napíšte na{" "}
            <a href="mailto:mdfoto.sk@gmail.com" className="underline hover:text-rose-dark transition-colors">
              mdfoto.sk@gmail.com
            </a>
            .
          </p>
        </div>
      </section>
    </>
  );
}
