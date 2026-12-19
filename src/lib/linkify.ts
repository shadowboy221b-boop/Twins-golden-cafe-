/**
 * Turning the words already written in a post into links to the other pages.
 *
 * A blog is only worth its links. Every post here already gets a link from
 * the header, the footer and the related-posts ring at the bottom, but those
 * are navigation: the anchor text is the post's own headline and every post
 * gets the same treatment, so they tell a search engine nothing about which
 * page answers "pizza in Arani".
 *
 * A link inside a sentence does. When a post about what to order mentions
 * pizza and that word links to the pizza post, the anchor text, the sentence
 * around it and the page it points at all agree — which is the whole of what
 * internal linking is for, and the one part of it a cafe can do for free.
 *
 * The rules are deliberately mean, because the failure mode here is a page
 * stitched full of blue words that reads like spam and gets treated like it:
 *
 *   - the first mention only, never the same phrase twice;
 *   - one link per target page per post;
 *   - at most four in a post, however long it is;
 *   - never in a heading or a pull quote, where a link is a distraction;
 *   - never to the page the reader is already on.
 *
 * The phrases are tried most-specific-first, so "fresh juice" wins over
 * "juice" and a dish wins over the name of the street.
 */

/** A phrase worth linking, and where it should go. */
type Phrase = { text: string; to: string };

/**
 * The phrases, in the order they are tried.
 *
 * Order matters twice over. A longer phrase has to be tried before a shorter
 * one inside it, or "fresh juice" gets linked as "juice" and lands on the
 * wrong half of the drinks list. And a *specific* phrase has to be tried
 * before a general one, or the result comes out lopsided: "Old Bus Stand"
 * appears in nearly every post, so left at the top it takes most of the links
 * in the whole blog and the dish pages — the ones somebody actually searches
 * for — get none.
 *
 * So the dishes are tried first, then what a person is trying to do, then the
 * place. Within each group, longest first.
 */
const PHRASES: Phrase[] = [
  // a dish, searched for by name
  { text: "Korean fried chicken", to: "/korean-fried-chicken" },
  { text: "bread omelette", to: "/blog/bread-omelette-in-arani" },
  { text: "fresh juice", to: "/blog/fresh-juice-in-arani" },
  { text: "milkshake", to: "/menu" },
  { text: "kunafa", to: "/blog/kunafa-in-arani" },
  { text: "burgers", to: "/blog/burgers-in-arani" },
  { text: "momos", to: "/blog/momos-in-arani" },
  { text: "pizza", to: "/blog/pizza-in-arani" },
  { text: "momo", to: "/blog/momos-in-arani" },
  { text: "burger", to: "/blog/burgers-in-arani" },
  { text: "juice", to: "/blog/fresh-juice-in-arani" },

  // what somebody was trying to do. "non-veg hotel" is written before
  // "veg hotel" because the second is spelled inside the first.
  { text: "best restaurant", to: "/blog/best-restaurant-in-arani" },
  { text: "order food online", to: "/blog/order-food-online-in-arani" },
  { text: "vegetarian food", to: "/blog/vegetarian-food-in-arani" },
  { text: "non-veg hotel", to: "/blog/non-veg-hotel-in-arani" },
  { text: "order online", to: "/blog/order-food-online-in-arani" },
  { text: "party orders", to: "/blog/party-food-order-arani" },
  { text: "what to order", to: "/blog/what-to-order-first-time" },
  { text: "famous food", to: "/blog/famous-food-in-arani" },
  { text: "food shop", to: "/blog/best-restaurant-in-arani" },
  { text: "where to eat", to: "/blog/best-restaurant-in-arani" },
  { text: "veg hotel", to: "/blog/veg-hotel-in-arani" },
  { text: "vegetarian", to: "/blog/vegetarian-food-in-arani" },
  { text: "delivers", to: "/blog/delivery-in-arani" },
  { text: "delivery", to: "/blog/delivery-in-arani" },

  // and last, where the cafe is. True of every post, so it only gets a link
  // when nothing more specific was there to link.
  {
    text: "places to eat near the Old Bus Stand",
    to: "/blog/places-to-eat-near-old-bus-stand-arani",
  },
  { text: "Old Bus Stand", to: "/blog/places-to-eat-near-old-bus-stand-arani" },
];

/** How many links one post may grow, however many paragraphs it has. */
const MAX_PER_POST = 4;

/** A piece of a paragraph: plain words, or words that are a link. */
export type Segment = { text: string; to?: string };

/**
 * Keeps track of what a single post has already used, so the caller can walk
 * its paragraphs in order and the rules hold across the whole page.
 */
export class Linker {
  private used = new Set<string>();
  private count = 0;

  /** @param here the page being rendered, which is never linked to itself */
  constructor(private here: string) {}

  /**
   * Splits one paragraph, linking at most one phrase in it.
   *
   * One per paragraph rather than one per sentence: a paragraph with two
   * links in it reads like an advertisement, and the second link is worth
   * much less than the first anyway.
   */
  split(text: string): Segment[] {
    if (this.count >= MAX_PER_POST) return [{ text }];

    for (const phrase of PHRASES) {
      if (phrase.to === this.here || this.used.has(phrase.to)) continue;

      // a whole word, not the middle of one: "juice" but not "juicer"
      const at = findWord(text, phrase.text);
      if (at < 0) continue;

      this.used.add(phrase.to);
      this.count++;
      return [
        ...(at > 0 ? [{ text: text.slice(0, at) }] : []),
        // the words as the writer typed them, not as the table spells them
        { text: text.slice(at, at + phrase.text.length), to: phrase.to },
        ...(at + phrase.text.length < text.length
          ? [{ text: text.slice(at + phrase.text.length) }]
          : []),
      ];
    }
    return [{ text }];
  }
}

/** Where `needle` first appears in `hay` as a whole word, or -1. */
function findWord(hay: string, needle: string): number {
  const h = hay.toLowerCase();
  const n = needle.toLowerCase();
  let at = h.indexOf(n);
  while (at >= 0) {
    const before = at === 0 ? " " : h[at - 1]!;
    const after = at + n.length >= h.length ? " " : h[at + n.length]!;
    // the hyphen counts as part of a word here: without it "veg hotel"
    // matches inside "non-veg hotel" and the link points at the opposite page
    if (!/[a-z0-9-]/.test(before) && !/[a-z0-9-]/.test(after)) return at;
    at = h.indexOf(n, at + 1);
  }
  return -1;
}
