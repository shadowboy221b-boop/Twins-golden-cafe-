import { Link } from "@tanstack/react-router";
import { MaskReveal } from "@/components/bits";
import { RevealCard } from "@/components/page";
import { postsByDate } from "@/data/blog";

/**
 * Three pieces from the blog, on the home page.
 *
 * The home page is the strongest page the cafe has — it is the one with the
 * links pointing at it and the one Google crawls most — and until now it
 * pointed at the blog only through the header and the footer, which every
 * page does. A link from inside the page itself is worth more than one in a
 * navigation bar, and the posts are where the words somebody actually types
 * live: "pizza in Arani", "momos", "kunafa", "bread omelette".
 *
 * Three, not sixteen. The home page is already long, and a reader who wants
 * the rest has the link to the index at the top of this band.
 */
export function FromTheKitchen() {
  const latest = postsByDate.slice(0, 3);
  if (latest.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-paper px-5 py-16 md:px-12 md:py-20">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-ink/10 pb-6">
          <div>
            <MaskReveal>
              <p className="eyebrow text-ink/45">Written at the counter</p>
            </MaskReveal>
            <h2 className="mt-3 font-display text-3xl font-black uppercase leading-[0.95] tracking-[-0.03em] text-ink md:text-4xl">
              <MaskReveal delay={0.06}>FROM THE</MaskReveal>
              <MaskReveal delay={0.12}>
                <span className="block text-orange-ink">KITCHEN</span>
              </MaskReveal>
            </h2>
          </div>

          <Link
            to="/blog"
            data-cursor="cta"
            className="inline-flex items-center gap-2 text-[0.62rem] font-extrabold uppercase tracking-[0.2em] text-ink transition-colors duration-300 hover:text-orange-ink"
          >
            All {postsByDate.length} pieces
            <span aria-hidden>→</span>
          </Link>
        </div>

        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {latest.map((post, i) => (
            <RevealCard key={post.slug} index={i} as="li" className="h-full">
              <Link
                to="/blog/$slug"
                params={{ slug: post.slug }}
                className="group flex h-full flex-col rounded-2xl border border-ink/10 bg-cream/40 p-6 transition-colors duration-300 hover:border-orange"
              >
                <p className="text-[0.55rem] font-extrabold uppercase tracking-[0.22em] text-ink/40">
                  {post.minutes} min read
                </p>
                <h3 className="mt-3 font-display text-base font-extrabold uppercase leading-tight tracking-[-0.01em] text-ink md:text-[1.05rem]">
                  {post.title}
                </h3>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink/60">
                  {post.standfirst}
                </p>
                <span className="mt-5 text-[0.58rem] font-extrabold uppercase tracking-[0.22em] text-orange-ink">
                  Read it →
                </span>
              </Link>
            </RevealCard>
          ))}
        </ul>
      </div>
    </section>
  );
}
