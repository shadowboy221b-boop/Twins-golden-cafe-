import { CAFE } from "@/data/site";

/**
 * The running offer — the band at the top of every page, the card that shows
 * on arrival, and what the cart takes off the bill.
 *
 * Everything the counter might want to change lives here. Set `live` to false
 * and the band, the card and every discount disappear together; nothing else
 * in the site has to be touched. A band that promises a discount the cart does
 * not give is worse than no band at all, so one setting drives all three.
 */

/** Off the food, for ordering on the website rather than anywhere else. */
const DISCOUNT_PERCENT = 20;

/**
 * Buy one, get one free — on these six and nothing else.
 *
 * The second plate is not charged for and never appears as a price: the guest
 * pays for what they picked and the kitchen sends twice as many. So one of
 * these in the cart means two on the tray, two means four, and the bill does
 * not move. Prices are here only so the card and the band can say what the
 * free one is worth.
 */
const BOGO = [
  { name: "Chicken Grill Sandwich", poster: "Chicken Sandwich", price: 99 },
  // only the fried one is ₹99; the steamed momo is ₹89 and is not in the offer
  { name: "Veg Momo", variant: "Fried", poster: "Veg Momos Fried", price: 99 },
  { name: "Cheesy Chicken Pizza", poster: "Cheesy Chicken Pizza", price: 179 },
  { name: "Vanilla Milkshake", poster: "Vanilla Milkshake", price: 119 },
  { name: "Brownie (Fudge)", poster: "Brownie", price: 70 },
  { name: "Chicken Tandoori Burger", poster: "Tandoori Fried Chicken Burger", price: 149 },
] as const;

export const OFFER = {
  /** the whole thing, on or off */
  live: true,

  /** what the anniversary is called, on the card and in the band */
  title: "2 Year Anniversary",

  /**
   * The days it runs, as YYYY-MM-DD, read against the guest's own clock. The
   * offer switches itself on and off at midnight without anybody deploying
   * anything, so a tab left open overnight stops promising yesterday's prices.
   */
  startsOn: "2026-12-05",
  endsOn: "2026-12-10",

  /** off the food, before packing and before any delivery charge */
  discountPercent: DISCOUNT_PERCENT,

  /** buy one of these and the second is free */
  bogo: BOGO,

  /**
   * No free gift while the anniversary runs. Three offers at once is one the
   * guest cannot hold in their head, and the counter cannot explain at the
   * door. Put a gift back here and the cart offers it again.
   */
  gifts: [] as readonly { name: string; emoji: string; worth: number }[],

  /** what the gift used to need; kept so the cart's bar still has a figure */
  minSpend: 299,

  /**
   * The band. The first line is the offer; the rest are the reasons somebody
   * who arrived from an advertisement keeps reading. Five is the ceiling — a
   * longer strip is one nobody finishes.
   *
   * Every figure is read from the settings above rather than typed again, so
   * the band can never promise what the cart does not give.
   */
  lines: [
    `🎉 2 YEAR ANNIVERSARY — Website-la order பண்ணா FLAT ${DISCOUNT_PERCENT}% OFF!`,
    "🍔 BUY 1 GET 1 FREE — Sandwich • Momos • Pizza • Milkshake • Brownie • Burger",
    "⏳ Dec 5 – Dec 10 மட்டும்",
    // Nothing about the delivery charge up here. It is a cost, not a reason to
    // keep reading, and the cart states it plainly before anybody pays.
    `📍 ${CAFE.deliveryPlaces.join(" • ")} — வீட்டுக்கே Delivery`,
    "💳 UPI / Cash on Delivery",
  ],
} as const;

export type Gift = { name: string; emoji: string; worth: number };

/** "5 Dec" / "10 Dec" — how the card and the band say the dates. */
const dayLabel = (iso: string) => {
  const d = new Date(`${iso}T12:00:00`);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

export const offerStartLabel = () => dayLabel(OFFER.startsOn);
export const offerEndLabel = () => dayLabel(OFFER.endsOn);

/**
 * Whether the offer is running, read against the guest's own clock.
 *
 * Called on every render rather than worked out once. The last day counts in
 * full — the offer ends as that day ends, not as it begins.
 */
export function offerLive(now: Date = new Date()): boolean {
  if (!OFFER.live) return false;
  if (OFFER.startsOn) {
    const start = new Date(`${OFFER.startsOn}T00:00:00`);
    if (!Number.isNaN(start.getTime()) && now < start) return false;
  }
  if (OFFER.endsOn) {
    const end = new Date(`${OFFER.endsOn}T23:59:59`);
    if (!Number.isNaN(end.getTime()) && now > end) return false;
  }
  return true;
}

/** The one gift, when there is one. Empty during the anniversary. */
export const soleGift: Gift | null = OFFER.gifts.length === 1 ? OFFER.gifts[0]! : null;

/** What the guest still has to add before a gift unlocks. */
export function giftProgress(subtotal: number) {
  const unlocked = subtotal >= OFFER.minSpend;
  return {
    unlocked,
    left: Math.max(0, OFFER.minSpend - subtotal),
    pct: Math.min(100, Math.round((subtotal / OFFER.minSpend) * 100)),
  };
}

/**
 * Whether a line in the cart is one of the buy-one-get-one six.
 *
 * Matched on the board's own name, not the poster's, and on the variant where
 * one matters: the fried momo is in the offer at ₹99 and the steamed one at
 * ₹89 is not, so a cart holding the wrong one must not be promised a free
 * plate the counter will refuse.
 */
export function bogoFor(name: string, variant?: string) {
  const n = name.trim().toLowerCase();
  return OFFER.bogo.find(
    (b) =>
      b.name.toLowerCase() === n &&
      (!("variant" in b) || (b as { variant: string }).variant === variant),
  );
}
