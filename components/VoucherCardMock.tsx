import clsx from "clsx";

interface VoucherCardMockProps {
  title?: string;
  /** Line under the title, e.g. "na rodinné fotenie". */
  subtitle: string;
  recipient?: string;
  /** Small print along the bottom edge, e.g. ["Kód 7K3M-Q9TR", "Platí 6 mesiacov"]. */
  footer?: string[];
  dark?: boolean;
  className?: string;
}

/**
 * A picture of a gift voucher in the MDFOTO look – decoration only, the real
 * voucher is issued by the shop on fotkynavyber.sk.
 */
export default function VoucherCardMock({
  title = "Darčeková poukážka",
  subtitle,
  recipient,
  footer,
  dark = false,
  className,
}: VoucherCardMockProps) {
  return (
    <div
      aria-hidden="true"
      className={clsx(
        "p-2.5 shadow-[0_24px_60px_rgba(17,17,17,0.2)]",
        dark ? "bg-charcoal-800" : "bg-cream-50",
        className
      )}
    >
      <div
        className={clsx(
          "border px-4 sm:px-6 pt-5 sm:pt-6 pb-4 flex flex-col items-center text-center gap-1.5",
          dark ? "border-rose-dark" : "border-rose-muted"
        )}
      >
        <span
          className={clsx(
            "text-[10px] tracking-extra-widest",
            dark ? "text-rose-muted" : "text-charcoal-400"
          )}
        >
          MDFOTO
        </span>
        <span
          className={clsx(
            "font-serif italic text-lg sm:text-2xl lg:text-[28px] leading-tight",
            dark ? "text-rose-light" : "text-charcoal-800"
          )}
        >
          {title}
        </span>
        <span
          className={clsx(
            "text-xs",
            dark ? "text-charcoal-300" : "text-charcoal-600"
          )}
        >
          {subtitle}
        </span>
        {recipient && (
          <>
            <span className="w-10 h-px bg-rose-muted my-2" />
            <span className="text-[10px] tracking-widest uppercase text-rose-dark font-semibold">
              Pre
            </span>
            <span className="font-serif text-lg text-charcoal-800">
              {recipient}
            </span>
          </>
        )}
        {footer && footer.length > 0 && (
          <span
            className={clsx(
              "self-stretch flex gap-2 mt-3 pt-2.5 border-t border-dashed text-[11px]",
              footer.length > 1 ? "justify-between" : "justify-center",
              dark
                ? "border-charcoal-600 text-charcoal-300"
                : "border-rose-light text-charcoal-600"
            )}
          >
            {footer.map((f) => (
              <span key={f}>{f}</span>
            ))}
          </span>
        )}
      </div>
    </div>
  );
}
