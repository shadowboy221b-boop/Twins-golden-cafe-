import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { CAFE, CONTACT_DETAILS_READY } from "@/data/site";
import { useOpenNow } from "@/components/bits";
import { lead } from "@/lib/lead";

/**
 * The bar across the bottom of a phone.
 *
 * Somebody arrives from Google onto a post about momos, reads it, decides —
 * and then has to go looking for the number. It is in the header behind a
 * menu button and at the very bottom of the footer, and on a long post that
 * is a lot of scrolling to do while hungry. The cart button does not help:
 * it only appears once something is already in the cart, which is a different
 * person entirely.
 *
 * So: two actions, always within thumb reach, on every page. Phones only —
 * on a desktop the header never leaves the screen and already carries them.
 *
 * It waits for the reader to scroll past the first screen before sliding up,
 * so the page still opens on the photograph rather than on a sales bar.
 */

const TEL = `tel:${CAFE.phone.replace(/\s/g, "")}`;
const WA = `https://wa.me/${CAFE.whatsapp}?text=${encodeURIComponent(
  `Hi! I'd like to order from ${CAFE.name}.`,
)}`;

function PhoneIcon({ className = "size-[1.05rem]" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
    </svg>
  );
}

function WhatsAppIcon({ className = "size-[1.05rem]" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M3.5 20.5l1.3-4A8.5 8.5 0 1 1 8 19.3l-4.5 1.2Z" />
      <path d="M9 9.2c.4 2.2 2.4 4.3 4.8 4.8l1-1.2 2 .9c-.3 1.2-1.4 2-2.6 1.8-3-.5-5.7-3.2-6.2-6.2-.2-1.2.6-2.3 1.8-2.6l.9 2-1.1 1Z" />
    </svg>
  );
}

export function OrderBar() {
  // The staff app is not a page anybody orders from, and a bar across the
  // bottom of it would only sit over the day sheet.
  const path = useRouterState({ select: (st) => st.location.pathname });
  const open = useOpenNow(CAFE.openMinutes, CAFE.closeMinutes);
  const [up, setUp] = useState(false);

  useEffect(() => {
    const onScroll = () => setUp(window.scrollY > 160);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The number has to be real before the site offers it; see site.ts.
  if (!CONTACT_DETAILS_READY || path.startsWith("/staff")) return null;

  return (
    <div
      // aria-hidden while it is down, so a screen reader is not offered two
      // buttons that are sliding off the bottom of the page
      aria-hidden={!up}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-orange/20 bg-ink/95 backdrop-blur-md transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:hidden ${
        up ? "translate-y-0" : "translate-y-full"
      }`}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-stretch gap-2.5 px-3.5 py-2.5">
        <a
          href={TEL}
          onClick={() => lead("call", "order-bar")}
          tabIndex={up ? undefined : -1}
          className="flex items-center gap-2 rounded-full border border-paper/22 px-5 text-[0.62rem] font-extrabold uppercase tracking-[0.18em] text-paper transition-colors duration-300 active:border-orange active:text-orange"
        >
          <PhoneIcon />
          Call
        </a>
        <a
          href={WA}
          target="_blank"
          rel="noopener"
          onClick={() => lead("whatsapp", "order-bar")}
          tabIndex={up ? undefined : -1}
          className="flex flex-1 items-center justify-center gap-2 rounded-full bg-orange py-3 text-[0.62rem] font-extrabold uppercase tracking-[0.18em] text-ink transition-transform duration-300 active:scale-[0.98]"
        >
          <WhatsAppIcon />
          {/* The sign in the header already says whether the kitchen is on.
              Here it changes what the button promises, so an order placed at
              midnight is not taken as one going out at midnight. */}
          {open === false ? "Order for tomorrow" : "Order on WhatsApp"}
        </a>
      </div>
    </div>
  );
}
