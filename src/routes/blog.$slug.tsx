import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Cursor } from "@/components/Cursor";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHero, Section } from "@/components/page";
import { CAFE } from "@/data/site";
import { findPost, relatedPosts, type Post } from "@/data/blog";
import { Linker, type Segment } from "@/lib/linkify";
import {
  breadcrumbSchema,
  faqSchema,
  ld,
  pageSchema,
  restaurantSchema,
  SITE_URL,
} from "@/data/seo";

const PATH = "/blog";

/** Every word in the post, which is what `wordCount` is supposed to mean. */
const wordsIn = (post: Post) =>
  post.body
    .flatMap((b) => (b.kind === "list" ? b.items : [b.text]))
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;

/**
 * The post as a search engine reads it.
 *
 * More than the bare minimum on purpose. `wordCount` and `timeRequired` tell
 * a crawler this is a real article rather than a stub; `about` ties it to the
 * cafe's own entity, so the posts and the business are read as one thing
 * instead of as a blog that happens to mention a restaurant; `keywords` and
 * `articleSection` say what it is about in the vocabulary the queries use.
 */
const articleSchema = (post: Post) => ({
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  "@id": `${SITE_URL}${PATH}/${post.slug}#post`,
  headline: post.title,
  description: post.description,
  abstract: post.standfirst,
  datePublished: post.date,
  // nothing has been rewritten since it went up, so the two are the same
  // date. Claiming a later one to look fresh is the kind of thing Google
  // checks against its own crawl, and it is not worth being caught at.
  dateModified: post.date,
  inLanguage: "en-IN",
  url: `${SITE_URL}${PATH}/${post.slug}`,
  wordCount: wordsIn(post),
  timeRequired: `PT${post.minutes}M`,
  isAccessibleForFree: true,
  image: [`${SITE_URL}/og-image.jpg`],
  ...(post.topics ? { keywords: post.topics.join(", "), articleSection: post.topics[0] } : {}),
  about: { "@id": `${SITE_URL}/#restaurant` },
  mentions: {
    "@type": "Place",
    name: `${CAFE.deliveryTown}, Tamil Nadu`,
  },
  mainEntityOfPage: { "@id": `${SITE_URL}${PATH}/${post.slug}#webpage` },
  author: { "@type": "Organization", name: CAFE.name, "@id": `${SITE_URL}/#restaurant` },
  publisher: { "@id": `${SITE_URL}/#restaurant` },
  isPartOf: { "@id": `${SITE_URL}${PATH}#blog` },
});

export const Route = createFileRoute("/blog/$slug")({
  // a slug nobody wrote is a 404, not an empty page
  loader: ({ params }) => {
    const post = findPost(params.slug);
    if (!post) throw notFound();
    return post;
  },
  head: ({ params }) => {
    const post = findPost(params.slug);
    if (!post) return {};
    const url = `${SITE_URL}${PATH}/${post.slug}`;
    return {
      meta: [
        // the cafe's name is in some of the titles already; saying it twice
        // only pushes the end of the line out of the search result
        { title: `${post.seoTitle ?? post.title} — ${CAFE.name}` },
        { name: "description", content: post.description },
        { property: "og:title", content: post.title },
        { property: "og:description", content: post.description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { property: "article:published_time", content: post.date },
        { property: "article:modified_time", content: post.date },
// What the piece is about, in the words the queries use.
        //
        // One tag, not one per topic: the router keeps a single tag per
        // property name, so a list of them arrives as whichever happened to
        // be written last. The full list is in the article schema's
        // `keywords`, where repeating is allowed.
        ...(post.topics
          ? [
              { property: "article:section", content: post.topics[0]! },
              { property: "article:tag", content: post.topics.join(", ") },
            ]
          : []),
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        ld(
          pageSchema({
            path: `${PATH}/${post.slug}`,
            name: post.title,
            description: post.description,
          }),
        ),
        ld(articleSchema(post)),
        // the questions as a question-and-answer pair, which is the shape an
        // AI summary quotes from
        ...(post.faq && post.faq.length > 0 ? [ld(faqSchema(post.faq))] : []),
        ld(restaurantSchema),
        ld(
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "From the kitchen", path: PATH },
            { name: post.title, path: `${PATH}/${post.slug}` },
          ]),
        ),
      ],
    };
  },
  component: PostPage,
});

const readable = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

/** One paragraph, with its first linkable phrase turned into a link. */
function Linked({ segments }: { segments: Segment[] }) {
  return (
    <>
      {segments.map((seg, i) =>
        seg.to ? (
          <Link
            key={i}
            to={seg.to}
            className="font-semibold text-orange-ink underline decoration-orange/40 decoration-1 underline-offset-2 transition-colors duration-200 hover:decoration-orange"
          >
            {seg.text}
          </Link>
        ) : (
          <span key={i}>{seg.text}</span>
        ),
      )}
    </>
  );
}

