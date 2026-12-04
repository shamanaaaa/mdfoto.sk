import Link from "next/link";
import VoucherCardMock from "@/components/VoucherCardMock";
import { VOUCHER_SHOP_URL } from "@/lib/voucherShop";

/** Homepage block that points to the gift voucher page and the shop. */
export default function VoucherTeaser() {
  return (
    <section className="bg-cream-100 py-20 md:py-24">
      <div className="container-wide grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        <div
          aria-hidden="true"
          className="relative h-[300px] sm:h-[360px] bg-rose-light overflow-hidden"
        >
          <VoucherCardMock
            dark
            title="Veselé Vianoce"
            subtitle="poukážka na fotenie"
            className="absolute left-[6%] top-[9%] w-[62%] -rotate-6"
          />
          <VoucherCardMock
            subtitle="na rodinné fotenie"
            footer={["Kód 7K3M-Q9TR"]}
            className="absolute left-[30%] top-[34%] w-[64%] rotate-3"
          />
        </div>

        <div className="space-y-5">
          <p className="section-label">Darček na Vianoce aj narodeniny</p>
          <h2 className="section-heading text-balance">
            Hľadáte darček? <em className="text-rose-dark">Darujte fotenie.</em>
          </h2>
          <p className="text-charcoal-600 leading-relaxed max-w-lg">
            Darčeková poukážka na fotenie novorodenca, rodinky alebo tehuľky –
            s vlastným venovaním. Kúpite ju online za pár minút.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 pt-2">
            <a href={VOUCHER_SHOP_URL} className="btn-primary text-center">
              Kúpiť poukážku
            </a>
            <Link href="/darcekova-poukazka" className="btn-outline text-center">
              Viac o poukážke
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
