import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { categories, type MenuItem } from "@/data/menu";
import { Cursor } from "@/components/Cursor";
import { MenuBackdrop } from "@/components/MenuBackdrop";
import { FloatingFood } from "@/components/FloatingFood";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { RevealCard, Section, SectionHead } from "@/components/page";
import drumstick from "@/assets/drumstick.webp";
import chickenBurger from "@/assets/chicken-burger.webp";
import kunafaImg from "@/assets/kunafa.webp";
import milkshakeImg from "@/assets/milkshake.webp";
import { MaskReveal } from "@/components/bits";
import { MenuMasthead } from "@/components/menu/MenuMasthead";
import { AddButton } from "@/components/cart/AddButton";
import { itemKey } from "@/lib/cart";
import { breadcrumbSchema, ld, menuSchema, restaurantSchema, pageSchema } from "@/data/seo";

const title = "Menu & Prices — 259 Dishes at Twin's Golden Cafe, Arani";
const description =
  "Every dish and price at Twin's Golden Cafe, Arani: pizza, fried chicken, burgers, wraps, momos, pasta, kunafa, falooda, shakes and fresh juices.";

export const Route = createFileRoute("/menu")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://twinsgoldencafe.com/menu" },
      { name: "twitter:card", content: "summary_large_image" },
      // this page's own picture, so a link shared on WhatsApp shows what it is about
      { property: "og:image", content: "https://twinsgoldencafe.com/share/menu.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:alt",
        content: "A stone-baked pizza from the counter at Twin's Golden Cafe, Arani",
      },
      { name: "twitter:image", content: "https://twinsgoldencafe.com/share/menu.jpg" },
    ],
    links: [{ rel: "canonical", href: "https://twinsgoldencafe.com/menu" }],
    // the whole board, counter by counter, with every price
    scripts: [
      ld(pageSchema({ path: "/menu", name: title, description })),
      ld(restaurantSchema),
      ld(menuSchema),
      ld(
        breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Menu", path: "/menu" },
        ]),
      ),
    ],
  }),
  component: MenuPage,
});

const ALL_ITEMS = categories.flatMap((c) => c.items);

