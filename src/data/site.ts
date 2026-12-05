/**
 * Cafe details used across the footer and the contact page.
 *
 * Taken from the cafe's Google Business Profile. A value left empty (or still
 * marked TODO) is kept off the page rather than shown as a placeholder —
 * publishing a wrong phone number, address or map pin costs the business
 * customers.
 */
const ADDRESS = "251, Market Rd, Arani Palayam, Old Bus Stand, Arani, Tamil Nadu 632301";

export const CAFE = {
  name: "Twin's Golden Cafe",
  founder: "Yuvaraj Venkatesan",

  phone: "+91 78717 87143",
  whatsapp: "917871787143", // digits only, with the country code
  email: "", // none published yet — the email card and footer link stay hidden

  address: ADDRESS,
  /** the part people navigate by, for badges where the full address won't fit */
  shortAddress: "Old Bus Stand, Arani",
  /** the exact spot, so directions and search land on the door, not the street */
  geo: { lat: 12.6723247, lng: 79.2857255 },
  directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=12.6723247,79.2857255",
  // Google Maps' keyless embed, pointed at the coordinates above
  mapEmbedSrc: "https://maps.google.com/maps?q=12.6723247,79.2857255&z=17&output=embed",

  /**
   * The cafe on Swiggy. The outlet is still listed there under its older name,
   * so anything that sends a guest to it says so first — nobody should land on
   * a shop they think is the wrong one.
   */
  swiggy: "https://www.swiggy.com/city/vellore/village-milk-arni-rest1059561",
  swiggyName: "Village Milk",

  /** how far the cafe takes its own deliveries */
  deliveryTown: "Arani",
  deliveryRadiusKm: 20,
  /**
   * When a delivery costs the guest nothing — close enough that the ride is
   * short, or large enough that the order pays for it.
   *
   * Both are 0, which means neither: every delivery is charged at
   * `ORDERING.deliveryFee`. Put a figure back in either one and the cart, the
   * offer band and every page that mentions delivery start saying so again,
   * because they all read these rather than repeating a number of their own.
   */
  freeDeliveryKm: 0,
  freeDeliveryOver: 0,
  /**
   * Places inside that radius, named because an address here is usually given
   * as one of them. Distances checked against the map — everything listed is
   * within the 20 km, and nothing outside it is listed.
   */
  deliveryPlaces: ["Paiyur", "Sevur", "Kalambur"],

  hours: "Open daily · 9 AM – 10:30 PM",
  hoursRows: [{ days: "Monday – Sunday", time: "9:00 AM – 10:30 PM" }],
  /**
   * The same hours in the other shapes the pages need. They were written out
   * by hand in nine places, so a change of hours used to mean nine edits and
   * one of them was always missed.
   */
  hoursShort: "9 AM – 10:30 PM",
  hoursCompact: "9–10:30",
  opensLabel: "9 AM",
  closesLabel: "10:30 PM",
  /** minutes past midnight, for the light that says whether the counter is on */
  openMinutes: 9 * 60,
  closeMinutes: 22 * 60 + 30,

  social: [
    { label: "Instagram", href: "https://www.instagram.com/twins_golden_cafe/" },
    { label: "Facebook", href: "https://www.facebook.com/Twinsgoldencafe/" },
    { label: "WhatsApp", href: "https://wa.me/917871787143" },
  ],
} as const;

/** True once the contact details have actually been filled in. */
export const CONTACT_DETAILS_READY = !CAFE.phone.includes("00000 00000");

/** True once the address is a real one rather than the TODO note. */
export const ADDRESS_READY = !CAFE.address.startsWith("TODO");

/** Only the social profiles that have a real link — "#" goes nowhere. */
export const SOCIAL = CAFE.social.filter((s: { label: string; href: string }) => s.href !== "#");
