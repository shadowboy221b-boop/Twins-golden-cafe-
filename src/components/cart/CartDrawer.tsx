import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import { Link } from "@tanstack/react-router";
import { itemKey, useCart, type CartLine } from "@/lib/cart";
import { AddButton, BagIcon } from "@/components/cart/AddButton";
import { addOns } from "@/data/menu";
import { CAFE } from "@/data/site";
import { GOOGLE } from "@/data/reviews";
import { OFFER, bogoFor, giftProgress, offerEndLabel, offerLive, soleGift } from "@/data/offer";
import { billFor, type Bill } from "@/lib/bill";
import { ORDERING, OTP_READY, UPI_READY } from "@/data/ordering";
import { confirmOtp, isOtpUnavailable, otpErrorMessage, sendOtp } from "@/lib/otp";
import { useOpenNow } from "@/components/bits";
import { pingAdd, pingSent, setSoundOn, soundOn } from "@/lib/sound";
import { track, trackCustom } from "@/lib/pixel";
import { gaEvent } from "@/lib/ga";
import { logOrder } from "@/lib/orders-log";
import upiMark from "@/assets/pay/upi.webp";
import gpayMark from "@/assets/pay/gpay.webp";
import phonepeMark from "@/assets/pay/phonepe.webp";
import paytmMark from "@/assets/pay/paytm.webp";

type Step = "cart" | "details" | "verify" | "pay" | "done";

type Details = {
  name: string;
  phone: string;
  type: "pickup" | "delivery";
  when: string;
  address: string;
  landmark: string;
  payment: "upi" | "cash";
  notes: string;
};

type Errors = Partial<Record<keyof Details, string>> & { pin?: string };

/** Where the guest is standing, as their phone reported it. */
type Pin = { lat: number; lng: number; accuracy: number };

/** A pin the rider can tap and follow. */
const mapLink = (pin: Pin) => `https://maps.google.com/?q=${pin.lat},${pin.lng}`;

/**
 * Kilometres between the cafe and a pin, as the crow flies.
 *
 * Not the distance the rider will ride, but near enough to tell somebody
 * twenty-five kilometres away that this is not going to arrive — which is
 * better learnt now than after they have paid.
 */
function kmFromCafe(pin: Pin): number {
  const R = 6371;
  const rad = (n: number) => (n * Math.PI) / 180;
  const dLat = rad(pin.lat - CAFE.geo.lat);
  const dLng = rad(pin.lng - CAFE.geo.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(CAFE.geo.lat)) * Math.cos(rad(pin.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)) * 10) / 10;
}

const DETAILS_KEY = "tgc-details-v1";
/** the number this phone has already proved, and when — asked again after 30 days */
const VERIFIED_KEY = "tgc-verified-v1";
const VERIFIED_FOR_MS = 30 * 24 * 60 * 60 * 1000;
/** the day Firebase last refused to send codes; orders skip the code step until tomorrow */
const OTP_OFF_KEY = "tgc-otp-off-v1";

const today = () => new Date().toISOString().slice(0, 10);

const otpOffToday = () => {
  try {
    return window.localStorage.getItem(OTP_OFF_KEY) === today();
  } catch {
    return false;
  }
};

const EMPTY: Details = {
  name: "",
  phone: "",
  type: "pickup",
  when: ORDERING.times[0],
  address: "",
  landmark: "",
  payment: "upi",
  notes: "",
};

const PAYMENTS = [
  {
    id: "upi",
    label: "UPI",
    hint: UPI_READY
      ? "Pay now — GPay, PhonePe, Paytm or any UPI app"
      : "GPay, PhonePe or Paytm — pay on pickup or delivery",
  },
  { id: "cash", label: "Cash", hint: "Pay when you collect, or on delivery" },
] as const;

const WHATSAPP_GREEN = "#1faa53";

const money = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/**
 * The little things offered beside the order, the way the counter would ask
 * while it packs: anything already in the basket drops off the row, so it
 * never suggests what is in the bag.
 */
