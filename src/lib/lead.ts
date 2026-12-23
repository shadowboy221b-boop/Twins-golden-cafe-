/**
 * A lead is somebody reaching for the phone, for WhatsApp, or for the map.
 *
 * Those three are what a cafe guest actually does — far more of them than fill
 * a cart and check out. None of them were measured, so every monthly report
 * could count website orders and then had to guess at everything else. From
 * here on each one is an event, and the guessing stops.
 *
 * The listeners sit on plain links. gtag and the pixel both send on a beacon,
 * which survives the page being left, so the call still connects at the same
 * speed it always did.
 */
import { gaEvent } from "@/lib/ga";
import { track } from "@/lib/pixel";

export type LeadKind = "call" | "whatsapp" | "directions" | "swiggy";

/** Meta has a short list of standard events; these are the ones that fit. */
const META: Record<LeadKind, string> = {
  call: "Contact",
  whatsapp: "Contact",
  directions: "FindLocation",
  swiggy: "Contact",
};

/**
 * `where` names the spot on the site, so the report can say which placement
 * earned the lead — the footer number is not the same as the one in the hero.
 */
export function lead(kind: LeadKind, where: string) {
  gaEvent(`lead_${kind}`, { lead_type: kind, placement: where });
  track(META[kind], { lead_type: kind, placement: where });
}