function PostPage() {
  const post = Route.useLoaderData();
  const others = relatedPosts(post.slug, 3);
  // one linker for the whole page, so its "once per post" rules hold across
  // every paragraph rather than resetting at each one
  const linker = new Linker(`${PATH}/${post.slug}`);

  // the heading is split so the accent line carries the end of the title
  const words = post.title.split(" ");
  const head = words.slice(0, Math.ceil(words.length / 2)).join(" ");
  const tail = words.slice(Math.ceil(words.length / 2)).join(" ");

  return (
    <>
      <Cursor />
      <SiteHeader overDark />

      <main>
        <PageHero
          eyebrow={`${readable(post.date)} · ${post.minutes} min read`}
          title={head.toUpperCase()}
          accent={tail.toUpperCase()}
          lede={post.standfirst}
          trail={[
            { name: "Home", path: "/" },
            { name: "From the kitchen", path: PATH },
          ]}
        />

        <Section>
          <article className="mx-auto max-w-2xl">
            {post.body.map((block, i) => {
              if (block.kind === "h2") {
                return (
                  <h2
                    key={i}
                    className="mt-10 font-display text-xl font-extrabold uppercase tracking-[-0.02em] text-ink md:text-2xl"
                  >
                    {block.text}
                  </h2>
                );
              }
              if (block.kind === "list") {
                return (
                  <ul key={i} className="mt-5 space-y-2">
                    {block.items.map((item) => (
                      <li key={item} className="flex gap-3 text-ink/75">
                        <span
                          aria-hidden
                          className="mt-2.5 size-1.5 shrink-0 rounded-full bg-orange"
                        />
                        <span className="leading-relaxed">
                          <Linked segments={linker.split(item)} />
                        </span>
                      </li>
                    ))}
                  </ul>
                );
              }
              if (block.kind === "quote") {
                return (
                  <blockquote
                    key={i}
                    className="serif-accent mt-7 border-l-2 border-orange pl-5 text-lg italic leading-relaxed text-ink/70"
                  >
                    {block.text}
                  </blockquote>
                );
              }
              return (
                <p key={i} className="mt-5 leading-relaxed text-ink/75">
                  <Linked segments={linker.split(block.text)} />
                </p>
              );
            })}

            {post.faq && post.faq.length > 0 && (
              <section className="mt-12 border-t border-ink/10 pt-8">
                <p className="text-[0.55rem] font-extrabold uppercase tracking-[0.24em] text-ink/45">
                  Asked at the counter
                </p>
                <dl className="mt-5 divide-y divide-ink/8">
                  {post.faq.map((item) => (
                    <div key={item.q} className="py-4 first:pt-0 last:pb-0">
                      <dt className="font-display text-[0.95rem] font-extrabold leading-snug text-ink">
                        {item.q}
                      </dt>
                      <dd className="mt-2 text-sm leading-relaxed text-ink/70">{item.a}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            <div className="mt-12 flex flex-wrap gap-3 border-t border-ink/10 pt-8">
              <Link
                to="/menu"
                data-cursor="cta"
                className="inline-flex items-center rounded-full bg-orange px-7 py-3.5 text-[0.64rem] font-extrabold uppercase tracking-[0.22em] text-ink transition-transform duration-300 hover:-translate-y-0.5"
              >
                See the menu
              </Link>
              <Link
                to="/contact"
                data-cursor="cta"
                className="inline-flex items-center rounded-full border border-ink/20 px-7 py-3.5 text-[0.64rem] font-extrabold uppercase tracking-[0.22em] text-ink transition-colors duration-300 hover:border-orange hover:text-orange-ink"
              >
                Find the cafe
              </Link>
            </div>
          </article>
        </Section>

        {others.length > 0 && (
          <Section tone="warm">
            <p className="text-[0.55rem] font-extrabold uppercase tracking-[0.24em] text-ink/45">
              More from the kitchen
            </p>
            <ul className="mt-5 grid gap-4 md:grid-cols-2">
              {others.map((other) => (
                <li key={other.slug}>
                  <Link
                    to="/blog/$slug"
                    params={{ slug: other.slug }}
                    className="group block rounded-2xl border border-ink/10 bg-paper p-5 transition-colors duration-300 hover:border-orange"
                  >
                    <h3 className="font-display text-base font-extrabold uppercase leading-tight tracking-[-0.01em] text-ink">
                      {other.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink/60">{other.standfirst}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        )}
      </main>

      <SiteFooter />
    </>
  );
}