function AddOns({ lines }: { lines: CartLine[] }) {
  const left = addOns.filter((a) => !lines.some((l) => l.key === itemKey("add-on", a.name)));
  if (left.length === 0) return null;

  return (
    <div>
      <p className="text-[0.6rem] font-extrabold uppercase tracking-[0.2em] text-ink/55">
        Anything with that?
      </p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {left.map((a) => (
          <li key={a.name}>
            <div className="flex items-center gap-2.5 rounded-xl border border-ink/12 bg-paper-warm px-3 py-2">
              <span className="text-sm font-semibold text-ink">{a.name}</span>
              <span className="font-display text-sm font-extrabold tabular-nums text-orange-ink">
                {money(a.price)}
              </span>
              <AddButton item={{ key: itemKey("add-on", a.name), name: a.name, price: a.price }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The marks under the code: UPI, and the three apps most of Arani pays with.
 *
 * They are the network's and the companies' own, shown the way a shop shows
 * the stickers in its window — to say which app will open this code, not to
 * claim anything about who runs the cafe.
 */
// A round mark and a wordmark set to the same height do not look the same
// size, so each is given the height that makes the row read evenly.
const UPI_APPS = [
  { name: "Google Pay", src: gpayMark, w: 160, h: 160, cls: "h-6" },
  { name: "PhonePe", src: phonepeMark, w: 140, h: 140, cls: "h-6" },
  { name: "Paytm", src: paytmMark, w: 265, h: 140, cls: "h-[0.95rem]" },
];

function UpiApps() {
  return (
    <div className="mt-5">
      <img
        src={upiMark}
        alt="UPI — Unified Payments Interface"
        width={342}
        height={140}
        loading="lazy"
        decoding="async"
        className="mx-auto h-7 w-auto"
      />
      <ul className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
        {UPI_APPS.map((a) => (
          <li key={a.name}>
            <img
              src={a.src}
              alt={a.name}
              width={a.w}
              height={a.h}
              loading="lazy"
              decoding="async"
              className={`${a.cls} w-auto`}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Pickup or delivery, asked in the cart rather than three screens later.
 *
 * It belongs with the food: knowing which it is decides whether the delivery
 * is free, and a guest who is told that while they are still choosing can do
 * something about it.
 */
function OrderTypeChoice({
  delivery,
  onPick,
}: {
  delivery: boolean;
  onPick: (t: Details["type"]) => void;
}) {
  return (
    <fieldset>
      <legend className={`mb-1.5 ${LABEL}`}>Pickup or delivery</legend>
      <div className="grid grid-cols-2 gap-2">
        <Choice
          name="order-type"
          value="pickup"
          checked={!delivery}
          onChange={() => onPick("pickup")}
          title="Pickup"
          hint={CAFE.shortAddress}
        />
        <Choice
          name="order-type"
          value="delivery"
          checked={delivery}
          onChange={() => onPick("delivery")}
          title="Delivery"
          // What it costs, said before the choice rather than after it. The
          // free-ride wording only appears while there is a free ride to have.
          hint={
            CAFE.freeDeliveryKm > 0 || CAFE.freeDeliveryOver > 0
              ? `Free inside ${CAFE.freeDeliveryKm} km, or over ${money(CAFE.freeDeliveryOver)}`
              : `${money(ORDERING.deliveryFee)} across ${CAFE.deliveryTown}`
          }
        />
      </div>
    </fieldset>
  );
}

/**
 * Where the guest is.
 *
 * On a delivery it is what gets the rider to the gate rather than to the
 * street. Asked in the cart, beside the order type, because the answer also
 * decides whether the delivery is free — and that is worth knowing before
 * the basket is closed rather than after.
 */
function LocationAsk({
  pin,
  busy,
  refused,
  delivery,
  error,
  onAsk,
}: {
  pin: Pin | null;
  busy: boolean;
  refused: boolean;
  delivery: boolean;
  error?: string | undefined;
  onAsk: () => void;
}) {
  return (
    <div>
      <p className="text-[0.6rem] font-extrabold uppercase tracking-[0.2em] text-ink/55">
        Your location <span className="text-orange-ink">{pin ? "· shared" : "· required"}</span>
      </p>

      {pin ? (
        <div className="mt-2 rounded-xl border border-leaf/40 bg-leaf/10 px-4 py-3">
          <p className="text-sm font-semibold text-ink">
            Pin shared · about {kmFromCafe(pin)} km from the cafe
          </p>
          {kmFromCafe(pin) > CAFE.deliveryRadiusKm && (
            <p className="mt-1.5 text-xs font-bold leading-relaxed text-orange-ink">
              That is further than the {CAFE.deliveryRadiusKm} km the cafe usually delivers. Send
              the order and the counter will tell you on WhatsApp whether they can reach you.
            </p>
          )}
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
            <a
              href={mapLink(pin)}
              target="_blank"
              rel="noreferrer noopener"
              className="font-semibold text-orange-ink underline-offset-4 hover:underline"
            >
              See the pin
            </a>
            <button
              type="button"
              onClick={onAsk}
              className="font-semibold text-ink/55 underline-offset-4 hover:underline"
            >
              Share again
            </button>
          </div>
        </div>
      ) : (
        <>
          <button
            id="order-pin"
            type="button"
            onClick={onAsk}
            disabled={busy}
            className="mt-2 w-full rounded-xl border-2 border-orange bg-orange/10 px-4 py-3 text-sm font-bold text-orange-ink transition-colors hover:bg-orange/20 disabled:opacity-60"
          >
            {busy ? "Finding you…" : "Share my location"}
          </button>
          <p className="mt-1.5 text-xs leading-relaxed text-ink/55">
            {refused
              ? delivery
                ? "Your phone did not share it. Give a landmark with the address on the next screen and the counter will call if the rider cannot find you."
                : "Your phone did not share it. The order can still go through."
              : "Your phone will ask you to allow it. The cafe sees a map pin, nothing else, and only for this order."}
          </p>
          {error && <p className="mt-1.5 text-xs font-bold text-red-600">{error}</p>}
        </>
      )}
    </div>
  );
}

/**
 * Whether the ride costs anything, and what is still missing if it does.
 *
 * It earns its place in the cart rather than in the small print: somebody a
 * few rupees short of a free ride will usually add something, and nobody
 * reads the small print. The bar fills as the basket does; crossing the line
 * turns the strip green and the charge becomes the saving.
 */
function FreeDeliveryStrip({ bill }: { bill: Bill }) {
  const pct = Math.min(100, Math.round((bill.subtotal / Math.max(1, CAFE.freeDeliveryOver)) * 100));

  return (
    <div
      className={`mb-3 overflow-hidden rounded-xl border px-4 py-3 transition-colors duration-500 ${
        bill.freeDelivery ? "border-leaf/50 bg-leaf/10" : "border-ink/12 bg-ink/[0.03]"
      }`}
    >
      <p className="flex items-center gap-2 text-[0.62rem] font-extrabold uppercase tracking-[0.16em]">
        {bill.freeDelivery ? (
          <>
            <motion.span
              aria-hidden
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 18 }}
              className="grid size-4 place-items-center rounded-full bg-leaf text-[0.6rem] text-paper"
            >
              ✓
            </motion.span>
            <span className="text-leaf">
              Free delivery{bill.freeByDistance ? ` · under ${CAFE.freeDeliveryKm} km` : ""}
            </span>
          </>
        ) : (
          <span className="text-ink/60">
            Delivery <span className="text-orange-ink">{money(ORDERING.deliveryFee)}</span> — add{" "}
            <span className="text-orange-ink">{money(bill.toFreeDelivery)}</span> to make it free
          </span>
        )}
      </p>

      {!bill.freeDelivery && (
        <>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10">
            <motion.div
              className="h-full rounded-full bg-orange"
              initial={false}
              animate={{ width: `${pct}%` }}
              transition={{ type: "spring", stiffness: 140, damping: 24 }}
            />
          </div>
          <p className="mt-1.5 text-[0.62rem] leading-relaxed text-ink/60">
            Free on anything over {money(CAFE.freeDeliveryOver)}, and free anywhere inside{" "}
            {CAFE.freeDeliveryKm} km whatever it costs.
          </p>
        </>
      )}
    </div>
  );
}

/**
 * The anniversary, in the cart.
 *
 * The band at the top of the page and the card on arrival have both made the
 * promise; this is where it is kept, beside the money, where somebody deciding
 * whether to add one more thing can see it.
 *
 * The free plates are never cart lines. They cost nothing, so they must not be
 * packed for, counted or totalled — they are named here and again in the
 * message to the kitchen, and the bill does not move.
 */
function OfferStrip({ lines }: { lines: CartLine[] }) {
  const earned = lines.filter((l) => bogoFor(l.name, l.variant));
  const missing = OFFER.bogo.filter(
    (b) => !lines.some((l) => bogoFor(l.name, l.variant)?.name === b.name),
  );
  const ends = offerEndLabel();

  return (
    <div className="mb-3 overflow-hidden rounded-xl border border-offer/35 bg-offer/[0.06] px-4 py-3">
      <p className="flex items-center gap-2 text-[0.62rem] font-extrabold uppercase tracking-[0.16em]">
        <motion.span
          aria-hidden
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 18 }}
          className="grid size-4 place-items-center rounded-full bg-offer text-[0.6rem] text-offer-fg"
        >
          %
        </motion.span>
        <span className="text-offer">{OFFER.discountPercent}% off — already taken off below</span>
      </p>

      {earned.length > 0 && (
        <ul className="mt-2 space-y-1">
          {earned.map((l) => (
            <li
              key={l.key}
              className="flex items-center gap-2 text-[0.68rem] font-semibold text-leaf"
            >
              <span aria-hidden>🎁</span>
              <span>
                {l.qty} × {l.name}
                {l.variant ? ` (${l.variant})` : ""} — {l.qty} more free
              </span>
            </li>
          ))}
        </ul>
      )}

      {missing.length > 0 && (
        <p className="mt-1.5 text-[0.62rem] leading-relaxed text-ink/50">
          Buy 1 get 1 free{ends ? ` until ${ends}` : ""} on{" "}
          {missing.map((b) => b.poster).join(", ")}.
        </p>
      )}
    </div>
  );
}

/** 10 digits, with a +91 or leading 0 taken off */
const phoneDigits = (phone: string) => phone.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");

function validate(d: Details, pin: Pin | null, locationRefused: boolean): Errors {
  const e: Errors = {};
  if (d.name.trim().length < 2) e.name = "Please enter your name";
  if (!/^[6-9]\d{9}$/.test(phoneDigits(d.phone))) e.phone = "Enter a 10-digit mobile number";
  // Every order asks for the pin before it can be paid for. On a delivery it
  // is what gets the rider to the gate; on a pickup it is how the cafe learns
  // which parts of town its counter serves.
  if (!pin && !locationRefused) e.pin = "Share your location to go on";
  if (d.type === "delivery") {
    if (d.address.trim().length < 8) e.address = "Please enter the full delivery address";
    // A delivery needs the pin as well as the address. An address typed in
    // Arani is often a landmark and a street name: enough for somebody who
    // already knows the town, no help at all to somebody who does not, and
    // the rider ends up on the phone. The exception is a handset that will
    // not give its location — refusing that person's order would be the
    // wrong answer, so they are asked for a landmark instead.
    if (!pin && !locationRefused) e.pin = "Share your location so the rider can find you";
    if (!pin && locationRefused && d.landmark.trim().length < 3)
      e.landmark = "Your phone did not share its location — please give a landmark";
  }
  return e;
}

/**
 * A UPI pay link: opens the guest's UPI app with the payee, amount and order
 * filled in.
 *
 * Only the five fields every app accepts. This used to also send `mc` (the
 * merchant category) and `tr` (a reference), on the theory that they made it
 * a payment to a shop rather than to a person. They did the opposite: an app
 * that sees `mc` expects a registered merchant id behind it, and refused the
 * payment when it did not find one — the guest got "payment failed" and the
 * cafe got nothing. The order number still travels, in the note the payer
 * and the cafe both see.
 */
const upiLink = (amount: number, orderNo: string) =>
  `upi://pay?${[
    ["pa", ORDERING.upiId.trim()],
    // letters, numbers and spaces only: the apostrophe in the cafe's name
    // is legal in a URL and still upsets some UPI apps, which read the payee
    // name as far as the first character they did not expect
    [
      "pn",
      ORDERING.upiName
        .replace(/[^A-Za-z0-9 ]/g, "")
        .replace(/\s+/g, " ")
        .trim(),
    ],
    ["am", amount.toFixed(2)],
    ["cu", "INR"],
    ["tn", `Order ${orderNo}`],
  ]
    .map(([k, v]) => `${k}=${encodeURIComponent(v ?? "")}`)
    .join("&")}`;

function orderMessage(
  lines: CartLine[],
  bill: Bill,
  d: Details,
  orderNo: string,
  payment: string,
  paid: boolean,
  verified: boolean,
  otpSkipped: boolean,
  /** a ₹1 check of the payment link, not somebody's dinner */
  test = false,
  /** where the guest is standing, if their phone said */
  pin: Pin | null = null,
) {
  const delivery = d.type === "delivery";
  return [
    ...(test ? ["*TEST ORDER — ₹1 payment check, not a real order. Do not cook this.*", ""] : []),
    `*NEW ORDER — ${CAFE.name}*`,
    `Order no: ${orderNo}`,
    "",
    "━━━━━━━━━━━━━━",
    "*1 · WHAT THEY ORDERED*",
    "━━━━━━━━━━━━━━",
    ...lines.map((l) => {
      const dish = `${l.qty} × ${l.name}${l.variant ? ` (${l.variant})` : ""}`;
      // the free gift carries no price, and saying ₹0 reads like a mistake
      return l.price === 0 ? `• ${dish} 🎁` : `• ${dish} — ${money(l.qty * l.price)}`;
    }),
    // The free plates are not cart lines and carry no price, so the kitchen is
    // told about them in their own words — this is the only place it learns to
    // make two of something.
    ...(bill.freebies.length
      ? [
          "",
          "*🎁 BUY 1 GET 1 — send these twice:*",
          ...bill.freebies.map(
            (f) => `• ${f.name}${f.variant ? ` (${f.variant})` : ""} — ${f.qty} extra free`,
          ),
        ]
      : []),
    "",
    `Items: ${money(bill.subtotal)}`,
    bill.discount > 0
      ? `Website discount ${OFFER.discountPercent}%: −${money(bill.discount)}`
      : null,
    bill.packing > 0 ? `Packing: ${money(bill.packing)}` : null,
    delivery
      ? bill.deliveryFee === 0
        ? `Delivery: FREE${bill.freeByDistance ? ` (inside ${CAFE.freeDeliveryKm} km)` : ` (over ₹${CAFE.freeDeliveryOver})`}`
        : `Delivery: ${money(bill.deliveryFee)}`
      : null,
    `*Total: ${money(bill.total)}*`,
    "",
    "━━━━━━━━━━━━━━",
    "*2 · WHO, WHERE, HOW PAID*",
    "━━━━━━━━━━━━━━",
    `*Order type:* ${delivery ? "Delivery" : "Pickup at the cafe"}`,
    `*Time:* ${d.when}`,
    `*Name:* ${d.name.trim()}`,
    `*Phone:* ${phoneDigits(d.phone)}${
      verified ? " (number verified)" : otpSkipped ? " (number not verified)" : ""
    }`,
    delivery ? `*Address:* ${d.address.trim()}` : null,
    delivery && d.landmark.trim() ? `*Landmark:* ${d.landmark.trim()}` : null,
    // the line the rider actually uses: one tap and the map opens
    pin ? `*Location:* ${mapLink(pin)}` : null,
    pin ? `_About ${kmFromCafe(pin)} km from the cafe_` : null,
    `*Payment:* ${payment}`,
    // The guest reads this in WhatsApp before sending, so it is written to
    // them: the screenshot is what the cafe checks the payment against.
    paid ? "*Payment screenshot* — please attach it in this chat." : null,
    // The cafe reads this in its own chat. A screenshot proves nothing on its
    // own, so the money has to be seen in Paytm before the order is accepted.
    paid
      ? "_Cafe: check this payment in Paytm before confirming — a screenshot can be edited._"
      : null,
    d.notes.trim() ? `*Notes:* ${d.notes.trim()}` : null,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");
}

const INPUT =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink/45 focus-visible:border-orange focus-visible:ring-2 focus-visible:ring-orange/30 aria-[invalid=true]:border-red-600";

const LABEL = "text-[0.6rem] font-extrabold uppercase tracking-[0.2em] text-ink/70";

function Field({
  id,
  label,
  error,
  hint,
  optional = false,
  children,
}: {
  id: string;
  label: string;
  error?: string | undefined;
  hint?: string;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={`mb-1.5 block ${LABEL}`}>
        {label}
        {optional && (
          <span className="ml-1.5 normal-case tracking-normal text-ink/60">optional</span>
        )}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-semibold text-red-700">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-ink/55">{hint}</p>
      )}
    </div>
  );
}

/** A radio set drawn as cards, with the native input kept for keyboard and screen readers. */
function Choice({
  name,
  value,
  checked,
  onChange,
  title,
  hint,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  hint: string;
}) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 transition-colors ${
        checked ? "border-orange bg-orange/10" : "border-ink/15 hover:border-ink/35"
      }`}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="mt-1 accent-orange"
      />
      <span>
        <span className="block text-sm font-bold text-ink">{title}</span>
        <span className="mt-0.5 block text-xs text-ink/60">{hint}</span>
      </span>
    </label>
  );
}

function WhatsAppGlyph({ className = "size-5" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.45 9.9-9.91A9.86 9.86 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23a8.2 8.2 0 0 1 8.23 8.24c0 4.54-3.69 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.56.12-.16.25-.64.8-.78.97-.14.16-.29.18-.54.06a6.7 6.7 0 0 1-1.99-1.23 7.5 7.5 0 0 1-1.38-1.72c-.14-.25 0-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.42h-.48a.92.92 0 0 0-.66.31c-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.16 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.46-.6 1.67-1.18.2-.58.2-1.07.14-1.18-.06-.1-.22-.16-.47-.29Z" />
    </svg>
  );
}

/**
 * The UPI QR code for the pay link. The library is only fetched when the pay
 * step opens, so it adds nothing to the pages themselves.
 */
function UpiQr({ value, amount }: { value: string; amount: number }) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    setSrc(null);
    import("qrcode")
      .then(({ toDataURL }) =>
        toDataURL(value, {
          margin: 1,
          width: 480,
          errorCorrectionLevel: "M",
          color: { dark: "#1a1410", light: "#ffffff" },
        }),
      )
      .then((url) => {
        if (live) setSrc(url);
      })
      .catch(() => {
        // no QR: the UPI ID and the app button below still work
      });
    return () => {
      live = false;
    };
  }, [value]);

  return (
    <div className="mx-auto w-52 rounded-2xl bg-white p-3 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.5)] ring-1 ring-ink/10">
      {src ? (
        <img
          src={src}
          alt={`UPI QR code to pay ${money(amount)}`}
          width={480}
          height={480}
          className="size-full"
        />
      ) : (
        <div aria-hidden className="aspect-square w-full animate-pulse rounded-lg bg-ink/5" />
      )}
    </div>
  );
}

/**
 * The cart, the checkout, UPI payment and the hand-off to WhatsApp, in one drawer.
 *
 * A floating button shows the cart once something is in it. The drawer walks
 * through the order (change counts, remove lines), the guest's details (name,
 * phone, pickup or delivery, time, payment, notes), and — for UPI, once the
 * cafe's UPI ID is set — a pay step: a button that opens the guest's UPI app
 * with the amount filled in, a QR code to scan from another phone, and the UPI
 * ID to copy. Then WhatsApp opens with the whole order written out, addressed
 * to the cafe; the guest presses Send and the cafe confirms in that chat.
 *
 * The site can't see a UPI payment land, so a paid order says so in the
 * message, with the transaction number if the guest adds it, for the cafe to
 * check in its UPI app before confirming.
 */
export function CartDrawer() {
  const { lines, count, subtotal, packing, total, clear, open, setOpen, bumps } = useCart();
  /**
   * Whether the kitchen is on. An order that lands after the shutters are down
   * is nobody's friend: the guest waits for food nobody is cooking, and the
   * cafe finds it in the morning. The cart still fills up — it survives the
   * night — but it cannot be sent until the counter opens.
   *
   * Unknown counts as open, so a page is never briefly wrong at noon while the
   * browser is still working out the time.
   */
  const openNow = useOpenNow(CAFE.openMinutes, CAFE.closeMinutes);
  const shut = openNow === false;
  // read once on the client, so the button shows what this phone already chose
  const [sound, setSound] = useState(false);
  useEffect(() => setSound(soundOn()), []);
  const [step, setStep] = useState<Step>("cart");
  const [details, setDetails] = useState<Details>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});

  /**
   * Which free gift was chosen, while the order is big enough to have earned
   * one. Taking a dish back out takes the gift with it, so nothing can be sent
   * to the kitchen promising something the order no longer qualifies for.
   */
  /** whether they have tapped through to WhatsApp from the sent screen */
  const [waOpened, setWaOpened] = useState(false);

  const [gift, setGift] = useState<string | null>(null);
  const giftOffered = offerLive() && giftProgress(subtotal).unlocked;
  useEffect(() => {
    if (!giftOffered) {
      if (gift !== null) setGift(null);
      return;
    }
    // with a single gift there is nothing to choose, so it is simply added
    if (soleGift && gift !== soleGift.name) setGift(soleGift.name);
  }, [giftOffered, gift]);

  /**
   * The guest's own pin, for delivery. Never remembered between orders: the
   * address somebody typed last week is probably still right, and where they
   * were standing last week probably is not.
   */
  const [pin, setPin] = useState<Pin | null>(null);
  const [pinBusy, setPinBusy] = useState(false);
  /** the handset said no, or has no fix — the order falls back to a landmark */
  const [pinRefused, setPinRefused] = useState(false);

  const askForLocation = () => {
    if (!("geolocation" in navigator)) {
      setPinRefused(true);
      return;
    }
    setPinBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPin({
          lat: Math.round(pos.coords.latitude * 1e6) / 1e6,
          lng: Math.round(pos.coords.longitude * 1e6) / 1e6,
          accuracy: Math.round(pos.coords.accuracy),
        });
        setPinRefused(false);
        setPinBusy(false);
        // the complaint about a missing pin goes the moment one arrives
        setErrors(({ pin: _gone, ...rest }) => rest);
      },
      () => {
        setPinRefused(true);
        setPinBusy(false);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  };
  const [orderNo, setOrderNo] = useState("");
  const [utr, setUtr] = useState("");
  const [utrError, setUtrError] = useState("");
  const [copied, setCopied] = useState(false);
  /** the payment screenshot: kept on the phone, handed on only by the guest */
  const [shot, setShot] = useState<File | null>(null);
  const [shotUrl, setShotUrl] = useState<string | null>(null);
  const [shareFailed, setShareFailed] = useState(false);
  // the one-time code: what is typed, whether a code is on its way or being
  // checked, the wait before another can be sent, and the number already proved
  const [otpCode, setOtpCode] = useState("");
  const [otpError, setOtpError] = useState("");
  const [otpSending, setOtpSending] = useState(false);
  const [otpChecking, setOtpChecking] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const verifiedPhone = useRef<string | null>(null);
  /** this order went through without a code, because codes couldn't be sent */
  const otpSkipped = useRef(false);
  /** the guest has been handed to their UPI app and has come back to the page */
  const [backFromApp, setBackFromApp] = useState(false);
  const wentToApp = useRef(false);

  /**
   * A ₹1 payment, for checking that the UPI link itself works without paying
   * a real bill to find out. Switched on by opening the site with ?testpay=1.
   *
   * It is deliberately loud. Everywhere the amount appears — the screen, the
   * app, the note the cafe reads, the WhatsApp message — says TEST, so that
   * somebody who finds the flag cannot use it to collect ₹500 of food for a
   * rupee: whoever is at the counter sees "TEST" before they see the order.
   */
  const [payTest, setPayTest] = useState(false);
  useEffect(() => {
    setPayTest(new URLSearchParams(window.location.search).get("testpay") === "1");
  }, []);
  // Every rupee the guest is shown, every rupee the UPI app is asked for, and
  // every rupee the kitchen is told about comes from here. It has to be worked
  // out before any of them, or one of them quietly uses a different number —
  // which is exactly how the delivery charge went missing from the UPI amount.
  const bill = billFor({
    lines,
    delivery: details.type === "delivery",
    km: pin ? kmFromCafe(pin) : null,
  });
  /** what the UPI app is actually asked for */
  const upiAmount = payTest ? 1 : bill.total;
  /** seconds left before the order goes on to WhatsApp by itself */
  const [countdown, setCountdown] = useState<number | null>(null);
  const [sent, setSent] = useState<{
    url: string;
    orderNo: string;
    total: number;
    paid: boolean;
    shared: boolean;
  } | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(VERIFIED_KEY) ?? "null") as {
        phone?: unknown;
        at?: unknown;
      } | null;
      if (
        saved &&
        typeof saved.phone === "string" &&
        typeof saved.at === "number" &&
        Date.now() - saved.at < VERIFIED_FOR_MS
      )
        verifiedPhone.current = saved.phone;
    } catch {
      // nothing saved: the number is checked on this order
    }
  }, []);

  useEffect(() => {
    if (resendIn <= 0) return;
    const id = window.setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [resendIn]);

  // bring back the name, number and address from the guest's last order
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DETAILS_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Partial<Details>;
      setDetails((d) => ({
        ...d,
        name: typeof saved.name === "string" ? saved.name : "",
        phone: typeof saved.phone === "string" ? saved.phone : "",
        address: typeof saved.address === "string" ? saved.address : "",
        landmark: typeof saved.landmark === "string" ? saved.landmark : "",
      }));
    } catch {
      // nothing saved, or storage blocked
    }
  }, []);

  // The UPI app opens over the page. When the page comes back the payment is
  // either done or abandoned, so the send-order button stops being a quiet
  // afterthought and asks the question outright.
  useEffect(() => {
    if (step !== "pay") return;
    const onVisible = () => {
      if (document.visibilityState !== "visible" || !wentToApp.current) return;
      setBackFromApp(true);
      // every trip to the app starts the countdown again, including a second
      // attempt after the guest stopped the first one
      setCountdown(4);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [step]);

  // Back from the app, the order carries on to WhatsApp on its own. The site
  // cannot see whether the payment went through, so this is a countdown the
  // guest can stop — never a claim that it worked.
  const sendNow = useRef<(auto: boolean) => void>(() => {});
  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      setCountdown(null);
      sendNow.current(true);
      return;
    }
    const id = window.setTimeout(() => setCountdown((c) => (c === null ? null : c - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [countdown]);

  const set = <K extends keyof Details>(key: K, value: Details[K]) => {
    setDetails((d) => ({ ...d, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  /** Can this phone hand WhatsApp the picture and the order together? */
  const canShareShot = (file: File | null): file is File =>
    file !== null &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({ files: [file] });

  const pickShot = (file: File | null) => {
    if (!file || !file.type.startsWith("image/")) return;
    setCountdown(null);
    setShareFailed(false);
    setShot(file);
    setShotUrl((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(file);
    });
  };

  const clearShot = () => {
    setShot(null);
    setShotUrl((old) => {
      if (old) URL.revokeObjectURL(old);
      return null;
    });
  };

  // the preview URL is the browser holding on to the file; let it go on the way out
  useEffect(
    () => () => {
      if (shotUrl) URL.revokeObjectURL(shotUrl);
    },
    [shotUrl],
  );

  const openCart = () => {
    if (step === "done") setStep("cart");
    setOpen(true);
  };

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next && step === "done") setStep("cart");
  };

  /**
   * Hand the order to WhatsApp. With a screenshot on a phone that can do it,
   * both go together through the share sheet — a wa.me link can only carry
   * text. Otherwise the message opens on its own and the guest attaches the
   * picture themselves.
   */
  const sendToWhatsApp = async (no: string, payment: string, paid: boolean, auto = false) => {
    const verified = OTP_READY && verifiedPhone.current === phoneDigits(details.phone);
    // The gift rides along as a line of its own at no price, so the kitchen
    // reads it with the rest of the order and the office counts how many went
    // out. It is added here rather than in the cart because it must never be
    // packed for, totalled, or left behind if the order shrinks.
    const sentLines: CartLine[] =
      giftOffered && gift
        ? [...lines, { key: itemKey("gift", gift), name: `${gift} — FREE GIFT`, price: 0, qty: 1 }]
        : lines;
    const text = orderMessage(
      sentLines,
      bill,
      details,
      no,
      payment,
      paid,
      verified,
      OTP_READY && !verified && otpSkipped.current,
      payTest,
      pin,
    );
    const url = `https://wa.me/${CAFE.whatsapp}?text=${encodeURIComponent(text)}`;

    const finish = (shared: boolean) => {
      pingSent();
      // a fresh order: the review ask starts quiet again
      setWaOpened(false);
      // a copy for the cafe's own records, started and forgotten: the order is
      // already on its way to WhatsApp and must not wait for a database
      logOrder({
        orderNo: no,
        name: details.name,
        phone: phoneDigits(details.phone),
        type: details.type,
        when: details.when,
        ...(details.type === "delivery"
          ? {
              address: pin
                ? `${details.address}
${mapLink(pin)}`
                : details.address,
            }
          : {}),
        ...(details.landmark.trim() ? { landmark: details.landmark } : {}),
        ...(details.notes.trim() ? { notes: details.notes } : {}),
        payment,
        paid,
        total: bill.total,
        lines: sentLines,
      });
      // An order handed to WhatsApp, not yet confirmed at the counter: the
      // cafe still has to accept it, so treat this number as orders placed
      // rather than money in the till.
      track("Purchase", {
        value: bill.total,
        currency: "INR",
        num_items: count,
        content_type: "product",
        order_id: no,
        payment_method: payment,
      });
      gaEvent("purchase", {
        transaction_id: no,
        currency: "INR",
        value: bill.total,
        payment_type: payment,
        items: lines.map((l) => ({
          item_name: l.variant ? `${l.name} (${l.variant})` : l.name,
          price: l.price,
          quantity: l.qty,
        })),
      });
      setSent({ url, orderNo: no, total: bill.total, paid, shared });
      clear();
      setUtr("");
      clearShot();
      setStep("done");
    };

    // The share sheet only opens off the guest own tap, so the countdown
    // firing by itself takes the plain-message route.
    if (!auto && canShareShot(shot)) {
      try {
        await navigator.share({ files: [shot], text });
        finish(true);
        return;
      } catch (err) {
        // backed out of the share sheet: stay where they are
        if (err instanceof DOMException && err.name === "AbortError") return;
        setShareFailed(true);
      }
    }

    finish(false);

    if (auto) {
      // No tap behind this one, so a new tab would be blocked: this page goes
      // to WhatsApp itself, a tick later so the emptied cart is saved first.
      window.setTimeout(() => {
        window.location.href = url;
      }, 80);
      return;
    }

    // a new tab where the browser allows it; the same tab if pop-ups are blocked
    const win = window.open(url, "_blank");
    if (win) win.opener = null;
    else window.location.href = url;
  };

  /** Past the details (and the number, where codes are on): the pay step, or straight to WhatsApp. */
  const proceed = () => {
    // the clock can roll past closing with the drawer still open: send them
    // back to the cart, where the notice explains why nothing went through
    if (shut) {
      setStep("cart");
      return;
    }
    const no = `TGC-${Date.now().toString(36).slice(-5).toUpperCase()}`;
    setOrderNo(no);

    if (details.payment === "upi" && UPI_READY) {
      setCopied(false);
      setUtrError("");
      setBackFromApp(false);
      setCountdown(null);
      wentToApp.current = false;
      setStep("pay");
      return;
    }

    void sendToWhatsApp(
      no,
      details.payment === "upi" ? "UPI — on pickup/delivery" : "Cash — on pickup/delivery",
      false,
    );
  };

  const requestOtp = async () => {
    setOtpSending(true);
    setOtpError("");
    try {
      await sendOtp(phoneDigits(details.phone), "otp-recaptcha");
      setResendIn(30);
    } catch (err) {
      if (isOtpUnavailable(err)) {
        // Codes can't go out today (no billing, or the free SMS are used up):
        // the order carries on, marked unverified, and this phone stops
        // asking Firebase for the rest of the day.
        try {
          window.localStorage.setItem(OTP_OFF_KEY, today());
        } catch {
          // storage blocked: the next order simply tries once more
        }
        otpSkipped.current = true;
        proceed();
        return;
      }
      setOtpError(otpErrorMessage(err));
    } finally {
      setOtpSending(false);
    }
  };

  const checkOtp = async (typed = otpCode) => {
    const code = typed.replace(/\D/g, "");
    if (code.length !== 6) {
      setOtpError("Enter the 6-digit code from the SMS.");
      return;
    }
    setOtpChecking(true);
    setOtpError("");
    try {
      await confirmOtp(code);
      const phone = phoneDigits(details.phone);
      verifiedPhone.current = phone;
      try {
        window.localStorage.setItem(VERIFIED_KEY, JSON.stringify({ phone, at: Date.now() }));
      } catch {
        // storage blocked: the number is simply checked again next time
      }
      proceed();
    } catch (err) {
      setOtpError(otpErrorMessage(err));
    } finally {
      setOtpChecking(false);
    }
  };

  const submitDetails = (e: FormEvent) => {
    e.preventDefault();
    const found = validate(details, pin, pinRefused);
    setErrors(found);

    // The location is asked for in the cart, so a missing pin has nothing to
    // complain to on this screen: the button looked broken because the only
    // thing wrong with the order was a screen back. Go to it.
    if (found.pin) {
      setStep("cart");
      window.setTimeout(() => {
        const el = document.getElementById("order-pin");
        el?.scrollIntoView({ block: "center", behavior: "smooth" });
        el?.focus();
      }, 60);
      return;
    }

    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`order-${first}`)?.focus();
      return;
    }

    try {
      const { name, phone, address, landmark } = details;
      window.localStorage.setItem(DETAILS_KEY, JSON.stringify({ name, phone, address, landmark }));
    } catch {
      // storage blocked: the order still goes through
    }

    // A number this phone hasn't proved yet gets a code first — unless codes
    // already couldn't be sent today, in which case the order goes straight on.
    otpSkipped.current = OTP_READY && otpOffToday();
    if (OTP_READY && !otpSkipped.current && verifiedPhone.current !== phoneDigits(details.phone)) {
      setOtpCode("");
      setOtpError("");
      setStep("verify");
      void requestOtp();
      return;
    }

    proceed();
  };

  const confirmPaid = (auto = false) => {
    const ref = utr.replace(/\s/g, "");
    if (ref && !/^\d{12}$/.test(ref)) {
      setCountdown(null);
      setUtrError("A UPI transaction ID has 12 digits");
      document.getElementById("order-utr")?.focus();
      return;
    }
    void sendToWhatsApp(
      orderNo,
      `UPI — paid ${money(bill.total)} to ${ORDERING.upiId.trim()}${
        ref ? `, UTR ${ref}` : ""
      } (please check before confirming)`,
      true,
      auto,
    );
  };

  // the countdown fires the current version of the send, not the one from the
  // render that started it
  useEffect(() => {
    sendNow.current = (auto: boolean) => confirmPaid(auto);
  });

  const payInCash = () => {
    setCountdown(null);
    set("payment", "cash");
    void sendToWhatsApp(orderNo, "Cash — on pickup/delivery", false);
  };

  const copyUpiId = () => {
    navigator.clipboard
      ?.writeText(ORDERING.upiId.trim())
      .then(() => setCopied(true))
      .catch(() => {
        // clipboard blocked: the ID is on screen to type in
      });
  };

  const delivery = details.type === "delivery";
  const payNow = details.payment === "upi" && UPI_READY;
  const steps = payNow ? 3 : 2;
  const stepNo = { cart: 1, details: 2, verify: 2, pay: 3, done: steps }[step];

  const titles: Record<Step, string> = {
    cart: "Your order",
    details: "Your details",
    verify: "Verify number",
    pay: "Pay with UPI",
    done: "Order sent",
  };

  const totalRow = (
    <>
      {/* In the cart it is a nudge and the order type is not settled yet; once
          somebody has said they are collecting it themselves, a line about
          free delivery is just noise in their way. */}
      {offerLive() && <OfferStrip lines={lines} />}
      {/* Only worth a strip while there is a free ride to count up to. With
          no free delivery at all it would be a bar that never fills; the line
          in the totals below says the charge plainly instead. */}
      {delivery && (CAFE.freeDeliveryKm > 0 || CAFE.freeDeliveryOver > 0) && (
        <FreeDeliveryStrip bill={bill} />
      )}

      <div className="mb-2 space-y-1 text-xs text-ink/60">
        <p className="flex items-baseline justify-between">
          <span>
            {count} {count === 1 ? "item" : "items"}
          </span>
          <span className="tabular-nums">{money(bill.subtotal)}</span>
        </p>
        {bill.discount > 0 && (
          <p className="flex items-baseline justify-between font-semibold text-leaf">
            <span>Website discount · {OFFER.discountPercent}%</span>
            <span className="tabular-nums">−{money(bill.discount)}</span>
          </p>
        )}
        {bill.packing > 0 && (
          <p className="flex items-baseline justify-between">
            <span>
              Packing · {count} × {money(ORDERING.packing)}
            </span>
            <span className="tabular-nums">{money(bill.packing)}</span>
          </p>
        )}
        {delivery && (
          <p className="flex items-baseline justify-between">
            <span>Delivery</span>
            <span
              className={`tabular-nums ${bill.deliveryFee === 0 ? "font-semibold text-leaf" : ""}`}
            >
              {bill.deliveryFee === 0 ? "Free" : money(bill.deliveryFee)}
            </span>
          </p>
        )}
      </div>

      <div className="flex items-baseline justify-between">
        <span className="text-[0.6rem] font-extrabold uppercase tracking-[0.24em] text-ink/65">
          To pay
        </span>
        <span className="font-display text-2xl font-black tabular-nums">{money(bill.total)}</span>
      </div>
    </>
  );

  const quietButton =
    "mt-3 w-full text-[0.58rem] font-extrabold uppercase tracking-[0.22em] text-ink/55 hover:text-ink";

  return (
    <>
      <AnimatePresence>
        {count > 0 && !open && (
          <motion.button
            key="cart-button"
            type="button"
            onClick={openCart}
            initial={{ opacity: 0, scale: 0.6, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.6, y: 20 }}
            transition={{ type: "spring", stiffness: 320, damping: 22 }}
            data-cursor="cta"
            aria-label={`Open cart: ${count} ${count === 1 ? "item" : "items"}, ${money(total)}`}
            className="fixed bottom-24 right-5 z-40 flex items-center gap-3 rounded-full bg-orange py-3 pl-4 pr-5 text-ink shadow-[0_18px_40px_-12px_rgba(0,0,0,0.55)] transition-transform duration-300 hover:-translate-y-0.5 md:bottom-8 md:right-8"
          >
            <motion.span
              key={bumps}
              animate={{ scale: [1, 1.35, 1] }}
              transition={{ duration: 0.4 }}
              className="relative"
            >
              <BagIcon className="size-5" />
              <span className="absolute -right-2.5 -top-2.5 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[0.6rem] font-black text-paper">
                {count}
              </span>
            </motion.span>
            <span className="font-display text-sm font-black tabular-nums">{money(total)}</span>
            <span className="text-[0.58rem] font-extrabold uppercase tracking-[0.2em]">
              View cart
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <Dialog.Root open={open} onOpenChange={onOpenChange}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
          <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-paper text-ink shadow-2xl outline-none data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=closed]:duration-300 data-[state=open]:animate-in data-[state=open]:slide-in-from-right data-[state=open]:duration-500">
            {/* ---------------------------------------------------- header */}
            <div className="flex items-center justify-between gap-4 bg-ink px-6 py-5 text-paper">
              <div>
                <p className="text-[0.55rem] font-extrabold uppercase tracking-[0.28em] text-orange">
                  {step === "done" ? "Thank you" : `Step ${stepNo} of ${steps}`}
                </p>
                <Dialog.Title className="mt-1 font-display text-xl font-black uppercase tracking-[-0.01em]">
                  {titles[step]}
                </Dialog.Title>
                <Dialog.Description className="sr-only">
                  Review your order, add your details, pay by UPI or cash, and send the order to the
                  cafe on WhatsApp.
                </Dialog.Description>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {/* the little sounds, and the way to stop them */}
                <button
                  type="button"
                  onClick={() => {
                    const next = !sound;
                    setSound(next);
                    setSoundOn(next);
                    // a tick, so the choice is audible the moment it is made
                    if (next) pingAdd();
                  }}
                  aria-pressed={sound}
                  aria-label={sound ? "Turn sounds off" : "Turn sounds on"}
                  title={sound ? "Sounds on" : "Sounds off"}
                  className="grid size-10 place-items-center rounded-full border border-paper/20 transition-colors hover:border-orange hover:text-orange"
                >
                  <svg aria-hidden viewBox="0 0 24 24" fill="none" className="size-4">
                    <path
                      d="M4 9.5h3.2L12 5.5v13l-4.8-4H4v-5Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    {sound ? (
                      <path
                        d="M16 9.2a4 4 0 0 1 0 5.6M18.6 6.6a7.6 7.6 0 0 1 0 10.8"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    ) : (
                      <path
                        d="M16.5 9.5 21 14M21 9.5 16.5 14"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    )}
                  </svg>
                </button>

                <Dialog.Close
                  aria-label="Close"
                  className="grid size-10 place-items-center rounded-full border border-paper/20 transition-colors hover:border-orange hover:text-orange"
                >
                  <svg aria-hidden viewBox="0 0 24 24" fill="none" className="size-4">
                    <path
                      d="M6 6l12 12M18 6 6 18"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                  </svg>
                </Dialog.Close>
              </div>
            </div>

            {/* ------------------------------------------------ 1. the cart */}
            {step === "cart" &&
              (lines.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                  <BagIcon className="size-12 text-ink/25" />
                  <p className="mt-4 font-display text-lg font-black uppercase">
                    Your cart is empty
                  </p>
                  <p className="mt-1 text-sm text-ink/60">Tap + next to any dish to add it.</p>
                  <Link
                    to="/menu"
                    onClick={() => setOpen(false)}
                    className="mt-6 rounded-full bg-orange px-7 py-3.5 text-[0.62rem] font-extrabold uppercase tracking-[0.22em] text-ink"
                  >
                    Browse the menu
                  </Link>
                </div>
              ) : (
                <>
                  <div className="flex-1 overflow-y-auto overscroll-contain">
                    <ul className="px-6 py-2">
                      {lines.map((l) => (
                        <li
                          key={l.key}
                          className="flex items-center gap-4 border-b border-ink/10 py-4"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="flex items-center gap-2 text-[0.95rem] font-semibold leading-snug">
                              {l.veg && (
                                <span
                                  title="Vegetarian"
                                  className="inline-flex size-3 shrink-0 items-center justify-center rounded-[2px] border border-leaf"
                                >
                                  <span className="size-1 rounded-full bg-leaf" />
                                </span>
                              )}
                              <span className="min-w-0">{l.name}</span>
                            </p>
                            <p className="mt-0.5 text-xs text-ink/55">
                              {l.variant ? `${l.variant} · ` : ""}
                              {money(l.price)} each
                            </p>
                          </div>
                          <AddButton item={l} />
                          <span className="w-16 shrink-0 text-right font-display text-sm font-black tabular-nums">
                            {money(l.qty * l.price)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="space-y-4 border-t border-ink/10 px-6 py-5">
                      <AddOns lines={lines} />

                      {/* Asked here rather than three screens on: which it is
                        decides whether the delivery is free, and somebody
                        still choosing can do something about that. */}
                      {ORDERING.delivery && (
                        <OrderTypeChoice delivery={delivery} onPick={(t) => set("type", t)} />
                      )}

                      <LocationAsk
                        pin={pin}
                        busy={pinBusy}
                        refused={pinRefused}
                        delivery={delivery}
                        onAsk={askForLocation}
                        {...(errors.pin ? { error: errors.pin } : {})}
                      />

                      {totalRow}
                    </div>
                  </div>

                  <div className="border-t border-ink/10 px-6 py-4">
                    {shut ? (
                      <div className="mt-4 rounded-3xl border border-ink/12 bg-paper-warm p-5 text-center">
                        <p className="font-display text-sm font-black uppercase tracking-[0.02em] text-ink">
                          Closed now · opens {CAFE.opensLabel}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-ink/65">
                          The kitchen is shut for the night, so orders are not going through. What
                          you have picked stays in the cart — send it when we open. We are on{" "}
                          {CAFE.hoursShort}, every day.
                        </p>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          track("InitiateCheckout", {
                            value: bill.total,
                            currency: "INR",
                            num_items: count,
                          });
                          gaEvent("begin_checkout", {
                            currency: "INR",
                            value: bill.total,
                            items: lines.map((l) => ({
                              item_name: l.variant ? `${l.name} (${l.variant})` : l.name,
                              price: l.price,
                              quantity: l.qty,
                            })),
                          });
                          setStep("details");
                        }}
                        className="mt-4 w-full rounded-full bg-orange px-6 py-4 text-[0.68rem] font-extrabold uppercase tracking-[0.24em] text-ink transition-transform duration-300 hover:-translate-y-0.5"
                      >
                        Checkout
                      </button>
                    )}
                    <button type="button" onClick={clear} className={quietButton}>
                      Clear cart
                    </button>
                  </div>
                </>
              ))}

            {/* --------------------------------------------- 2. the details */}
            {step === "details" && (
              <>
                <form
                  id="order-form"
                  noValidate
                  onSubmit={submitDetails}
                  className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-6 py-6"
                >
                  <Field id="order-name" label="Your name" error={errors.name}>
                    <input
                      id="order-name"
                      autoComplete="name"
                      value={details.name}
                      onChange={(e) => set("name", e.target.value)}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? "order-name-error" : undefined}
                      className={INPUT}
                    />
                  </Field>

                  <Field
                    id="order-phone"
                    label="Mobile number"
                    error={errors.phone}
                    {...(OTP_READY
                      ? { hint: "We'll text a code to this number to check it's yours." }
                      : {})}
                  >
                    <input
                      id="order-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="98765 43210"
                      value={details.phone}
                      onChange={(e) => set("phone", e.target.value)}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? "order-phone-error" : undefined}
                      className={INPUT}
                    />
                  </Field>

                  {ORDERING.delivery && (
                    <p className="flex flex-wrap items-center gap-x-2 rounded-xl bg-ink/[0.04] px-4 py-2.5 text-xs text-ink/65">
                      <span className="font-bold text-ink">
                        {delivery ? "Delivery" : "Pickup at the cafe"}
                      </span>
                      {delivery && pin && <span>· pin shared, {kmFromCafe(pin)} km away</span>}
                      <button
                        type="button"
                        onClick={() => setStep("cart")}
                        className="ml-auto font-bold text-orange-ink underline-offset-4 hover:underline"
                      >
                        Change
                      </button>
                    </p>
                  )}

                  {delivery && (
                    <>
                      <Field id="order-address" label="Delivery address" error={errors.address}>
                        <textarea
                          id="order-address"
                          rows={3}
                          autoComplete="street-address"
                          value={details.address}
                          onChange={(e) => set("address", e.target.value)}
                          aria-invalid={Boolean(errors.address)}
                          aria-describedby={errors.address ? "order-address-error" : undefined}
                          className={INPUT}
                        />
                      </Field>

                      {/* Optional while there is a pin; the only thing the
                          rider has to go on when there is not. */}
                      <Field
                        id="order-landmark"
                        label="Landmark"
                        optional={!pinRefused || Boolean(pin)}
                        {...(errors.landmark ? { error: errors.landmark } : {})}
                      >
                        <input
                          id="order-landmark"
                          value={details.landmark}
                          onChange={(e) => set("landmark", e.target.value)}
                          aria-invalid={Boolean(errors.landmark)}
                          className={INPUT}
                        />
                      </Field>
                    </>
                  )}

                  <Field id="order-when" label={delivery ? "Delivery time" : "Pickup time"}>
                    <select
                      id="order-when"
                      value={details.when}
                      onChange={(e) => set("when", e.target.value)}
                      className={INPUT}
                    >
                      {ORDERING.times.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </Field>

                  <fieldset>
                    <legend className={`mb-1.5 ${LABEL}`}>Payment method</legend>
                    <div className="space-y-2">
                      {PAYMENTS.map((p) => (
                        <Choice
                          key={p.id}
                          name="order-payment"
                          value={p.id}
                          checked={details.payment === p.id}
                          onChange={() => set("payment", p.id)}
                          title={p.label}
                          hint={p.hint}
                        />
                      ))}
                    </div>
                  </fieldset>

                  <Field id="order-notes" label="Anything else?" optional>
                    <textarea
                      id="order-notes"
                      rows={2}
                      placeholder="Less spicy, no onion…"
                      value={details.notes}
                      onChange={(e) => set("notes", e.target.value)}
                      className={INPUT}
                    />
                  </Field>
                </form>

                <div className="border-t border-ink/10 px-6 py-5">
                  {totalRow}
                  {payNow ? (
                    <button
                      type="submit"
                      form="order-form"
                      className="mt-4 w-full rounded-full bg-orange px-6 py-4 text-[0.68rem] font-extrabold uppercase tracking-[0.22em] text-ink transition-transform duration-300 hover:-translate-y-0.5"
                    >
                      Continue to payment
                    </button>
                  ) : (
                    <button
                      type="submit"
                      form="order-form"
                      className="mt-4 flex w-full items-center justify-center gap-3 rounded-full px-6 py-4 text-[0.68rem] font-extrabold uppercase tracking-[0.22em] text-white transition-transform duration-300 hover:-translate-y-0.5"
                      style={{ background: WHATSAPP_GREEN }}
                    >
                      <WhatsAppGlyph />
                      Confirm order on WhatsApp
                    </button>
                  )}
                  <button type="button" onClick={() => setStep("cart")} className={quietButton}>
                    ← Back to the order
                  </button>

                  {/* the cafe keeps a copy of the order now, so it says so */}
                  <p className="mt-4 text-center text-[0.68rem] leading-relaxed text-ink/60">
                    Your name, number and order are kept by the cafe to cook, pack and deliver it,
                    and to recognise you next time. Nothing is shared with anyone else.
                  </p>
                </div>
              </>
            )}

            {/* ------------------------------------------- 2b. verify number */}
            {step === "verify" && (
              <>
                <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-8 text-center">
                  <p className={LABEL}>Code sent by SMS to</p>
                  <p className="mt-2 font-display text-2xl font-black tabular-nums">
                    +91 {phoneDigits(details.phone).replace(/(\d{5})(\d{5})/, "$1 $2")}
                  </p>
                  <p className="mx-auto mt-2 max-w-xs text-sm text-ink/65">
                    {otpSending
                      ? "Sending your code…"
                      : "Enter the 6-digit code to place your order. It proves the number is yours."}
                  </p>

                  <label htmlFor="order-otp" className="sr-only">
                    6-digit code
                  </label>
                  <input
                    id="order-otp"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder="••••••"
                    value={otpCode}
                    disabled={otpChecking}
                    onChange={(e) => {
                      const next = e.target.value.replace(/\D/g, "").slice(0, 6);
                      setOtpCode(next);
                      if (otpError) setOtpError("");
                      // a full code is checked without another tap
                      if (next.length === 6) void checkOtp(next);
                    }}
                    aria-invalid={Boolean(otpError)}
                    aria-describedby={otpError ? "order-otp-error" : undefined}
                    className={`${INPUT} mx-auto mt-6 max-w-[16rem] text-center font-display text-2xl tracking-[0.5em]`}
                  />
                  {otpError && (
                    <p id="order-otp-error" className="mt-2 text-xs font-semibold text-red-700">
                      {otpError}
                    </p>
                  )}

                  <button
                    type="button"
                    disabled={otpSending || resendIn > 0}
                    onClick={() => void requestOtp()}
                    className="mt-6 text-[0.6rem] font-extrabold uppercase tracking-[0.2em] text-ink/70 hover:text-ink disabled:text-ink/35"
                  >
                    {resendIn > 0 ? `Send a new code in ${resendIn}s` : "Send a new code"}
                  </button>
                </div>

                <div className="border-t border-ink/10 px-6 py-5">
                  <button
                    type="button"
                    disabled={otpChecking || otpSending}
                    onClick={() => void checkOtp()}
                    className="w-full rounded-full bg-orange px-6 py-4 text-[0.68rem] font-extrabold uppercase tracking-[0.24em] text-ink transition-transform duration-300 hover:-translate-y-0.5 disabled:opacity-60"
                  >
                    {otpChecking ? "Checking…" : "Verify & continue"}
                  </button>
                  <button type="button" onClick={() => setStep("details")} className={quietButton}>
                    ← Change the number
                  </button>
                </div>
              </>
            )}

            {/* ---------------------------------------------------- 3. pay */}
            {step === "pay" && (
              <>
                <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-6 text-center">
                  <p className="text-[0.58rem] font-extrabold uppercase tracking-[0.26em] text-ink/55">
                    Order {orderNo} · pay to {ORDERING.upiName}
                  </p>
                  <p className="mt-2 font-display text-5xl font-black tabular-nums">
                    {money(upiAmount)}
                  </p>

                  {payTest && (
                    <p className="mx-auto mt-3 max-w-xs rounded-xl border-2 border-orange bg-orange/10 px-4 py-2.5 text-xs font-bold leading-relaxed text-orange-ink">
                      TEST MODE — this asks for ₹1, not the {money(bill.total)} order. Open the site
                      without <span className="font-mono">?testpay=1</span> to take a real payment.
                    </p>
                  )}

                  {/* The UPI app shows the name the account is registered under,
                      which isn't the cafe's — better said here than wondered at. */}
                  {ORDERING.upiAccountName && (
                    <p className="mx-auto mt-3 max-w-xs rounded-xl bg-ink/5 px-4 py-2.5 text-xs leading-relaxed text-ink/70">
                      Your UPI app will show{" "}
                      <strong className="font-bold text-ink">{ORDERING.upiAccountName}</strong> —
                      that is {CAFE.name}&apos;s payment account.
                    </p>
                  )}

                  {/* on a phone, straight into the guest's UPI app */}
                  <a
                    href={upiLink(upiAmount, payTest ? `TEST ${orderNo}` : orderNo)}
                    onClick={() => {
                      wentToApp.current = true;
                    }}
                    className="mt-6 hidden w-full items-center justify-center gap-3 rounded-full bg-ink px-6 py-4 text-[0.68rem] font-extrabold uppercase tracking-[0.22em] text-paper pointer-coarse:flex"
                  >
                    Pay {money(upiAmount)} with a UPI app
                  </a>

                  <p className={`mt-6 ${LABEL}`}>
                    <span className="pointer-coarse:hidden">Scan with any UPI app</span>
                    <span className="hidden pointer-coarse:inline">Or scan from another phone</span>
                  </p>
                  <div className="mt-3">
                    <UpiQr
                      value={upiLink(upiAmount, payTest ? `TEST ${orderNo}` : orderNo)}
                      amount={upiAmount}
                    />
                  </div>
                  <UpiApps />

                  {/* the screenshot is what the cafe checks the payment against */}
                  <p className="mx-auto mt-5 max-w-xs rounded-xl bg-ink/5 px-4 py-2.5 text-xs leading-relaxed text-ink/70">
                    After paying, take a <strong className="font-bold text-ink">screenshot</strong>{" "}
                    and send it in the WhatsApp chat with your order — that is how the cafe checks
                    your payment.
                  </p>

                  <div className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-ink/15 bg-white px-4 py-3 text-left">
                    <span className="min-w-0">
                      <span className={`block ${LABEL}`}>UPI ID</span>
                      <span className="mt-0.5 block truncate font-mono text-sm font-semibold">
                        {ORDERING.upiId.trim()}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={copyUpiId}
                      className="shrink-0 rounded-full border border-ink/20 px-4 py-2 text-[0.58rem] font-extrabold uppercase tracking-[0.18em] transition-colors hover:border-orange hover:bg-orange"
                    >
                      {copied ? "Copied ✓" : "Copy"}
                    </button>
                  </div>

                  {/* The picture goes to WhatsApp through the phone own share
                      sheet, so it is never uploaded to this site or anywhere else. */}
                  <div className="mt-6 text-left">
                    <p className={`mb-1.5 ${LABEL}`}>
                      Payment screenshot
                      <span className="ml-1.5 normal-case tracking-normal text-ink/60">
                        optional
                      </span>
                    </p>

                    {shotUrl ? (
                      <div className="flex items-center gap-3 rounded-xl border border-ink/15 bg-white p-3">
                        <img
                          src={shotUrl}
                          alt="The payment screenshot you picked"
                          className="size-16 shrink-0 rounded-lg object-cover"
                        />
                        <span className="min-w-0 flex-1 truncate text-xs text-ink/70">
                          {shot?.name}
                        </span>
                        <button
                          type="button"
                          onClick={clearShot}
                          className="shrink-0 rounded-full border border-ink/20 px-3 py-1.5 text-[0.58rem] font-extrabold uppercase tracking-[0.18em] transition-colors hover:border-orange hover:bg-orange"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ink/20 px-4 py-4 text-xs font-semibold text-ink/60 transition-colors hover:border-orange hover:text-ink">
                        <svg aria-hidden viewBox="0 0 24 24" fill="none" className="size-4">
                          <path
                            d="M4 16.5V18a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1.5M12 15V4m0 0L7.5 8.5M12 4l4.5 4.5"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        Add the screenshot
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) => pickShot(e.target.files?.[0] ?? null)}
                        />
                      </label>
                    )}

                    <p className="mt-1.5 text-xs text-ink/55">
                      {shot
                        ? "It goes to the cafe with your order. Nothing is uploaded anywhere else."
                        : "Add it here and it goes with your order, or send it in the chat yourself."}{" "}
                      The cafe checks every payment in its Paytm account before confirming.
                    </p>
                  </div>

                  <div className="mt-5 text-left">
                    <Field
                      id="order-utr"
                      label="UPI transaction ID (UTR)"
                      optional
                      error={utrError || undefined}
                      hint="The 12-digit number your UPI app shows after paying — it helps the cafe find your payment."
                    >
                      <input
                        id="order-utr"
                        inputMode="numeric"
                        autoComplete="off"
                        value={utr}
                        onFocus={() => setCountdown(null)}
                        onChange={(e) => {
                          setCountdown(null);
                          setUtr(e.target.value);
                          if (utrError) setUtrError("");
                        }}
                        aria-invalid={Boolean(utrError)}
                        aria-describedby={utrError ? "order-utr-error" : undefined}
                        className={INPUT}
                      />
                    </Field>
                  </div>
                </div>

                <div className="border-t border-ink/10 px-6 py-5">
                  {shareFailed && (
                    <p className="mb-3 text-center text-xs font-semibold text-red-700">
                      This phone could not attach the picture. The order still goes to WhatsApp —
                      please add the screenshot in the chat.
                    </p>
                  )}
                  {backFromApp && (
                    <p className="mb-3 text-center text-xs font-semibold text-ink/70">
                      {countdown === null
                        ? "Paid? The order still has to reach the cafe — send it on WhatsApp."
                        : `Taking your order to WhatsApp in ${countdown}…`}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => confirmPaid()}
                    className={`flex w-full items-center justify-center gap-3 rounded-full px-6 py-4 text-[0.68rem] font-extrabold uppercase tracking-[0.2em] text-white transition-transform duration-300 hover:-translate-y-0.5 ${
                      backFromApp ? "ring-4 ring-offset-2" : ""
                    }`}
                    style={{
                      background: WHATSAPP_GREEN,
                      ...(backFromApp ? { boxShadow: "0 0 0 4px rgba(31,170,83,0.28)" } : {}),
                    }}
                  >
                    <WhatsAppGlyph />
                    {countdown !== null
                      ? `Send order now (${countdown})`
                      : shot
                        ? "Send order + screenshot"
                        : backFromApp
                          ? "Payment done — send order"
                          : "I've paid — send order"}
                  </button>
                  {countdown !== null && (
                    <button
                      type="button"
                      onClick={() => setCountdown(null)}
                      className={quietButton}
                    >
                      Not paid yet — wait
                    </button>
                  )}
                  <button type="button" onClick={payInCash} className={quietButton}>
                    Pay in cash instead
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCountdown(null);
                      setStep("details");
                    }}
                    className="mt-2 w-full text-[0.58rem] font-extrabold uppercase tracking-[0.22em] text-ink/55 hover:text-ink"
                  >
                    ← Back to details
                  </button>
                </div>
              </>
            )}

            {/* ----------------------------------------------- 4. confirmed */}
            {step === "done" && sent && (
              <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-8 text-center">
                <motion.span
                  initial={{ scale: 0, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 16 }}
                  className="grid size-20 place-items-center rounded-full text-white"
                  style={{ background: WHATSAPP_GREEN }}
                >
                  <svg aria-hidden viewBox="0 0 24 24" fill="none" className="size-10">
                    <path
                      d="m5 12.5 4.5 4.5L19 7.5"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </motion.span>
                <p className="mt-6 font-display text-2xl font-black uppercase">Almost there!</p>
                <p className="mt-2 text-sm leading-relaxed text-ink/70">
                  {sent.paid
                    ? sent.shared
                      ? "Your order and the payment screenshot have gone to WhatsApp. Check the chat and press Send there — the cafe confirms your order in the same chat."
                      : "Your order is written out in WhatsApp. Tap Send there, then send your payment screenshot in the same chat — the cafe checks it and confirms your order."
                    : "Your order is written out in WhatsApp. Tap Send there, and the cafe will confirm it in the same chat."}
                </p>
                <dl className="mt-6 flex gap-10">
                  <div>
                    <dt className="text-[0.55rem] font-extrabold uppercase tracking-[0.24em] text-ink/55">
                      Order no.
                    </dt>
                    <dd className="mt-1 font-display text-lg font-black">{sent.orderNo}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.55rem] font-extrabold uppercase tracking-[0.24em] text-ink/55">
                      {sent.paid ? "Paid" : "Total"}
                    </dt>
                    <dd className="mt-1 font-display text-lg font-black">{money(sent.total)}</dd>
                  </div>
                </dl>
                <a
                  href={sent.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setWaOpened(true)}
                  className="mt-8 flex w-full items-center justify-center gap-3 rounded-full px-6 py-4 text-[0.68rem] font-extrabold uppercase tracking-[0.22em] text-white"
                  style={{ background: WHATSAPP_GREEN }}
                >
                  <WhatsAppGlyph />
                  WhatsApp didn't open? Tap here
                </a>
                {/* The review ask, as loud as it can be without getting in the
                    way of the order.

                    It does not open by itself and it does not block anything.
                    The guest still has to press Send inside WhatsApp for the
                    cafe to receive the order at all, so anything that pulls
                    them out of this screen first risks the order rather than
                    the review. It grows instead: once they have tapped through
                    to WhatsApp, the ask becomes a full button, because by then
                    the order is on its way and this is the friendliest moment
                    the cafe gets. */}
                <a
                  href={GOOGLE.reviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackCustom("ReviewAskClick")}
                  className={
                    waOpened
                      ? "mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-orange px-6 py-4 text-[0.68rem] font-extrabold uppercase tracking-[0.22em] text-ink transition-transform duration-300 hover:-translate-y-0.5"
                      : "mt-4 text-[0.6rem] font-extrabold uppercase tracking-[0.22em] text-orange-ink hover:text-ink"
                  }
                >
                  {waOpened
                    ? "⭐ Rate us on Google — 30 seconds"
                    : "⭐ Ordered before? Review us on Google"}
                </a>
                {waOpened && (
                  <p className="mt-2 max-w-xs text-[0.68rem] leading-relaxed text-ink/55">
                    It is the one thing that helps a small cafe show up ahead of the big names in
                    Arani.
                  </p>
                )}
                <Dialog.Close className="mt-4 text-[0.6rem] font-extrabold uppercase tracking-[0.22em] text-ink/60 hover:text-ink">
                  Done
                </Dialog.Close>
              </div>
            )}
            {/* Firebase puts its invisible reCAPTCHA here */}
            {OTP_READY && <div id="otp-recaptcha" />}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