function MenuPage() {
  const [active, setActive] = useState(categories[0]?.id ?? "");
  const [query, setQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);

  const filtering = query.trim().length > 0 || vegOnly;

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories
      .map((c) => ({
        ...c,
        items: c.items.filter(
          (it) =>
            (!vegOnly || it.veg) &&
            (!q ||
              it.name.toLowerCase().includes(q) ||
              c.title.toLowerCase().includes(q) ||
              (it.note ?? "").toLowerCase().includes(q)),
        ),
      }))
      .filter((c) => c.items.length > 0);
  }, [query, vegOnly]);

  const resultCount = shown.reduce((n, c) => n + c.items.length, 0);

  // track the category in view — only meaningful while the full list is shown
  useEffect(() => {
    if (filtering) return;
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (vis) setActive(vis.target.id);
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: [0, 0.3, 0.8] },
    );
    categories.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [filtering]);

  return (
    <>
      <Cursor />
      <SiteHeader overDark />

      <main className="relative">
        <MenuBackdrop />

        {/* ---------- masthead: the dishes fly in and form the title ---------- */}
        <MenuMasthead vegOnly={vegOnly} onVegOnly={setVegOnly} />

        {/* ---------- sticky toolbar ---------- */}
        {/* the header is taller while the offer band is up, so the toolbar
            parks below whatever the header currently is */}
        <div
          className="sticky z-30 border-b border-ink/10 bg-paper/95"
          style={{ top: "calc(5.1rem + var(--offer-h, 0px))" }}
        >
          {/* on phones the field takes its own row; from sm up it shares one */}
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-5 py-3.5 md:px-12">
            <div className="relative w-full min-w-0 sm:w-auto sm:flex-1">
              <label htmlFor="menu-search" className="sr-only">
                Search the menu
              </label>
              <input
                id="menu-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search a dish…"
                className="w-full rounded-full border border-ink/15 bg-paper/90 px-5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-ink/70 focus-visible:border-orange focus-visible:ring-2 focus-visible:ring-orange/30"
              />
            </div>

            <button
              type="button"
              onClick={() => setVegOnly((v) => !v)}
              aria-pressed={vegOnly}
              data-cursor="cta"
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-5 py-2.5 text-[0.6rem] font-extrabold uppercase tracking-[0.2em] transition-colors ${
                vegOnly
                  ? "border-leaf bg-leaf text-paper"
                  : "border-ink/15 text-ink/70 hover:border-ink/40 hover:text-ink"
              }`}
            >
              <span
                className={`size-2 rounded-full ${vegOnly ? "bg-paper" : "bg-leaf"}`}
                aria-hidden
              />
              Veg only
            </button>

            <p
              aria-live="polite"
              className="shrink-0 text-[0.6rem] font-extrabold uppercase tracking-[0.22em] text-ink/65"
            >
              {resultCount} {resultCount === 1 ? "dish" : "dishes"}
            </p>
          </div>

          {/* category chips — the mobile stand-in for the sidebar */}
          <div className="scrollbar-none overflow-x-auto lg:hidden">
            <ul className="flex w-max gap-2 px-5 pb-3 md:px-12">
              {shown.map((c) => (
                <li key={c.id}>
                  <a
                    href={`#${c.id}`}
                    className={`inline-block whitespace-nowrap rounded-full border px-4 py-2 text-[0.58rem] font-extrabold uppercase tracking-[0.18em] transition-colors ${
                      active === c.id && !filtering
                        ? "border-orange bg-orange text-ink"
                        : "border-ink/15 text-ink/70"
                    }`}
                  >
                    {c.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ---------- body ---------- */}
        {/* grid-cols-1 on phones: an unset track sizes to the longest nowrap dish
          name and pushed the page wider than the screen */}
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-14 px-5 pb-24 pt-12 md:px-12 lg:grid-cols-[16rem_minmax(0,1fr)]">
          {/* food drifting behind the board — very faint, the list has to stay
            the loudest thing on the page */}
          <FloatingFood opacity={0.06} />

          {/* sticky category rail */}
          <nav aria-label="Menu categories" className="sticky top-52 hidden h-max lg:block">
            <p className="rule-label text-ink/70">Categories</p>
            <ul className="mt-5">
              {categories.map((c) => {
                const count = shown.find((s) => s.id === c.id)?.items.length ?? 0;
                const isActive = active === c.id && !filtering;
                return (
                  <li key={c.id}>
                    <a
                      href={`#${c.id}`}
                      data-cursor="view"
                      aria-current={isActive ? "true" : undefined}
                      className={`group relative flex items-baseline justify-between gap-3 py-2 pl-4 text-[0.82rem] font-extrabold uppercase tracking-[0.06em] transition-colors duration-300 ${
                        count === 0
                          ? "text-ink/40"
                          : isActive
                            ? "text-orange-ink"
                            : "text-ink/70 hover:text-ink"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="menu-rail"
                          className="absolute inset-y-1 left-0 w-[3px] rounded-full bg-orange"
                          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        />
                      )}
                      <span className="min-w-0">{c.title}</span>
                      <span className="shrink-0 font-display text-xs text-ink/70">{count}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="relative">
            {/* rendered directly, never gated behind an exit animation — a stalled
              transition must not be able to hide the whole menu */}
            {shown.length === 0 ? (
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="serif-accent py-20 text-center text-lg text-ink/70"
              >
                Nothing matches “{query.trim()}”{vegOnly && " in the veg selection"}. Try another
                dish.
              </motion.p>
            ) : (
              <div className="space-y-14 md:space-y-16">
                {shown.map((c) => (
                  <Category
                    key={c.id}
                    id={c.id}
                    title={c.title}
                    tagline={c.tagline}
                    items={c.items}
                    priceColumns={c.priceColumns}
                    extras={c.extras}
                    filtering={filtering}
                  />
                ))}
              </div>
            )}

            {/* the dip is a combo thing: it belongs on that page, not under
                the whole board */}
            <p className="mt-24 rule-label text-ink/65">Prices in INR</p>
          </div>
        </div>

        <MustTry />
      </main>

      <SiteFooter />
    </>
  );
}

/**
 * Four dishes worth ordering on a first visit. The price is looked up from the
 * board rather than typed here, so it can never drift from the printed menu —
 * and a dish that leaves the menu drops off this list instead of going stale.
 */
const MUST_TRY = [
  { name: "Popcorn Chicken", src: drumstick, w: 1024, h: 1024 },
  { name: "Classic Chicken Mayo Burger", src: chickenBurger, w: 1000, h: 1000 },
  { name: "Nutella Kunafa", src: kunafaImg, w: 1200, h: 1008 },
  { name: "Oreo Blast Brownie Milkshake", src: milkshakeImg, w: 1000, h: 1000 },
].flatMap((m) => {
  const item = ALL_ITEMS.find((i) => i.name === m.name);
  return item ? [{ ...m, price: item.price }] : [];
});

function MustTry() {
  return (
    <Section tone="ink">
      <FloatingFood opacity={0.08} />

      {/* the floaters are absolute, so anything after them needs its own
          stacking context or the type ends up underneath */}
      <div className="relative">
        <SectionHead
          align="center"
          dark
          eyebrow="First time here?"
          title="MUST"
          accent="TRY"
          lede="If you order nothing else, order these four."
        />
      </div>

      <ul className="relative z-10 mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {MUST_TRY.map((m, i) => (
          <RevealCard
            as="li"
            key={m.name}
            index={i}
            className="group flex h-full flex-col items-center rounded-2xl border border-paper/12 p-6 text-center transition-all duration-500 hover:-translate-y-1 hover:border-orange"
          >
            <img
              src={m.src}
              alt=""
              aria-hidden
              loading="lazy"
              width={m.w}
              height={m.h}
              className="w-24 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110 md:w-28"
            />
            <h3 className="mt-5 font-display text-base font-extrabold uppercase tracking-[-0.02em] text-paper md:text-lg">
              {m.name}
            </h3>
            <p className="mt-2 font-display text-2xl font-extrabold text-orange">₹{m.price}</p>
          </RevealCard>
        ))}
      </ul>
    </Section>
  );
}

/**
 * One price, with the way it is served printed above it (steam / fried) and its
 * add button beside it.
 *
 * The button used to sit under the price, which read as two separate things —
 * a price in one place and a way to order it in another. On one line they are
 * plainly the same control, and the row is shorter for it.
 */
function PriceCol({
  label,
  value,
  children,
}: {
  label: string;
  value: number;
  children?: ReactNode;
}) {
  return (
    <span className="flex shrink-0 flex-col items-center">
      <span className="-me-[0.16em] text-[0.55rem] font-extrabold uppercase tracking-[0.16em] text-ink/70">
        {label}
      </span>
      <span className="mt-0.5 flex items-center gap-1.5">
        <span className="font-display text-[0.95rem] font-extrabold tabular-nums text-ink transition-colors duration-300 group-hover:text-orange-ink">
          ₹{value}
        </span>
        {children}
      </span>
    </span>
  );
}

/**
 * The counters the cafe has written a page about, and the page.
 *
 * The menu is the most-crawled page on the site after the home page, and
 * until now it pointed at nothing — every link out of it went to the cart.
 * A line under the heading of the six counters that have a page of their own
 * sends a reader who is still deciding to the piece that decides it, and
 * sends a crawler to a page that would otherwise only be reachable from the
 * blog index.
 *
 * One counter per page, not every counter that mentions the dish: three
 * links to the same burger post would be three times the clutter for no more
 * weight than the first one carries.
 */
const READS: Record<string, { label: string; to: string }> = {
  pizza: { label: "Read: pizza in Arani, and what each one costs", to: "/blog/pizza-in-arani" },
  "burgers-veg": {
    label: "Read: every burger on the board, veg and chicken",
    to: "/blog/burgers-in-arani",
  },
  korean: {
    label: "Read: why the Korean chicken is fried twice",
    to: "/korean-fried-chicken",
  },
  "momos-veg": { label: "Read: the momos, steamed against fried", to: "/blog/momos-in-arani" },
  "bread-omelette": {
    label: "Read: bread omelette in Arani, all four of them",
    to: "/blog/bread-omelette-in-arani",
  },
  kunafa: { label: "Read: what kunafa is, and why it costs what it does", to: "/blog/kunafa-in-arani" },
  "fresh-juices": {
    label: "Read: seventeen juices, pressed when you order",
    to: "/blog/fresh-juice-in-arani",
  },
};

function Category({
  id,
  title: catTitle,
  tagline,
  items,
  priceColumns,
  extras,
  filtering,
}: {
  id: string;
  title: string;
  tagline: string;
  items: MenuItem[];
  priceColumns?: [string, string] | undefined;
  extras?: { label: string; price: number }[] | undefined;
  filtering: boolean;
}) {
  return (
    // content-visibility lets the browser skip laying out the counters that
    // are off screen, and remember their height once it has seen them
    <section
      id={id}
      className="relative scroll-mt-40 [contain-intrinsic-size:auto_900px] [content-visibility:auto]"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b-2 border-ink pb-3">
        <MaskReveal>
          <h2 className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-ink md:text-3xl">
            {catTitle}
          </h2>
        </MaskReveal>
        <MaskReveal delay={0.06}>
          <p className="text-[0.6rem] font-extrabold uppercase tracking-[0.24em] text-ink/65">
            {tagline}
          </p>
        </MaskReveal>
      </div>

      {READS[id] && (
        <Link
          to={READS[id]!.to}
          className="mt-3 inline-flex items-center gap-1.5 text-[0.62rem] font-extrabold uppercase tracking-[0.18em] text-orange-ink transition-colors duration-200 hover:text-ink"
        >
          {READS[id]!.label}
          <span aria-hidden>→</span>
        </Link>
      )}

      {/* Two tight columns, the way a printed menu sets a long list — but a
          counter that sells one thing stays in one column, or the dish sits
          in the left half under a rule that runs the whole width and the page
          looks like something failed to load. */}
      <ul
        className={`relative z-10 mt-5 grid grid-cols-1 gap-x-14 ${
          items.length > 1 ? "lg:grid-cols-2" : ""
        }`}
      >
        {items.map((it) => {
          // 191 rows each with its own scroll animation was most of the
          // menu's lag on a phone; the rows are plain, the section header
          // still reveals
          return (
            <li
              key={`${id}-${it.name}`}
              data-cursor="view"
              className="group border-b border-ink/8 py-3 transition-colors duration-300 hover:border-orange/50"
            >
              <span className="flex items-baseline gap-2.5">
                {/* wraps rather than truncates: on a phone a two-price row
                    would otherwise cut the dish name off mid-word */}
                <span className="min-w-0 text-[0.95rem] font-semibold leading-snug text-ink transition-colors duration-300 group-hover:text-orange-ink">
                  {it.name}
                </span>

                {it.veg && (
                  <span
                    className="inline-flex size-3 shrink-0 translate-y-[-1px] items-center justify-center rounded-[2px] border border-leaf"
                    title="Vegetarian"
                  >
                    <span className="size-1 rounded-full bg-leaf" />
                    <span className="sr-only">Vegetarian</span>
                  </span>
                )}
                {it.hot && (
                  <span className="shrink-0 text-[0.5rem] font-extrabold uppercase tracking-[0.16em] text-orange-ink">
                    Spicy
                  </span>
                )}

                {/* dotted leader, the printed-menu device */}
                <span
                  aria-hidden
                  className="min-w-4 flex-1 translate-y-[-3px] border-b border-dotted border-ink/25 transition-colors duration-300 group-hover:border-orange/60"
                />

                {it.sizes ? (
                  // sold by the piece: the sizes go on their own line below,
                  // because three or five of them will not sit beside a name
                  // on a phone
                  <span className="shrink-0 text-[0.6rem] font-extrabold uppercase tracking-[0.16em] text-ink/45">
                    {it.sizes.length} sizes
                  </span>
                ) : it.altPrice != null && priceColumns ? (
                  <span className="flex shrink-0 items-start gap-3 sm:gap-5">
                    <PriceCol label={priceColumns[0]} value={it.price}>
                      <AddButton
                        item={{
                          key: itemKey(id, it.name, priceColumns[0]),
                          name: it.name,
                          variant: priceColumns[0],
                          price: it.price,
                          veg: it.veg,
                        }}
                      />
                    </PriceCol>
                    <PriceCol label={priceColumns[1]} value={it.altPrice}>
                      <AddButton
                        item={{
                          key: itemKey(id, it.name, priceColumns[1]),
                          name: it.name,
                          variant: priceColumns[1],
                          price: it.altPrice,
                          veg: it.veg,
                        }}
                      />
                    </PriceCol>
                  </span>
                ) : (
                  <>
                    <span className="shrink-0 font-display text-[0.95rem] font-extrabold tabular-nums text-ink transition-colors duration-300 group-hover:text-orange-ink">
                      ₹{it.price}
                    </span>
                    <AddButton
                      item={{
                        key: itemKey(id, it.name),
                        name: it.name,
                        price: it.price,
                        veg: it.veg,
                      }}
                      className="self-center"
                    />
                  </>
                )}
              </span>

              {it.note && (
                <span className="mt-0.5 block pr-20 text-[0.72rem] leading-snug text-ink/70">
                  {it.note}
                </span>
              )}

              {/* Every size the dish comes in, each with its own price and its
                  own button — laid out as a grid rather than a wrapping row.
                  Sized to their own words the chips came out every width there
                  is, and two columns of dishes beside each other read as a
                  ragged mess. Fixed tracks make every chip the same width, so
                  they line up down the page and across it. */}
              {it.sizes && (
                <span className="mt-2 grid max-w-[26rem] grid-cols-2 gap-2 sm:grid-cols-3">
                  {it.sizes.map((size) => (
                    <span
                      key={size.label}
                      // tracks inside the chip as well as outside it: spread
                      // by justify-between, the spare room went wherever the
                      // price was short, so ₹89 and ₹309 sat at different
                      // places in chips of the same width
                      className="grid grid-cols-[1.6rem_1fr_auto] items-center gap-1.5 rounded-full border border-ink/12 bg-paper-warm py-1 pl-3 pr-1"
                    >
                      <span className="text-[0.55rem] font-extrabold uppercase tracking-[0.16em] text-ink/60">
                        {size.label}
                      </span>
                      <span className="pr-1 text-right font-display text-[0.85rem] font-extrabold tabular-nums text-ink">
                        ₹{size.price}
                      </span>
                      <AddButton
                        item={{
                          key: itemKey(id, it.name, size.label),
                          name: it.name,
                          variant: size.label,
                          price: size.price,
                          veg: it.veg,
                        }}
                      />
                    </span>
                  ))}
                </span>
              )}
            </li>
          );
        })}
      </ul>

      {/* counter add-ons, exactly as they are printed under the section */}
      {extras && extras.length > 0 && (
        <ul className="relative z-10 mt-4 flex flex-wrap gap-2">
          {extras.map((e) => (
            <li
              key={e.label}
              className="rounded-full border border-orange/45 bg-orange/10 px-3.5 py-1.5 text-[0.55rem] font-extrabold uppercase tracking-[0.16em] text-orange-ink"
            >
              {e.label} ₹{e.price}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
