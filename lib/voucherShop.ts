/**
 * Darčekové poukážky sa predávajú na fotkynavyber.sk – v tom istom systéme,
 * v ktorom si klienti po fotení vyberajú fotky. mdfoto.sk ich len propaguje:
 * každé tlačidlo „Kúpiť“ vedie do e-shopu nižšie a ponuka (balíky, ceny,
 * platnosť, platba, doručenie) sa číta z jeho verejného API, aby sa ceny na
 * webe nikdy nerozišli s tým, čo kupujúci zaplatí.
 */
export const VOUCHER_SHOP_URL = "https://fotkynavyber.sk/poukazky/doman-s-r-o";
const VOUCHER_SHOP_API =
  "https://fotkynavyber.sk/api/public/voucher-shop/doman-s-r-o";

/** Ako často (v sekundách) sa ponuka z e-shopu načíta znova. */
const REVALIDATE_SECONDS = 3600;

export interface VoucherPackage {
  id: string;
  name: string;
  description: string;
  price: number;
}

export interface VoucherOffer {
  packages: VoucherPackage[];
  validityMonths: number;
  payment: { card: boolean; transfer: boolean };
  delivery: { pickup: boolean; postFee: number | null };
}

/**
 * Použije sa, keď e-shop nie je dostupný pri builde alebo pri obnove stránky.
 * Zodpovedá ponuke e-shopu zo 4. 12. 2026.
 */
const FALLBACK_OFFER: VoucherOffer = {
  packages: [
    {
      id: "fallback-novorodenci",
      name: "Novorodenecké fotenie - ateliér",
      description: "10 retušovaných fotiek, tlač 10x15cm",
      price: 150,
    },
    {
      id: "fallback-rodinne",
      name: "Rodinné a narodeninové fotenie - ateliér",
      description: "10 retušovaných fotiek, tlač 10x15 cm",
      price: 130,
    },
    {
      id: "fallback-tehotenske",
      name: "Tehotenské fotenie - ateliér",
      description: "10 retušovaných fotiek, tlač 10x15 cm",
      price: 130,
    },
  ],
  validityMonths: 6,
  payment: { card: true, transfer: false },
  delivery: { pickup: true, postFee: 5 },
};

type Json = Record<string, unknown>;

const obj = (v: unknown): Json =>
  v && typeof v === "object" && !Array.isArray(v) ? (v as Json) : {};
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const str = (v: unknown): string => (typeof v === "string" ? v.trim() : "");
const num = (v: unknown): number | null =>
  typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null;

/** Turns the shop's public JSON into an offer; null when it doesn't look right. */
function parseOffer(data: unknown): VoucherOffer | null {
  const d = obj(data);
  const packages: VoucherPackage[] = [];
  for (const t of list(d.types)) {
    for (const raw of list(obj(t).packages)) {
      const p = obj(raw);
      const name = str(p.name);
      const price = num(p.price);
      if (!name || price === null) continue;
      packages.push({
        id: str(p.id) || name,
        name,
        description: str(p.description),
        price,
      });
    }
  }
  if (packages.length === 0) return null;
  const payment = obj(d.payment);
  const delivery = obj(d.delivery);
  return {
    packages,
    validityMonths: num(d.validityMonths) || FALLBACK_OFFER.validityMonths,
    payment: { card: payment.card === true, transfer: payment.transfer === true },
    delivery: {
      pickup: Boolean(delivery.pickup),
      postFee: delivery.post ? num(obj(delivery.post).fee) ?? 0 : null,
    },
  };
}

export async function getVoucherOffer(): Promise<VoucherOffer> {
  try {
    const res = await fetch(VOUCHER_SHOP_API, {
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return FALLBACK_OFFER;
    return parseOffer(await res.json()) ?? FALLBACK_OFFER;
  } catch {
    return FALLBACK_OFFER;
  }
}

// ── Texty a obrázky ─────────────────────────────────────────────────────────

/** 150 → "150 €", 12.5 → "12,50 €". */
export function formatEur(n: number): string {
  return Number.isInteger(n)
    ? `${n} €`
    : `${n.toFixed(2).replace(".", ",")} €`;
}

/** 1 mesiac, 2–4 mesiace, 5+ mesiacov. */
export function monthsLabel(n: number): string {
  if (n === 1) return "1 mesiac";
  if (n >= 2 && n <= 4) return `${n} mesiace`;
  return `${n} mesiacov`;
}

/** "Novorodenecké fotenie - ateliér" → "Novorodenecké fotenie – ateliér". */
export function packageTitle(name: string): string {
  return name.replace(/\s-\s/g, " – ");
}

/** "tlač 10x15cm" → "tlač 10×15 cm". */
export function packageDescription(text: string): string {
  return text.replace(/(\d+)\s*x\s*(\d+)\s*cm/gi, "$1×$2 cm");
}

interface PackageLook {
  order: number;
  src: string;
  alt: string;
  objectPosition: string;
}

const LOOKS: Array<{ match: RegExp; look: PackageLook }> = [
  {
    match: /novoroden/i,
    look: {
      order: 0,
      src: "/images/novorodenci/mdfoto-novorodenecke-fotenie (1).jpg",
      alt: "Spiaci novorodenec s ružovou čelenkou drží pletené srdiečko",
      objectPosition: "50% 50%",
    },
  },
  {
    match: /rodin|narodenin|det/i,
    look: {
      order: 1,
      src: "/images/rodinky-deti/mdfoto-rodinne-fotenie (23).jpg",
      alt: "Mama sa smeje s dcérou na rodinnom fotení v ateliéri",
      objectPosition: "38% 50%",
    },
  },
  {
    match: /tehot|tehuľ/i,
    look: {
      order: 2,
      src: "/images/tehulky/mdfoto-tehotenske-fotenie (1).jpg",
      alt: "Čiernobiely portrét tehuľky, ktorá drží bruško",
      objectPosition: "50% 40%",
    },
  },
];

const DEFAULT_LOOK: PackageLook = {
  order: 3,
  src: "/images/rodinky-deti/mdfoto-rodinne-fotenie (25).jpg",
  alt: "Rodinné fotenie MDFOTO",
  objectPosition: "50% 50%",
};

/** The photo and position a package gets on the page, matched by its name. */
export function packageLook(name: string): PackageLook {
  return LOOKS.find((l) => l.match.test(name))?.look ?? DEFAULT_LOOK;
}

/** "Platba kartou", "Platba kartou alebo prevodom", … */
export function paymentLabel(p: VoucherOffer["payment"]): string {
  if (p.card && p.transfer) return "Platba kartou alebo prevodom";
  if (p.transfer) return "Platba prevodom na účet";
  return "Platba kartou";
}

/** ["e-mailom", "osobne v ateliéri", "poštou"] → "E-mailom, osobne v ateliéri alebo poštou". */
export function deliveryLabel(d: VoucherOffer["delivery"]): string {
  const ways = ["e-mailom"];
  if (d.pickup) ways.push("osobne v ateliéri");
  if (d.postFee !== null) ways.push("poštou");
  const text =
    ways.length === 1
      ? ways[0]
      : `${ways.slice(0, -1).join(", ")} alebo ${ways[ways.length - 1]}`;
  return text.charAt(0).toUpperCase() + text.slice(1);
}
