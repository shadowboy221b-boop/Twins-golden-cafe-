import { createFileRoute } from "@tanstack/react-router";
import { Cursor } from "@/components/Cursor";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Hero } from "@/components/Hero";
import { BrandMarquee } from "@/components/BrandMarquee";
import { BestCombos } from "@/components/home/BestCombos";
import { GoldenSpecials } from "@/components/home/GoldenSpecials";
import { FriedChickenSpecial } from "@/components/home/FriedChickenSpecial";
import { KoreanSpecial } from "@/components/home/KoreanSpecial";
import { KunafaSpecial } from "@/components/home/KunafaSpecial";
import { WaffleSpecial } from "@/components/home/WaffleSpecial";
import { CategoriesPreview } from "@/components/home/HomeSections";
import { VegSpecial } from "@/components/home/VegSpecial";
import { JuiceBar } from "@/components/home/JuiceBar";
import { FromTheKitchen } from "@/components/home/FromTheKitchen";
import { Reviews } from "@/components/home/Reviews";
import { FindUs } from "@/components/home/FindUs";
import { ld, restaurantSchema, pageSchema } from "@/data/seo";

// the words somebody in Arani actually types come first; the name still
// closes the line, and it is the name they see in the tab
const title = "Cafe & Restaurant in Arani, Tamil Nadu — Twin's Golden Cafe";
const description =
  "Korean fried chicken, pizza, burgers, momos, kunafa, shakes and juices, cooked to order at Twin's Golden Cafe, Old Bus Stand, Arani. Open 9 AM–10:30 PM.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://twinsgoldencafe.com/" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://twinsgoldencafe.com/" }],
    // tells Google this is a place in Arani — address, hours, phone, menu
    scripts: [ld(restaurantSchema), ld(pageSchema({ path: "/", name: title, description }))],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <Cursor />
      <SiteHeader overDark />

      <main className="relative">
        <Hero />
        <BrandMarquee tone="orange" />
        <BestCombos />
        {/* fried chicken leads, the veg board answers it, then the Korean
            counter — dark, green, light, so no two run together */}
        <FriedChickenSpecial />
        <VegSpecial />
        <KoreanSpecial />
        <GoldenSpecials />
        <KunafaSpecial />
        {/* the light between them: the kunafa and the juice bar are both dark */}
        <WaffleSpecial />
        <JuiceBar />
        <CategoriesPreview />
        <FromTheKitchen />
        <Reviews />
        <FindUs />

        {/* no closing band here: the footer's sign-off is the one call to
            action every page ends on */}
      </main>

      <SiteFooter />
    </>
  );
}
