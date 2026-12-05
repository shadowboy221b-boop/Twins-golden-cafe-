import type { CartLine } from "@/lib/cart";
import { ORDERING } from "@/data/ordering";
import { CAFE } from "@/data/site";
import { OFFER, bogoFor, offerLive } from "@/data/offer";

/**
 * What the guest pays, worked out once.
 *
 * The cart, the WhatsApp message and the record filed for the office all have
 * to agree to the rupee. They used to each add things up themselves, which is
 * fine until a discount arrives and one of them forgets it. Everything that
 * touches money now reads this.
 *
 * The order it is worked out in matters and is the order the guest reads:
 *
 *   food            what was picked, at board prices
 *   − discount      the website's own, off the food only
 *   + packing       one charge for each thing packed
 *   + delivery      nothing at all, or the flat charge
 *   = total
 *
 * Packing and delivery are never discounted: they are what the box and the
 * ride cost, not something the cafe is marking up.
 */

export type Freebie = { name: string; variant?: string | undefined; qty: number };

export type Bill = {
  /** the food at board prices, before anything */
  subtotal: number;
  /** what the website takes off the food, as a positive number */
  discount: number;
  /** boxes and bags, one for each thing packed */
  packing: number;
  /** the ride, or nothing */
  deliveryFee: number;
  /** what the guest hands over */
  total: number;
  /** whether the ride is free, and why */
  freeDelivery: boolean;
  freeByDistance: boolean;
  freeBySize: boolean;
  /** what still has to be added to earn a free ride, 0 once it is free */
  toFreeDelivery: number;
  /** extra plates the kitchen sends and nobody pays for */
  freebies: Freebie[];
};

export function billFor({
  lines,
  delivery,
  km,
  now,
}: {
  lines: CartLine[];
  /** false for a collection, when no ride is involved at all */
  delivery: boolean;
  /** how far away the guest is, when their phone has said */
  km: number | null;
  now?: Date;
}): Bill {
  const live = offerLive(now);

  const subtotal = lines.reduce((n, l) => n + l.qty * l.price, 0);
  const packing = lines.reduce((n, l) => n + l.qty, 0) * ORDERING.packing;

  // rounded to the rupee, because nobody hands over paise
  const discount = live ? Math.round((subtotal * OFFER.discountPercent) / 100) : 0;

  // Either reason is enough on its own, and a setting of 0 means that reason
  // does not apply at all — without that guard "over ₹0" would make every
  // delivery free the moment the cafe stopped offering free delivery. The size
  // is judged on the food at board prices: somebody who ordered enough has
  // ordered enough, and the website's own discount should not then take the
  // free ride away again.
  const freeByDistance =
    delivery && CAFE.freeDeliveryKm > 0 && km !== null && km <= CAFE.freeDeliveryKm;
  const freeBySize = delivery && CAFE.freeDeliveryOver > 0 && subtotal >= CAFE.freeDeliveryOver;
  const freeDelivery = !delivery || freeByDistance || freeBySize;
  const deliveryFee = delivery && !freeDelivery ? ORDERING.deliveryFee : 0;

  const freebies: Freebie[] = live
    ? lines.flatMap((l) => {
        const b = bogoFor(l.name, l.variant);
        // buy one, get one: the kitchen sends as many again
        return b ? [{ name: l.name, variant: l.variant, qty: l.qty }] : [];
      })
    : [];

  return {
    subtotal,
    discount,
    packing,
    deliveryFee,
    total: subtotal - discount + packing + deliveryFee,
    freeDelivery,
    freeByDistance,
    freeBySize,
    toFreeDelivery: CAFE.freeDeliveryOver > 0 ? Math.max(0, CAFE.freeDeliveryOver - subtotal) : 0,
    freebies,
  };
}
