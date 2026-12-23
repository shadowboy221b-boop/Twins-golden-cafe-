import { CAFE } from "@/data/site";
import { ORDERING } from "@/data/ordering";

/**
 * The cafe's own writing.
 *
 * Everything here is answerable from the counter: what is on the board, what
 * a thing costs, how it is cooked, where it is delivered. Nothing is written
 * to fill a page — a post that could have been written by somebody who has
 * never been to Arani is a post that should not exist, and Google treats a
 * pile of those exactly as it deserves.
 *
 * A post is data rather than a file of its own: the page that renders it is
 * the same for all of them, so adding one is adding an entry here.
 */

export type Block =
  | { kind: "p"; text: string }
  | { kind: "h2"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "quote"; text: string };

export type Post = {
  slug: string;
  title: string;
  /**
   * What the tab and the search result say, when the headline above is too
   * long for them. Google prints about sixty characters and the cafe's name
   * is added after this, so it is kept short.
   */
  seoTitle?: string;
  /** what the search result says, 70–160 characters */
  description: string;
  /** the line under the heading */
  standfirst: string;
  /** ISO date, the day it was published */
  date: string;
  /** how long it takes to read, in minutes */
  minutes: number;
  body: Block[];
  /**
   * The questions somebody actually types before they order, answered in the
   * cafe's own words.
   *
   * These are here for two readers at once. The person on the page gets the
   * answer without having to ring the counter, and a search engine gets the
   * same answer as a question-and-answer pair it can quote in an AI summary
   * or a "people also ask" box — which is where most of these searches now
   * get answered. Every answer has to be true at the counter: a number that
   * can change is read from the data rather than typed here.
   */
  faq?: { q: string; a: string }[];
  /** what the post is about, used for related links and for article schema */
  topics?: string[];
};

const p = (text: string): Block => ({ kind: "p", text });
const h2 = (text: string): Block => ({ kind: "h2", text });
const list = (items: string[]): Block => ({ kind: "list", items });
const quote = (text: string): Block => ({ kind: "quote", text });

export const posts: Post[] = [
  {
    slug: "what-to-order-first-time",
    title: "What to order at Twin's Golden Cafe the first time",
    seoTitle: "What to order on a first visit",
    description:
      "A board with 259 dishes is hard to read standing up. Here is what to order on a first visit to Twin's Golden Cafe, Arani, and what it costs.",
    standfirst:
      "Thirty-four counters is a lot to take in at a counter. This is the short way round it.",
    date: "2026-11-05",
    minutes: 4,
    topics: ["first visit", "combos", "cafe"],
    faq: [
      {
        q: "What should I order at Twin's Golden Cafe the first time?",
        a: "Start with one thing from the fryer and one cold thing: the Chicken Grill Sandwich at ₹99 or a burger from ₹89, with a fresh juice from ₹30 or a milkshake at ₹119. If you are two people, a combo from ₹169 covers both and works out cheaper than ordering separately.",
      },
      {
        q: "How much does a meal for two cost at Twin's Golden Cafe?",
        a: "Around ₹300 to ₹450 for two people — two burgers or sandwiches and two drinks. The combos, which start at ₹169, are the cheapest way to eat for two.",
      },
      {
        q: "Is Twin's Golden Cafe good for a first visit with family?",
        a: "Yes. It is a sit-down cafe at the Old Bus Stand in Arani, open daily 9 AM to 10:30 PM, with 172 vegetarian dishes on a menu of 259 — so a mixed-veg family can order from the same board.",
      },
    ],
    body: [
      p(
        "The board at the Old Bus Stand runs to 34 counters and 259 dishes, which is wonderful on a quiet afternoon and useless when there are four people behind you. Here is the short way through it, by what you came in for.",
      ),

      h2("If you came in hungry"),
      p(
        "The fried chicken counter is the one to start at. A Crispy Drumstick is ₹89 for one piece and ₹159 for two, and it is fried after you order rather than kept warm — which is the whole reason it is worth the wait. Four pieces is ₹309, six is ₹489, eight is ₹619, and past four pieces you are feeding more than yourself.",
      ),
      p(
        "If you want it sauced, the Korean counter does the same chicken fried twice and tossed by hand: ₹159 for the original gochujang, ₹169 for the hotter Dragon, ₹179 for teriyaki, ₹189 for malai or smoked barbecue. Teriyaki is the one children finish.",
      ),

      h2("If you came in with somebody"),
      p(
        "The combos are the cheapest way to eat properly. A Snack Combo is ₹169 — a crispy chicken, a small popcorn chicken and a dip. The Wrap Combo and the Burger Combo sit near it. The two family combos are built for a table rather than a person, and the larger one is ₹899.",
      ),
      p(
        `Ordering for a group is also where the delivery charge stops mattering: ₹${ORDERING.deliveryFee} on a ₹200 order is a lot, and on a ₹1,500 one nobody notices it.`,
      ),

      h2("If you are vegetarian"),
      p(
        "Most of the board is. 172 of the 259 dishes are vegetarian, and they are not an afterthought — the pizzas, the paneer momos, the pastas, the sandwiches, the kunafa, the falooda, the shakes and every juice. On the menu page each one carries a green dot, and there is a switch at the top that hides everything else.",
      ),
      list([
        "Veg pizzas from ₹129",
        "Paneer Tikka Momo, steamed or fried",
        "Kunafa from ₹240, eleven flavours",
        "Fresh juice from ₹30",
      ]),

      h2("If you came in for something sweet"),
      p(
        "The kunafa is the house signature: shredded pastry baked crisp over a molten centre, eleven finishes, ₹240 to ₹380. The waffle counter is newer — nineteen of them, ₹89 for butter and honey up to ₹149, and four of those are ice-wiches, which is a scoop of ice cream pressed between two waffles rather than sitting on one.",
      ),
      p(
        "If you want something smaller, the dessert counter starts at ₹30 for a bun with palkhova and ends at ₹149 for a hot sizzling brownie.",
      ),

      h2("A word on timing"),
      p(
        `The kitchen is open ${CAFE.hoursShort}, every day. Everything fried is cooked to order, so the counter will tell you a few minutes rather than hand it over — that is the trade, and it is the right one.`,
      ),
    ],
  },

  {
    slug: "delivery-in-arani",
    title: "How food delivery works at Twin's Golden Cafe, Arani",
    seoTitle: "Food delivery in Arani, ₹99 anywhere",
    description:
      "Where Twin's Golden Cafe delivers in and around Arani, what the ride costs, and what the cafe needs from you so the rider finds the door.",
    standfirst:
      "Twenty kilometres, one flat charge, and the one thing that decides whether your food arrives warm.",
    date: "2026-11-05",
    minutes: 3,
    topics: ["delivery", "Arani", "ordering"],
    faq: [
      {
        q: "Does Twin's Golden Cafe deliver in Arani?",
        a: "Yes. The cafe delivers across Arani town and to Paiyur, Sevur and Kalambur, up to about 20 km from the Old Bus Stand. Delivery is a flat ₹99 per order and packing is ₹10 an item.",
      },
      {
        q: "How much is the delivery charge?",
        a: "A flat ₹99 per order, whatever the distance inside the delivery area, plus ₹10 packing per item. The total is shown on the website before you send the order, so there is nothing added afterwards.",
      },
      {
        q: "How long does delivery take in Arani?",
        a: "Inside Arani town, usually 30 to 45 minutes from the time the kitchen confirms the order. The outer villages take a little longer. Everything is cooked after the order comes in, so a fryer item adds a few minutes at a busy hour.",
      },
    ],
    body: [
      p(
        `The cafe runs its own deliveries across ${CAFE.deliveryTown} town and out to about ${CAFE.deliveryRadiusKm} kilometres around it — ${CAFE.deliveryPlaces.join(", ")} and the villages along those roads. Swiggy carries orders as well, where the kitchen is still listed under its older name, ${CAFE.swiggyName}.`,
      ),

      h2("When it costs nothing"),
      p(
        `One charge, the same for everybody: ₹${ORDERING.deliveryFee}, whether the ride is one kilometre or fifteen. It is not folded into the prices and it is not worked out afterwards on WhatsApp — the cart shows it before you pay, on its own line, with everything else.`,
      ),
      p(
        "The cart works it out while you are still ordering rather than at the end. If you are short of the five hundred it says by how much, and if you are close enough to the cafe it simply says so.",
      ),

      h2("The thing that actually matters"),
      p(
        "An address in Arani is usually a landmark and a street name. That is enough for somebody who already knows the town and no help at all to a rider who does not, which is how a delivery turns into three phone calls and cold food.",
      ),
      p(
        "So the site asks your phone where you are and sends a map pin with the order. The rider taps it and the map opens on the gate. Your phone will ask you to allow it; the cafe sees a pin and nothing else, only for that order, and it is not kept afterwards.",
      ),
      quote(
        "If your phone will not share it — some have the setting off — give a landmark instead and the counter will call if the rider cannot find you.",
      ),

      h2("Ordering"),
      p(
        "Add what you want on the menu page, choose delivery, share the pin, and the order goes to the cafe's WhatsApp with everything on it: the dishes, the total, your number and the map link. Pay by UPI on the site or in cash when it arrives.",
      ),
      p(
        `Packing is ₹10 a dish, which covers the box and the bag. If an order is going outside the ${CAFE.deliveryRadiusKm} kilometres, the site says so before you pay rather than after, and the counter will tell you on WhatsApp whether they can reach you.`,
      ),
    ],
  },

  {
    slug: "korean-fried-chicken-double-fried",
    title: "Why Korean fried chicken is fried twice",
    description:
      "Double frying, and why the glaze goes on last: how the Korean counter at Twin's Golden Cafe, Arani keeps the crust crisp under the sauce.",
    standfirst: "Sauce on fried chicken usually ruins it. This is the method that does not.",
    date: "2026-11-05",
    minutes: 3,
    topics: ["Korean fried chicken", "chicken", "cooking"],
    faq: [
      {
        q: "Where can I get Korean fried chicken in Arani?",
        a: "At Twin's Golden Cafe, Old Bus Stand, Arani. The Korean items run ₹159 to ₹189 — Korean glazed strips, wings and loaded fries — and the chicken is fried twice before the glaze goes on.",
      },
      {
        q: "Why is Korean fried chicken fried twice?",
        a: "The first fry cooks the chicken through and drives the water out of the crust. The second, hotter fry sets that crust hard, so it stays crisp under a wet glaze instead of going soft in the first minute.",
      },
      {
        q: "Is the Korean chicken very spicy?",
        a: "The Korean glaze is sweet-hot rather than chilli-hot — closer to a sticky sauce than to a Chettinad heat. If you want it milder, the plain fried strips start at ₹99 and come unglazed.",
      },
    ],
    body: [
      p(
        "Pour something wet over something crisp and you get something soft. Every cook knows it, which is why sauced fried chicken is usually a disappointment by the time it reaches the table. Korean fried chicken is the exception, and the reason is dull and mechanical rather than secret.",
      ),

      h2("The first fry cooks it. The second dries it."),
      p(
        "The chicken goes into the oil once at a lower heat, long enough to cook through. It comes out, rests, and goes back into hotter oil for a short second fry. The second pass is not about cooking — the chicken is already cooked — it is about driving the last of the moisture out of the coating.",
      ),
      p(
        "What you end up with is a crust that is dry all the way through rather than one with a little steam still trapped under it. That is the crust that survives a sauce.",
      ),

      h2("The glaze goes on after, not before"),
      p(
        "The second thing is timing. The chicken is tossed in its glaze in a bowl, by hand, in the half minute after it leaves the oil — not marinated in it, not held in it under a lamp. Sesame over the top and it goes out.",
      ),
      p(
        "This is why it cannot be made ahead. A tray of glazed chicken sitting for twenty minutes is a tray of soft chicken, whatever was done to it before.",
      ),

      h2("The five at the counter"),
      list([
        "Korean Crispy Fried Chicken, ₹159 — gochujang, garlic, a little sweetness. Hot.",
        "Dragon Crispy Fried Chicken, ₹169 — the same, taken further. The hottest.",
        "Teriyaki Crispy Fried Chicken, ₹179 — soy and honey cooked down until it glosses. No chilli.",
        "Malai Crispy Fried Chicken, ₹189 — cream and mild spice. The gentlest.",
        "Smokey BBQ Chicken, ₹189 — smoked barbecue, closer to a grill than to a sauce.",
      ]),
      p(
        "The same glazes turn up on the loaded fries and in a wrap, if you would rather have them that way.",
      ),
    ],
  },
  {
    slug: "order-food-online-in-arani",
    title: "Ordering food online in Arani, and what reaches the kitchen",
    seoTitle: "Ordering food online in Arani",
    description:
      "How online food ordering works in Arani: ordering direct from Twin's Golden Cafe, what it costs, and what happens to your order once you send it.",
    standfirst:
      "An order placed here reaches a phone behind the counter. Nothing stands between the two.",
    date: "2026-11-06",
    minutes: 4,
    topics: ["online ordering", "delivery", "Swiggy"],
    faq: [
      {
        q: "How do I order food online in Arani?",
        a: "On twinsgoldencafe.com you pick the dishes, enter your address and send the order — it lands on the cafe's WhatsApp and the kitchen confirms it. The cafe is also on Swiggy, but ordering direct costs less because there is no app commission on top.",
      },
      {
        q: "Is it cheaper to order from the website than from Swiggy?",
        a: "Usually yes. The website charges the menu price plus a flat ₹99 delivery and ₹10 packing an item, with no app service fee, platform fee or surge on top.",
      },
      {
        q: "Do I have to pay before the food arrives?",
        a: "No. You can pay by UPI when you send the order, or pay cash when it reaches you. The UPI option opens your own app with the amount already filled in.",
      },
    ],
    body: [
      p(
        "Most food ordered online in India goes through an app that sits between the kitchen and the person eating. That works, and there are days it is the only thing open. But it is worth knowing what the other route looks like, because this cafe runs one.",
      ),

      h2("What happens when you order here"),
      p(
        "You pick what you want on the menu page, say whether you are collecting it or want it delivered, and share your location. The order goes to the cafe's own WhatsApp with everything written out: the dishes, the sizes, the total, your number and a map pin. Somebody behind the counter reads it and starts cooking.",
      ),
      p(
        "There is no queue of restaurants, no rider assigned from three streets away, and no app deciding when the kitchen sees it. It is the same phone the cafe answers calls on.",
      ),

      h2("The prices are the board's prices"),
      p(
        "What you see on the menu page is what is written on the board at the Old Bus Stand — the same numbers, kept in one place so they cannot drift apart. A Crispy Drumstick is ₹89 here because it is ₹89 there.",
      ),
      p(
        `Packing is ₹10 a dish and delivery is ₹${ORDERING.deliveryFee}, both shown as their own lines rather than folded into anything. Nothing is worked out afterwards: the total in the cart is the total you pay.`,
      ),

      h2("Paying"),
      p(
        "UPI or cash. Choosing UPI gives you a QR code and a button that opens Google Pay, PhonePe, Paytm or whatever else you use, with the amount already filled in. Send a screenshot in the chat and the counter checks it against the account before the order is confirmed.",
      ),
      p("Cash is simpler: pay when you collect it, or at the door."),

      h2("Swiggy, if you would rather"),
      p(
        `The kitchen is on Swiggy too, listed under its older name, ${CAFE.swiggyName} — the same food out of the same fryer. Some evenings that is the easier route and nobody at the counter minds.`,
      ),
      quote(
        "The difference is only this: an order placed on this site arrives as a message somebody reads, and anything you want changed you can simply type.",
      ),

      h2("Where it reaches"),
      p(
        `${CAFE.deliveryTown} town and about ${CAFE.deliveryRadiusKm} kilometres around it — ${CAFE.deliveryPlaces.join(", ")} and the villages along those roads. Open every day, ${CAFE.hoursShort}.`,
      ),
    ],
  },

  {
    slug: "vegetarian-food-in-arani",
    title: "Vegetarian food in Arani: 172 dishes at one counter",
    seoTitle: "Vegetarian food in Arani, 172 dishes",
    description:
      "Where to eat vegetarian in Arani: 172 of the 259 dishes at Twin's Golden Cafe are veg, from ₹30 juices to ₹380 kunafa. What to order and what it costs.",
    standfirst:
      "Two thirds of the board, and not one of it an afterthought bolted on to a chicken menu.",
    date: "2026-11-06",
    minutes: 4,
    topics: ["vegetarian", "Arani", "menu"],
    faq: [
      {
        q: "Is there good vegetarian food in Arani?",
        a: "Twin's Golden Cafe has 172 vegetarian dishes out of 259 on the board — veg burgers from ₹89, veg momos from ₹89, pizzas from ₹129, pastas from ₹99, plus the whole juice, falooda and kunafa list.",
      },
      {
        q: "Is the vegetarian food cooked separately from the non-veg?",
        a: "The veg items are cooked on their own section of the line, with their own pans. The fryer is shared at a busy hour, which is worth knowing if you are strict about it — ask at the counter and the kitchen will say so straight.",
      },
      {
        q: "What is the best vegetarian dish to try?",
        a: "The Veg Momos at ₹89, steamed or fried, and the Milk Choco Waffles at ₹99. For something bigger, a veg pizza from ₹129 or a Royal Falooda at ₹119.",
      },
    ],
    body: [
      p(
        "A cafe that sells fried chicken usually treats the vegetarian side as a short list near the back. This one does not, and the number says so: 172 of the 259 dishes are vegetarian. On the menu page each carries a green dot, and a switch at the top hides everything else.",
      ),

      h2("Pizza, 13 of them"),
      p(
        "From ₹129, stone-baked to order. Six are vegetarian outright — corn, paneer two ways, mushroom — and extra cheese is ₹20 if you want it heavier.",
      ),

      h2("Momos, steamed or fried"),
      p(
        "Six vegetarian fillings, each available steamed or fried, from ₹89 to ₹129: paneer, paneer tikka, mushroom, corn, corn and cheese, and plain veg. Steamed is the lighter plate; fried is the one that disappears faster.",
      ),

      h2("Pasta, sandwiches and the fryer"),
      p(
        "Red sauce, white sauce, schezwan, corn, paneer and a cheese-loaded pasta. The grill does crispy veg, spicy corn, peri peri paneer, tandoori mushroom and mint veg sandwiches. From the fryer: french fries, peri peri fries, cheesy fries, cheese corn nuggets, veg nuggets and veg rolls.",
      ),

      h2("The sweet end"),
      list([
        "Kunafa — 11 flavours, ₹240 to ₹380, all vegetarian",
        "Waffles — 19 of them, ₹89 to ₹149",
        "Falooda — royal, malai, rabdi, dry fruit and more",
        "Desserts — basundi, rabdi, brownies, bun with palkhova from ₹30",
      ]),

      h2("And to drink"),
      p(
        "Seventeen fresh juices from ₹30, five special blends and four detox juices from ₹80, milkshakes, lassi, mojitos and the kulukki sarbath. Everything pressed when you order it.",
      ),
      p(
        `The cafe is not pure vegetarian and does not pretend to be — the fryer does chicken all evening. What is true is that most of the board does not touch it, and that is unusual for a place in ${CAFE.deliveryTown} that is known for its fried chicken.`,
      ),
    ],
  },

  {
    slug: "kunafa-in-arani",
    title: "Kunafa in Arani: eleven ways, pulled fresh at the counter",
    seoTitle: "Kunafa in Arani, 11 flavours to try",
    description:
      "Where to eat kunafa in Arani. Eleven flavours at Twin's Golden Cafe, ₹240 to ₹380, baked crisp with a molten centre and finished to order.",
    standfirst:
      "A Middle Eastern pastry that turned up at the Old Bus Stand and stayed. Here is what it is.",
    date: "2026-11-06",
    minutes: 3,
    topics: ["kunafa", "dessert", "Arani"],
    faq: [
      {
        q: "Where can I buy kunafa in Arani?",
        a: "Twin's Golden Cafe at the Old Bus Stand makes 11 kinds of kunafa, ₹240 to ₹380 — including the cream kunafa at ₹240 and the chocolate ones. It is made to order, not kept ready.",
      },
      {
        q: "What is kunafa?",
        a: "A Middle Eastern dessert: fine shredded pastry baked crisp around a filling of cream or cheese, soaked in sugar syrup and served warm. The crunch on the outside against the soft middle is the whole point of it.",
      },
      {
        q: "Why does kunafa cost more than the other desserts?",
        a: "The pastry, the cream and the chocolate in one tray cost more than a waffle or a brownie does, and each one is baked after you order it. If you want a dessert under ₹150, the waffles start at ₹99 and the brownie is ₹70.",
      },
    ],
    body: [
      p(
        "Kunafa is shredded pastry — fine strands, something like vermicelli — packed over a soft cheese or cream centre, baked until the top is dark and crisp, then soaked in syrup while it is still hot. The contrast is the whole point: a crackling lid over something molten.",
      ),
      p(
        "It is Levantine by origin and has reached most Indian cities in the last few years. It reached Arani by way of this counter.",
      ),

      h2("The eleven"),
      p(
        "The house version is the cream kunafa at ₹240, which is the one to start with if you have not had it before. From there it gets busier.",
      ),
      list([
        "Cream — ₹240, the plain one and the best introduction",
        "Mozzarella — ₹250, the cheese version, closer to the original",
        "Chocolate, blueberry, strawberry — ₹280",
        "Kunafa with ice cream — ₹290, hot pastry and cold scoop",
        "Kitkat, caramel, Oreo — the loaded end of the counter",
        "Nutella and Lotus Biscoff — ₹380, the top of the board",
      ]),

      h2("Why it is made to order"),
      p(
        "A kunafa that has been sitting is a kunafa with a soft top, and a soft top is the one thing it cannot survive. It is finished when you order it, which is why the counter asks you to wait a few minutes rather than handing it straight over.",
      ),

      h2("Eating it"),
      p(
        "Hot, with a spoon, and sooner rather than later. If you are taking it home, it travels about fifteen minutes before the top starts to give — inside Arani town that is usually fine, and the cafe packs it so the syrup stays where it should.",
      ),
      p(
        `Every one of them is vegetarian. The counter is open ${CAFE.hoursShort}, every day, at ${CAFE.shortAddress}.`,
      ),
    ],
  },
  {
    slug: "momos-in-arani",
    title: "Momos in Arani: twelve fillings, steamed or fried",
    seoTitle: "Momos in Arani, steamed or fried",
    description:
      "Where to eat momos in Arani. Twelve fillings at Twin's Golden Cafe, each steamed or fried, from ₹89 — and what the difference actually is.",
    standfirst: "The same dumpling twice over, and the choice is not a small one.",
    date: "2026-11-06",
    minutes: 3,
    topics: ["momos", "Arani", "menu"],
    faq: [
      {
        q: "Where are the best momos in Arani?",
        a: "Twin's Golden Cafe has 12 kinds — six veg from ₹89 and six chicken from ₹99 — steamed or fried, with the chutney made in the kitchen. Guests on Google mention the momo chutney more often than the momos.",
      },
      {
        q: "Steamed or fried momos — which is better?",
        a: "Steamed if you want the filling and the chutney to lead; fried if you want the crunch. Fried costs ₹10 more on most of the list because of the oil and the extra minutes.",
      },
      {
        q: "Do you deliver momos?",
        a: "Yes, across Arani and to Paiyur, Sevur and Kalambur at a flat ₹99. Steamed momos travel better than fried ones — if you are far out, order them steamed.",
      },
    ],
    body: [
      p(
        "Momos arrived in Tamil Nadu from a long way north and settled in without much ceremony. The counter here does twelve fillings, six vegetarian and six not, and every one of them can be steamed or fried — which is twenty-four plates from one list.",
      ),

      h2("Steamed or fried"),
      p(
        "Steamed is the original and the lighter plate: the wrapper stays soft, the filling tastes of itself, and the chutney does the work. Fried takes the same dumpling into oil afterwards, so the base goes crisp and the wrapper blisters. Neither is the correct answer. Fried costs about ten rupees more.",
      ),

      h2("The vegetarian six"),
      list([
        "Veg Momo — ₹89 steamed, the plain one",
        "Paneer Momo and Paneer Tikka Momo — ₹99 steamed",
        "Mushroom Momo — ₹99 steamed",
        "Corn Momo — ₹99 steamed",
        "Corn & Cheese Momo — ₹119 steamed, the heaviest of them",
      ]),

      h2("The chicken six"),
      p(
        "Chicken tikka is where most people start, and it runs through peri-peri, cheese, barbecue and schezwan to the chicken pizza momo, which is as odd and as popular as it sounds. The chicken list runs from ₹99 to ₹149.",
      ),

      h2("A plate, or part of one"),
      p(
        "A plate of momos is a reasonable snack on its own and a good third dish for two people who have already ordered something fried. If you are ordering for a table, they travel better steamed than fried — the crisp base is the first thing to go soft on the ride.",
      ),
      p(
        `The counter is at ${CAFE.shortAddress}, open ${CAFE.hoursShort} every day, and delivery across ${CAFE.deliveryTown} is ₹${ORDERING.deliveryFee}.`,
      ),
    ],
  },

  {
    slug: "party-food-order-arani",
    title: "Ordering food for a crowd in Arani",
    seoTitle: "Party food & catering in Arani",
    description:
      "Party food and catering in Arani — bulk orders of chicken, pizza, momos and juice from Twin's Golden Cafe. Combos to ₹899, a day's notice for twenty or more.",
    standfirst:
      "Eight people, one order, and the arithmetic nobody wants to do standing at a counter.",
    date: "2026-11-06",
    minutes: 4,
    topics: ["party orders", "bulk", "Arani"],
    faq: [
      {
        q: "Can I order party food for a group in Arani?",
        a: "Yes. Twin's Golden Cafe takes bulk orders for birthdays, office parties and family functions — the big combos go up to ₹899, and the wings and strips come in platter sizes up to ₹319. Ring the counter a day ahead for anything over 20 people.",
      },
      {
        q: "How far ahead should I order party food?",
        a: "A day's notice for 20 to 50 people, two days for more. Smaller groups can be handled the same evening, but a weekend night fills up fast, so earlier is safer.",
      },
      {
        q: "What works best for a mixed veg and non-veg group?",
        a: "A platter of chicken wings or strips, a pan of veg momos, two or three pizzas, and a jug order of juice or mojito. That covers both sides of the table without cooking two separate menus.",
      },
    ],
    body: [
      p(
        "Ordering for one is easy. Ordering for eight is where people either over-order by half or end up short, and the counter gets asked the same question most weeks: how much is enough?",
      ),

      h2("Start with the family combos"),
      p(
        "They exist for this. Family Combo 1 is ₹599 — six crispy chicken, a large chicken popcorn and three dips. Family Combo 2 is ₹899 — eight crispy chicken, a large popcorn, two burgers and two dips. The second one feeds a table of five or six who are actually hungry; the first suits three or four.",
      ),
      p(
        "For a bigger group, two of the ₹899 is a better order than anything assembled piece by piece, and it is less for the kitchen to get wrong.",
      ),

      h2("Roughly, per head"),
      list([
        "A snack between conversations — one combo between two",
        "An actual meal — a burger or a wrap each, plus fries to share",
        "A proper spread — two pieces of chicken a head, one shared popcorn per four",
        "Always one dip per two people. Nobody shares a dip three ways happily.",
      ]),

      h2("Feeding people who do not eat chicken"),
      p(
        "Most of this board is vegetarian, so it is not a problem: a couple of veg pizzas from ₹129, paneer momos, cheese corn nuggets and a jug's worth of fresh juice will sit beside the chicken without anybody feeling catered-to as an afterthought.",
      ),

      h2("Getting it there warm"),
      p(
        `Everything fried is cooked after you order, so a large order takes longer than a small one — tell the counter the time you want it and they will work back from that rather than start when the message lands. Delivery is ₹${ORDERING.deliveryFee} however far it goes, which on an order this size is the smallest number on the bill.`,
      ),
      quote(
        "If it is going further than the town, order the momos steamed and the chicken plain. Sauce and crisp both travel badly; everything else is fine.",
      ),
      p(
        `Ordering is the same as any other order — put it in the cart, share the pin, and it reaches the cafe's WhatsApp where somebody can ring you back if the numbers look wrong. Or call ${CAFE.phone}.`,
      ),
    ],
  },

  {
    slug: "pizza-in-arani",
    title: "Pizza in Arani: thirteen on the board, six of them veg",
    seoTitle: "Pizza in Arani, 13 baked to order",
    description:
      "Where to eat pizza in Arani. Thirteen at Twin's Golden Cafe from ₹129 — six vegetarian, seven with chicken, all baked after you order.",
    standfirst: "Baked when you ask for it, which is the only part that matters.",
    date: "2026-11-06",
    minutes: 3,
    topics: ["pizza", "Arani", "menu"],
    faq: [
      {
        q: "Where can I get pizza in Arani?",
        a: "Twin's Golden Cafe at the Old Bus Stand has 13 pizzas from ₹129 to ₹199, veg and chicken, baked after the order comes in. The Cheesy Chicken Pizza at ₹179 and the Chicken Tikka Pizza are the two that get mentioned most.",
      },
      {
        q: "How much does a pizza cost in Arani?",
        a: "At Twin's Golden Cafe, ₹129 for the plain veg ones up to ₹199 for the loaded chicken ones. Delivery adds a flat ₹99 and packing ₹10 an item.",
      },
      {
        q: "Do you deliver pizza hot?",
        a: "The pizza goes into the box straight off the stone and the box is sealed, which holds the heat for the 30 to 45 minutes an Arani delivery takes. It is still better eaten at the cafe, and most people who order a pizza twice eat the second one there.",
      },
    ],
    body: [
      p(
        "A pizza is dough, a sauce, cheese and heat, and the difference between a good one and a sad one is almost entirely the last of those. The ones here go into the oven after the order rather than before it, which is slower and is the point.",
      ),

      h2("The vegetarian side"),
      list([
        "Delight Veg — ₹129, the plain one",
        "Hot & Spicy Veg — ₹139",
        "Golden Corn — ₹139",
        "Farm Fresh Paneer — ₹149",
        "Tandoori Paneer — ₹159",
        "Village Mushroom — ₹169",
      ]),

      h2("The chicken side"),
      p(
        "Chicken tikka at ₹169 is the one most tables order. Cheesy chicken is ₹179, peri peri and makhani ₹189, and the top three — special barbecue, chicken and corn, schezwan chicken — are ₹199 each.",
      ),
      p("Extra cheese is ₹20 on any of them."),

      h2("Which to order"),
      p(
        "If you have not eaten here before, the tandoori paneer and the chicken tikka are the two that taste most like the kitchen rather than like a pizza chain — the tandoori masala is the same one the grill uses, and it comes through.",
      ),
      p(
        "If you are ordering for people who disagree about food, the corn pizza settles more arguments than anything else on the board.",
      ),

      h2("Taking it home"),
      p(
        `Pizza is one of the better travellers — fifteen or twenty minutes does it no harm. Delivery across ${CAFE.deliveryTown} is ₹${ORDERING.deliveryFee}, and the box is ₹10.`,
      ),
      p(`${CAFE.shortAddress}, open ${CAFE.hoursShort} every day.`),
    ],
  },
  {
    slug: "veg-hotel-in-arani",
    title: "Looking for a veg hotel in Arani: the honest answer",
    seoTitle: "Best veg hotel in Arani? Honestly",
    description:
      "Looking for a veg hotel in Arani? Twin's Golden Cafe is not pure veg — but 172 of its 259 dishes are. What that means at the counter, and what to ask.",
    standfirst:
      "Around here a hotel is anywhere you sit down and eat. This is what you are walking into.",
    date: "2026-11-14",
    minutes: 4,
    topics: ["vegetarian", "veg hotel", "Arani"],
    faq: [
      {
        q: "Which is a good veg hotel in Arani?",
        a: "Twin's Golden Cafe is not a veg-only hotel, but it carries 172 vegetarian dishes — more than most pure-veg places in Arani have on the board. It is at the Old Bus Stand, open daily 9 AM to 10:30 PM.",
      },
      {
        q: "Is there a pure vegetarian restaurant in Arani?",
        a: "There are the traditional mess and tiffin places around the bus stand for a full veg meal. For veg snacks, burgers, momos, pizza, juice and dessert in one place, Twin's Golden Cafe has the longer veg list.",
      },
      {
        q: "Do you serve vegetarian breakfast?",
        a: "The cafe opens at 9 AM with the bread omelette counter, the juice counter and the waffle list rather than idli-dosa. For a full South Indian veg breakfast, the mess places near the bus stand open earlier.",
      },
    ],
    body: [
      p(
        "Nobody in Arani searches for a restaurant. They search for a hotel, because that is what the word means here — the place you sit down, the place you send somebody to pick up dinner, the place with a board outside. So: is this one a veg hotel?",
      ),

      h2("The honest answer is no"),
      p(
        "Twin's Golden Cafe is not a pure vegetarian hotel, and saying otherwise to catch a search would be a poor way to start. The fryer runs chicken all evening. That is what the cafe is known for and it is not going to be hidden on its own website.",
      ),
      p(
        "What is true is the number underneath it. Of the 259 dishes on the board, 172 are vegetarian — roughly two in every three. That is not a short list bolted on to the back of a chicken menu, and it is the reason a vegetarian family can eat here without anybody settling for the one thing they are allowed.",
      ),

      h2("What that means standing at the counter"),
      p(
        "Every vegetarian dish carries a green dot on the menu, printed and on the website both. On the website there is a switch at the top of the menu that hides everything else, so the whole board becomes a vegetarian one in a single tap — useful when you are ordering for people who do not want to read past the chicken.",
      ),
      p(
        "If it matters to you how the food is cooked rather than only what is in it, ask at the counter. It is a fair question, it gets a straight answer, and it is better asked before the order than after it.",
      ),

      h2("Ordering for a vegetarian table"),
      p(
        "The pizzas are the easiest place to start — six of the thirteen are vegetarian, from ₹129, and the tandoori paneer tastes of the grill rather than of a pizza chain. Add paneer or corn momos, steamed or fried. Cheese corn nuggets and peri peri fries cover the fryer. Then a kunafa or a waffle, both entirely vegetarian lists, and the seventeen fresh juices from ₹30.",
      ),
      p(
        "That is a full table for five or six people without one chicken dish on it, which is not something every hotel in town can lay out.",
      ),

      quote(
        "Two thirds of a board is not a concession. It is most of the menu, and it was built that way rather than left over.",
      ),

      h2("Sitting down, or not"),
      p(
        `The counter is at ${CAFE.shortAddress}, open ${CAFE.hoursShort} every day of the week, including the days when half the town is not eating meat anyway. Nothing is cooked in advance, so a fried order takes the time it takes — which is the point of it.`,
      ),
      p(
        `If you would rather not sit down, the whole vegetarian side delivers across ${CAFE.deliveryTown} and the villages around it — ${CAFE.deliveryPlaces.join(", ")} — for ₹${ORDERING.deliveryFee}. Order from the menu on this site and it reaches the cafe's WhatsApp, or ring ${CAFE.phone} and say it out loud.`,
      ),

      h2("If you want pure veg and nothing else"),
      p(
        "Then this is not the hotel for you on that particular evening, and that is a reasonable thing to want. Arani has places that cook nothing but vegetarian food and they are better suited to it. Come here on the evening you want a paneer pizza, a plate of momos and a kunafa, which is most evenings.",
      ),
    ],
  },
  {
    slug: "famous-food-in-arani",
    title: "What Arani is known for, and where to eat it",
    seoTitle: "Famous food in Arani, a short guide",
    description:
      "A short guide to famous food in Arani: what the town is actually known for, what is worth crossing it for, and where the newer counters fit in.",
    standfirst: "A town of sixty thousand people with more places to eat than it has any right to.",
    date: "2026-11-26",
    minutes: 5,
    topics: ["Arani", "famous food", "local"],
    faq: [
      {
        q: "What food is Arani famous for?",
        a: "Arani is known for its bakery and tiffin places around the Old Bus Stand, and lately for the cafe food that has come up there — kunafa, Korean fried chicken, momos and fresh juice, which were not sold in the town five years ago.",
      },
      {
        q: "What is the most famous dish at Twin's Golden Cafe?",
        a: "By what guests write on Google: the momos and the momo chutney, the Chicken Tikka Pizza, the fried chicken, and the pomegranate juice at ₹80.",
      },
      {
        q: "Where do people eat in Arani in the evening?",
        a: "Around the Old Bus Stand, which is where most of the food in the town is. Twin's Golden Cafe is open until 10:30 PM every day, which is later than most of the counters there.",
      },
    ],
    body: [
      p(
        `Arani is not a place people drive to for the food, which is exactly why the food is good. Nobody here is cooking for visitors. The biryani shops, the mess kitchens and the sweet counters along Market Road and the Old Bus Stand have their regulars, and a kitchen that has to face the same hundred people every week does not get away with much.`,
      ),

      h2("What the town is genuinely known for"),
      p(
        "Arani silk comes first, and it has nothing to do with eating — but it is the reason the town has the traffic it has, and traffic is what builds a food street. The eating grew around the weaving.",
      ),
      p(
        "After that it is biryani. Several of the oldest and busiest counters in town sell almost nothing else, and on a Sunday the queues outside them are the clearest thing in Arani about what people actually want to eat.",
      ),

      h2("The mess kitchens"),
      p(
        "A mess is not a restaurant. It opens for a few hours, cooks one set of things, and shuts when they are gone. The food is cheap, it is fast, and it is the same every day on purpose. If somebody tells you they are going for lunch in Arani, this is usually what they mean.",
      ),

      h2("The sweet and snack counters"),
      p(
        "Every reasonably sized street has one, and they are busiest between four and seven in the evening — the hours between work finishing and dinner starting, which in this town is a meal of its own.",
      ),

      h2("And then the newer end"),
      p(
        `What Arani did not have until fairly recently was the other kind of eating — the kind people do sitting down with friends, ordering things to share, staying longer than it takes to finish a plate. Burgers, pizza, momos, Korean fried chicken, kunafa, waffles, cold coffee. A town this size has one or two places doing it; ten years ago it had none.`,
      ),
      p(
        `${CAFE.name} is at that end of it, at ${CAFE.shortAddress}, with 34 counters and 259 dishes, 172 of them vegetarian. It is not competing with the biryani shops and would lose if it tried. It is for the evening when nobody wants rice.`,
      ),

      quote(
        "The honest shape of eating out in Arani: mess kitchens for lunch, biryani for Sunday, the snack counters at six, and somewhere with chairs for the evening.",
      ),

      h2("If you have one evening in Arani"),
      list([
        "Lunch at a mess — whatever the board says, it will be the right thing",
        "A sweet or a snack around six, standing up, from a counter on Market Road",
        "Dinner wherever has seats and a menu longer than you need",
        "Something cold afterwards — this is a hot town for nine months of the year",
      ]),

      p(
        `Our own corner of that is the Old Bus Stand, open ${CAFE.hoursShort} every day, with delivery across ${CAFE.deliveryTown} at ₹${ORDERING.deliveryFee}.`,
      ),
    ],
  },

  {
    slug: "non-veg-hotel-in-arani",
    title: "Looking for a non-veg hotel in Arani: what is actually on the board",
    seoTitle: "Best non-veg hotel in Arani?",
    description:
      "Looking for a non-veg hotel in Arani? Eighty-seven chicken dishes at Twin's Golden Cafe — fried, Korean, momos, burgers, pizza — and what each costs.",
    standfirst:
      "Not a biryani shop, and not pretending to be one. This is the other kind of chicken.",
    date: "2026-11-26",
    minutes: 4,
    topics: ["chicken", "non-veg", "Arani"],
    faq: [
      {
        q: "Which is a good non-veg hotel in Arani?",
        a: "For fried chicken, wings, strips, chicken momos, chicken pizza and burgers, Twin's Golden Cafe at the Old Bus Stand has 16 kinds of strips and 16 of wings alone. For a non-veg rice meal, the biryani and mess places in the town do that better.",
      },
      {
        q: "How much is chicken at Twin's Golden Cafe?",
        a: "Popcorn chicken from ₹89, strips from ₹99, wings from ₹119, loaded fries from ₹129, chicken burgers from ₹129 and the Korean items from ₹159. The large platters go up to ₹319.",
      },
      {
        q: "Is the chicken fresh or frozen?",
        a: "Fresh chicken, cut and marinated in the kitchen, fried after the order comes in. Nothing is fried in the morning and held under a lamp, which is why a wings order takes a few minutes longer at a busy hour.",
      },
    ],
    body: [
      p(
        "Ask for a non-veg hotel in Arani and most people will point you at biryani, which is the right answer most of the time. This is about the evening it is not — when what you want is chicken fried to order, sauced by hand, eaten with your fingers off a tray.",
      ),

      h2("The fried chicken counter"),
      p(
        "A Crispy Drumstick is ₹89 for one piece and ₹159 for two. Four pieces is ₹309, six is ₹489, eight is ₹619. Every piece goes into the oil after you order rather than sitting under a lamp, which is the whole reason it is worth the fifteen minutes.",
      ),

      h2("The Korean counter"),
      p(
        "The same chicken, fried twice and tossed in a glaze by hand. Original gochujang is ₹159, the hotter Dragon ₹169, teriyaki ₹179, and malai or smoked barbecue ₹189. The second fry is what keeps it crisp under the sauce — it is not a shortcut anybody takes by accident.",
      ),

      h2("Momos, burgers, pizza"),
      list([
        "Six chicken momo fillings, steamed or fried — tikka, peri peri, cheese, barbecue, schezwan and the chicken pizza momo",
        "Chicken burgers from the grill, plain through to cheesy and peri peri",
        "Seven of the thirteen pizzas carry chicken, from tikka at ₹169 to schezwan at ₹199",
        "Chicken wraps, popcorn chicken, wings",
      ]),

      h2("Feeding more than yourself"),
      p(
        "Family Combo 1 is ₹599 — six crispy chicken, a large popcorn and three dips. Family Combo 2 is ₹899, which adds two burgers and more chicken. Either one is a better order than the same food assembled piece by piece, and there is less for the kitchen to get wrong.",
      ),

      h2("Being straight about it"),
      p(
        `This is not a biryani shop, and on the evening you want biryani, Arani has better answers than this one. What it has instead is 87 chicken dishes cooked to order, a counter that stays open until ${CAFE.closesLabel}, and somewhere to sit while it is made.`,
      ),
      p(
        `${CAFE.shortAddress}. Order from the menu on this site and it reaches the kitchen on WhatsApp, or ring ${CAFE.phone}. Delivery across ${CAFE.deliveryTown} is ₹${ORDERING.deliveryFee}.`,
      ),
    ],
  },

  {
    slug: "places-to-eat-near-old-bus-stand-arani",
    title: "Eating near the Old Bus Stand in Arani",
    seoTitle: "Places to eat near Arani Old Bus Stand",
    description:
      "Places to eat near the Old Bus Stand in Arani — what is open when, what a quick stop costs, and where to sit down if you have longer than ten minutes.",
    standfirst:
      "The busiest few hundred metres in town, and the easiest place to eat badly if you are in a hurry.",
    date: "2026-11-26",
    minutes: 4,
    topics: ["Old Bus Stand", "Arani", "where to eat"],
    faq: [
      {
        q: "Where can I eat near the Old Bus Stand in Arani?",
        a: "The Old Bus Stand is the food centre of Arani — bakeries, tiffin counters, biryani shops and cafes within a few minutes' walk. Twin's Golden Cafe is at 251, Market Rd, Arani Palayam, right by the stand.",
      },
      {
        q: "Is there a cafe to sit in near the bus stand?",
        a: "Twin's Golden Cafe is a sit-down cafe at the stand, open daily 9 AM to 10:30 PM, which is useful if you are waiting for a bus or meeting somebody there.",
      },
      {
        q: "What is open late near the Arani bus stand?",
        a: "Twin's Golden Cafe serves until 10:30 PM every day. Most of the tiffin counters around the stand close earlier, so the late option is the cafe food.",
      },
    ],
    body: [
      p(
        "The Old Bus Stand is where most people in Arani pass through rather than stop, which is why the eating around it splits so cleanly into two kinds: things you can hold in one hand, and places with chairs.",
      ),

      h2("If you have ten minutes"),
      p(
        "Market Road has the snack counters, and between four and seven in the evening they are the busiest thing in the area. Standing up, paid in cash, finished before the bus. Nothing on this list needs recommending — whichever has the queue is the one.",
      ),

      h2("If you have half an hour"),
      p(
        `There are places to sit, and this is one of them — ${CAFE.name}, at ${CAFE.shortAddress}, a minute from the stand itself. Fried chicken, burgers, pizza, momos, waffles, juices: 259 dishes across 34 counters, 172 of them vegetarian, from ₹30 to ₹899.`,
      ),
      p(
        `Everything fried is cooked after the order rather than kept warm, so a plate takes the time it takes. If you are catching something, say so at the counter and they will tell you honestly whether it fits.`,
      ),

      h2("What a stop actually costs"),
      list([
        "A juice or a lemon soda — ₹30 to ₹50",
        "A waffle or a bun with palkhova — ₹30 to ₹149",
        "A plate of momos — ₹89 to ₹149",
        "A pizza — from ₹129",
        "Fried chicken for one — ₹89 to ₹159",
      ]),

      h2("Later in the evening"),
      p(
        `Much of the area quietens down after nine. We stay open until ${CAFE.closesLabel}, every day, which on a weeknight makes it one of the few places near the stand still cooking.`,
      ),

      h2("Not going there at all"),
      p(
        `Delivery covers ${CAFE.deliveryTown} and the villages around it — ${CAFE.deliveryPlaces.join(", ")} — for ₹${ORDERING.deliveryFee}. Order from the menu on this site and it reaches the cafe's WhatsApp, or ring ${CAFE.phone}.`,
      ),
    ],
  },
  {
    slug: "bread-omelette-in-arani",
    title: "Bread omelette in Arani: four of them, from ₹79",
    seoTitle: "Bread omelette in Arani, from ₹79",
    description:
      "Looking for a bread omelette near you in Arani? Four at Twin's Golden Cafe — butter ₹79, cheese ₹89, paneer ₹99, chicken ₹129. Open 9 AM to 10:30 PM.",
    standfirst: "The cheapest hot thing worth eating, and the one most places get lazy about.",
    date: "2026-11-27",
    minutes: 3,
    topics: ["bread omelette", "breakfast", "Arani"],
    faq: [
      {
        q: "Where can I get bread omelette in Arani?",
        a: "Twin's Golden Cafe at the Old Bus Stand does four kinds, ₹79 to ₹129 — the butter bread omelette at ₹79 upward, made on the pan after you order it.",
      },
      {
        q: "How much does a bread omelette cost?",
        a: "₹79 for the butter one and up to ₹129 for the loaded versions with cheese and masala. It is the cheapest filling thing on the board.",
      },
      {
        q: "Is bread omelette available all day?",
        a: "Yes, from 9 AM to 10:30 PM, not only at breakfast. It is the order most people make at opening time and again late in the evening.",
      },
    ],
    body: [
      p(
        "Bread omelette is the dish nobody plans. You want something hot, you want it now, and you want it to cost less than a hundred rupees. It is also the dish most easily ruined — rubbery egg, cold bread, no seasoning — because nobody is watching.",
      ),

      h2("The four on the board"),
      list([
        "Butter Bread Omelette — ₹79",
        "Cheese Bread Omelette — ₹89",
        "Paneer Bread Omelette — ₹99",
        "Chicken Bread Omelette — ₹129",
      ]),
      p(
        "Each one is made when you order it. The egg goes on the tawa, the bread goes on after, and it leaves the counter hot — which is the entire difference between a good bread omelette and the one you regret.",
      ),

      h2("Which to order"),
      p(
        "Butter is the original and still the one to judge a kitchen by: nothing to hide behind. Cheese is the one most people come back for. Paneer makes it a meal rather than a snack, and the chicken one at ₹129 is genuinely a small dinner.",
      ),

      h2("When"),
      p(
        `Open ${CAFE.hoursShort}, every day. It is as good at ten in the morning as at ten at night, and it is one of the few things on a 259-dish board that takes under ten minutes.`,
      ),

      h2("Eating it somewhere else"),
      p(
        `A bread omelette travels about as well as anything fried does, which is to say: order it when you are close. Delivery across ${CAFE.deliveryTown} is ₹${ORDERING.deliveryFee} — but at ₹79 you are better off walking to ${CAFE.shortAddress} and eating it standing up.`,
      ),
      p(`Or ring ${CAFE.phone} and it will be ready when you get there.`),
    ],
  },

  {
    slug: "burgers-in-arani",
    title: "Burgers in Arani: seventeen of them, eight without chicken",
    seoTitle: "Burgers in Arani, 17 from ₹89",
    description:
      "Where to eat a burger in Arani. Seventeen at Twin's Golden Cafe from ₹89 — eight vegetarian, nine with chicken, mutton or fish. Grilled to order.",
    standfirst: "Built when you ask for it, which is most of the argument.",
    date: "2026-11-27",
    minutes: 3,
    topics: ["burgers", "Arani", "menu"],
    faq: [
      {
        q: "Where can I get a good burger in Arani?",
        a: "Twin's Golden Cafe has 29 burgers in all — veg from ₹89, non-veg from ₹119 and the chicken range from ₹129 to ₹199. The Chicken Tandoori Burger at ₹149 is the one guests name most often on Google.",
      },
      {
        q: "How much is a burger in Arani?",
        a: "₹89 for the plain veg one, ₹129 to ₹199 for the chicken ones. A burger with fries and a drink works out cheaper as one of the combos, which start at ₹169.",
      },
      {
        q: "Is the patty made fresh?",
        a: "The chicken patties are marinated and cooked in the kitchen when the order comes in, not reheated. That is why the burger takes a few minutes rather than coming over the counter straight away.",
      },
    ],
    body: [
      p(
        "A burger is bread, a patty and whatever holds them together, and the thing that separates a good one from a sad one is whether it was assembled before or after you asked. These go together after.",
      ),

      h2("The vegetarian eight"),
      list([
        "Veg Bliss — ₹89, the plain one",
        "Double Cheese — ₹99",
        "Tandoori Paneer — ₹99",
        "Pinko Veg — ₹109",
        "Double Tower and Minto Veg — ₹119",
        "Pizza Blast — ₹129",
        "Cheese Shot — ₹149",
      ]),

      h2("The rest"),
      p(
        "Classic chicken mayo is ₹119 and is where most tables start. Sweeto chicken and the mutton burger are ₹129, mint chicken ₹139, tandoori and the hot-spicy chicken ₹149. The fish burger and the pizza burger are ₹179, and the double mix at ₹199 is the one nobody finishes alone.",
      ),

      h2("Which to order first"),
      p(
        "The tandoori paneer and the chicken tandoori are the two that taste of this kitchen rather than of a burger chain — the same masala the grill uses, and it comes through. If you want the heavy one, Cheese Shot.",
      ),

      h2("With it"),
      p(
        `French fries, peri peri fries or cheesy fries, and something cold. Seventeen fresh juices start at ₹30. Delivery is ₹${ORDERING.deliveryFee} wherever it goes.`,
      ),
      p(`${CAFE.shortAddress}, open ${CAFE.hoursShort} every day.`),
    ],
  },

  {
    slug: "fresh-juice-in-arani",
    title: "Fresh juice in Arani: seventeen fruits, pressed when you order",
    seoTitle: "Fresh juice in Arani, from ₹30",
    description:
      "Fresh juice in Arani — seventeen fruits at Twin's Golden Cafe from ₹30, pressed when you order, nothing from a bottle. Open 9 AM to 10:30 PM daily.",
    standfirst:
      "Nine months of heat a year, and most places still hand you something from a bottle.",
    date: "2026-11-27",
    minutes: 3,
    topics: ["fresh juice", "drinks", "Arani"],
    faq: [
      {
        q: "Where can I get fresh juice in Arani?",
        a: "Twin's Golden Cafe at the Old Bus Stand presses 17 fresh juices, ₹30 to ₹100, plus detox juices, special blends, lassis, mojitos and kulukki sarbath. Nothing is poured from a bottle.",
      },
      {
        q: "How much does fresh juice cost?",
        a: "From ₹30 for the simple ones up to ₹100 for the blends. The pomegranate juice, which guests mention most on Google, is ₹80.",
      },
      {
        q: "Is sugar added to the juice?",
        a: "Only if you ask. Say no sugar at the counter or in the order note and it is pressed plain — the detox juices are made without sugar as standard.",
      },
    ],
    body: [
      p(
        "There is a difference between juice and fresh juice, and in a town this hot it is worth knowing which one you are being handed. Everything on this counter is pressed after you order it.",
      ),

      h2("From ₹30"),
      list([
        "Lemon ₹30 · Lemon soda ₹40 · Masala lemon soda ₹50",
        "Sweet lime, papaya, watermelon — ₹60",
        "Pineapple, orange, apple, grape, mango — ₹70",
        "Pomegranate, muskmelon, kiwi, fig — ₹80",
        "Dragon fruit ₹90 · Avocado ₹100",
      ]),

      h2("What to order when"),
      p(
        "Lemon in the afternoon, because nothing else works at two o'clock. Watermelon if you have been walking. Pomegranate if you are being good about it. Avocado is the one people order once out of curiosity and then keep ordering.",
      ),
      p(
        "There are five special blends and four detox juices from ₹80 as well, and the kulukki sarbath at ₹40, which is not a juice and is not trying to be.",
      ),

      h2("All of it vegetarian, all of it cold"),
      p(
        `Every juice on the board is vegetarian, which on a 259-dish menu where 172 dishes are, is not surprising — but it is worth saying for anybody deciding where a mixed group can stop.`,
      ),

      h2("Where"),
      p(
        `${CAFE.shortAddress}, open ${CAFE.hoursShort} every day. Juice is the one thing better had standing at the counter than delivered, but if you are ordering food anyway, add one — the ₹${ORDERING.deliveryFee} ride costs the same either way.`,
      ),
    ],
  },
  {
    slug: "best-restaurant-in-arani",
    title: "The best restaurant in Arani: how to actually pick one",
    seoTitle: "Best restaurant in Arani, honestly",
    description:
      "Best restaurant in Arani? There is no single answer — there is a right answer per meal. What to judge, which Arani food shop does what, and where we fit.",
    standfirst:
      "Nobody can tell you the best restaurant in a town. They can tell you what to look at before you sit down.",
    date: "2026-12-19",
    minutes: 5,
    topics: ["best restaurant", "Arani", "where to eat"],
    faq: [
      {
        q: "Which is the best restaurant in Arani?",
        a: "It depends on the meal. For biryani, the biryani shops near the bus stand. For a full South Indian meal, the mess and tiffin places. For cafe food — burgers, pizza, momos, fried chicken, juice, kunafa — Twin's Golden Cafe at the Old Bus Stand has the longest board in the town, 259 dishes of which 172 are vegetarian.",
      },
      {
        q: "What is the best hotel in Arani for a family?",
        a: "Look for three things: somewhere to actually sit, a vegetarian list long enough that nobody is left ordering a side, and hours that cover a late evening. Twin's Golden Cafe is a sit-down cafe with 172 vegetarian dishes, open daily 9 AM to 10:30 PM.",
      },
      {
        q: "How do I judge a food shop in Arani before ordering?",
        a: "Is it cooked after you order it, or kept warm under a lamp? Are the prices printed where you can see them? Can you see the kitchen? Does the place still look like this at 9 PM? Four questions, and they sort most of the town in a minute.",
      },
    ],
    body: [
      p(
        "Somebody asks this every week, and the honest answer is that it is the wrong question. Arani is not a town with one best restaurant. It is a town with a biryani answer, a tiffin answer, a bakery answer and a cafe answer, and the right one changes with what you are hungry for and what time it is.",
      ),
      p(
        "What can be answered is how to tell a good one from a bad one before you have sat down and ordered. Four things do most of the work.",
      ),

      h2("Is it cooked after you order it?"),
      p(
        "The single biggest difference between two food shops in Arani at the same price. A tray of fried chicken made at six and sold at nine is a different thing from the same chicken fried when you ask. You can usually tell by the wait: if it comes over the counter immediately, it was already made.",
      ),
      p(
        "This is why a good kitchen is sometimes slower, and why being told a wings order will take fifteen minutes is a better sign than being handed it in two.",
      ),

      h2("Are the prices where you can see them?"),
      p(
        "A board with prices on it, or a menu card with prices on it — not a place where you ask and are told. It sounds small and it is not: it is the clearest signal of whether the shop expects you back.",
      ),

      h2("Can you see where the food is made?"),
      p(
        "Arani has plenty of counters where the cooking happens in the open and plenty where it does not. Neither is automatically better, but a kitchen the owner is happy for you to look at is a kitchen somebody is watching.",
      ),

      h2("Does it still look like this late?"),
      p(
        "Most of Arani's food closes earlier than people expect. A place that is as clean, as staffed and as fully stocked at nine as it was at noon is run by somebody who means it. A good deal of the town is not, which is why where to eat at ten at night has far fewer answers than where to eat at lunch.",
      ),

      h2("What Arani is actually good at"),
      list([
        "Biryani — the biryani shops around the bus stand, and this is not a close contest",
        "A full meal — the mess and tiffin places, which open earlier than anything else",
        "Bakery and evening snacks — the bakeries along the main road",
        "Cafe food — burgers, pizza, momos, fried chicken, sandwiches, waffles, kunafa, pressed juice",
      ]),
      p(
        "The last one is new. Five years ago Arani had almost none of it, and most of the special food the town is now known for outside it — Korean fried chicken, kunafa, momos — was not sold here at all.",
      ),

      h2("Where we fit, and where we do not"),
      p(
        "Twin's Golden Cafe is the cafe answer. 259 dishes, 172 of them vegetarian, cooked after the order comes in, prices printed on the board, and somewhere to sit while it is made. For a family that needs a long vegetarian list and a late evening, that is a good night out.",
      ),
      p(
        "It is not the biryani answer and it is not the tiffin answer, and on the night you want either of those, somewhere else in Arani will do it better. We would rather say so than pretend otherwise — a place that claims to be best at everything is usually telling you it has not thought about it.",
      ),
      quote(
        "The best restaurant in Arani is the one that matches tonight. Ours is good at one kind of tonight.",
      ),

      h2("If you want to decide for yourself"),
      p(
        "The whole board is on this website with every price on it, so you can judge before you travel — and the counter is at the Old Bus Stand if you would rather look first.",
      ),
    ],
  },
  {
    slug: "waffles-in-arani",
    title: "Waffles in Arani: nineteen of them, pressed to order",
    seoTitle: "Waffles in Arani, ₹89 to ₹149",
    description:
      "Where to get waffles in Arani — nineteen at Twin's Golden Cafe, Old Bus Stand, ₹89 to ₹149. All nineteen vegetarian, pressed after you order. Open 9 AM to 10:30 PM.",
    standfirst: "Nineteen is more than most cities manage. Here is how to read the board.",
    date: "2026-12-23",
    minutes: 4,
    topics: ["waffles", "dessert", "Arani"],
    faq: [
      {
        q: "Where can I get waffles in Arani?",
        a: "Twin's Golden Cafe at the Old Bus Stand has nineteen on the board, ₹89 to ₹149, pressed on the iron after you order rather than kept warm.",
      },
      {
        q: "How much does a waffle cost in Arani?",
        a: "₹89 for butter honey, ₹99 to ₹129 for the chocolate ones, and ₹149 at the top for the dry fruit and the five ice-cream waffles.",
      },
      {
        q: "Are the waffles vegetarian?",
        a: "All nineteen are. There is no egg-wash or gelatin anywhere on the waffle board.",
      },
    ],
    body: [
      p(
        "A waffle is a batter, an iron and ninety seconds. What separates one worth ₹149 from one worth nothing is whether it was pressed when you asked for it or an hour earlier and left under a lamp — because a waffle goes soft faster than almost anything else a kitchen makes.",
      ),
      p(
        "There are nineteen on the board here, which is a strange number for a town this size, and it is worth knowing how they divide before you stand in front of the list.",
      ),

      h2("The four that are really just a good waffle"),
      list([
        "Butter Honey — ₹89",
        "Milk Choco Waffles — ₹99",
        "Red Velvet Waffle — ₹99",
        "Double Chocolate — ₹99",
      ]),
      p(
        "Start here if you have not had one before. Butter honey at ₹89 is the plainest thing on the board and the only honest test of the batter — nothing poured over it to hide behind.",
      ),

      h2("The chocolate ladder"),
      list([
        "Triple Chocolate — ₹119",
        "Brownie Overloaded — ₹119",
        "Kitkat Magic — ₹119",
        "Oreo Blast — ₹129",
        "Nutella Hazelnut — ₹129",
        "Belgium Chocolate Waffle — ₹129",
        "Nutella Oreo — ₹139",
        "Nutella Kitkat — ₹149",
      ]),
      p(
        "Each step up the ladder is a different chocolate rather than more of the same one. Belgium at ₹129 is the darkest; Kitkat Magic is the one children ask for by name.",
      ),

      h2("The biscuit ones"),
      list([
        "Lotus Bissoff Waffle — ₹139",
        "Bissoff and White Chocolate — ₹149",
        "Dry Fruit — ₹149",
      ]),
      p(
        "Biscoff is caramel and cinnamon rather than cocoa, so it is the one to order if chocolate is not what you came for.",
      ),

      h2("The five that are not really waffles"),
      list([
        "Choco Ice-Wich — ₹149",
        "Butterscotch Ice-Wich — ₹149",
        "Vanilla Ice-Wich — ₹149",
        "Coffee Ice-Wich — ₹149",
      ]),
      p(
        "An Ice-Wich is a scoop pressed between two halves of a hot waffle — closer to an ice cream sandwich than to a dessert you eat with a fork. They are the most ordered thing on the board in April and the least in December, which tells you exactly what they are for.",
      ),

      h2("Vegetarian, all of them"),
      p(
        "Every one of the nineteen is vegetarian. That is worth saying plainly because a waffle batter is one of the places egg usually turns up without being mentioned.",
      ),

      h2("Eating one somewhere else"),
      p(
        `A waffle is the worst thing on a 259-dish board to send across town — it is crisp for about four minutes. Delivery across ${CAFE.deliveryTown} is ₹${ORDERING.deliveryFee}, and it will still taste good, but it will not be the same thing. ${CAFE.shortAddress} is where it is at its best, straight off the iron.`,
      ),
      p(`Open ${CAFE.hoursShort} every day. Ring ${CAFE.phone} if you want one waiting.`),
    ],
  },
  {
    slug: "milkshakes-in-arani",
    title: "Milkshakes in Arani: fifteen, and almost all one price",
    seoTitle: "Milkshakes in Arani, ₹119 to ₹139",
    description:
      "Fifteen milkshakes at Twin's Golden Cafe, Old Bus Stand, Arani — ₹119 to ₹139, thirteen of them at the same ₹139. All vegetarian, blended to order. Open 9 AM to 10:30 PM.",
    standfirst: "When thirteen of fifteen cost the same, price stops being the question.",
    date: "2026-12-23",
    minutes: 3,
    topics: ["milkshake", "drinks", "Arani"],
    faq: [
      {
        q: "Where can I get a milkshake in Arani?",
        a: "Twin's Golden Cafe at the Old Bus Stand blends fifteen, ₹119 to ₹139, made when you order rather than poured from a jug.",
      },
      {
        q: "How much is a milkshake in Arani?",
        a: "₹119 for vanilla, ₹129 for strawberry, and ₹139 for the other thirteen — including Oreo, Kit Kat, brownie and cold coffee.",
      },
      {
        q: "Is cold coffee on the milkshake list?",
        a: "Yes, at ₹139, the same as the rest. It is blended cold rather than brewed hot and chilled.",
      },
    ],
    body: [
      p(
        "There is a thing most places do with milkshakes that nobody admits to: they blend a batch in the morning and pour from it all day. You can tell within one sip, because a shake that has been standing separates and goes thin at the top.",
      ),
      p(
        "Fifteen on the board here, blended per glass. The useful fact about them is the pricing: vanilla is ₹119, strawberry is ₹129, and every other one is ₹139. Which means the only question worth asking is what you feel like, not what you can afford.",
      ),

      h2("The whole list"),
      list([
        "Vanilla Milkshake — ₹119",
        "Strawberry Milkshake — ₹129",
        "Pistachio Milkshake — ₹139",
        "Chocolate Milkshake — ₹139",
        "Mango Mad Milkshake — ₹139",
        "Butterscotch Milkshake — ₹139",
        "Caramel Milkshake — ₹139",
        "Blueberry Delight Milkshake — ₹139",
        "Oreo Milkshake — ₹139",
        "Kit Kat Milkshake — ₹139",
        "Brownie Milkshake — ₹139",
        "Beligian Choco Milkshake — ₹139",
        "Black Curranto Milkshake — ₹139",
        "Oreo Blast Brownie Milkshake — ₹139",
        "Cold Coffee — ₹139",
      ]),

      h2("Which one, honestly"),
      p(
        "Oreo is the one that outsells the rest and it is not close. Brownie is the heaviest — order it instead of a dessert, not alongside one. Mango Mad is seasonal in flavour even if it is on the board all year, and it is the only one on the list that tastes like Tamil Nadu rather than like a chain.",
      ),
      p(
        "Vanilla at ₹119 is the cheapest and the hardest to get right, which is why it is a fair test of a counter.",
      ),

      h2("All fifteen are vegetarian"),
      p(
        "Milk, ice cream, flavour. No gelatin in any of them, which is not true of every shake sold under the same names elsewhere.",
      ),

      h2("Taking one away"),
      p(
        `A shake travels better than almost anything fried, so this is one of the few things worth ordering to the house. Delivery across ${CAFE.deliveryTown} is ₹${ORDERING.deliveryFee}. Order two or three at once and the delivery stops mattering.`,
      ),
      p(`Open ${CAFE.hoursShort}. ${CAFE.shortAddress}, or ring ${CAFE.phone}.`),
    ],
  },
  {
    slug: "falooda-in-arani",
    title: "Falooda in Arani: twelve, nine of them at one price",
    seoTitle: "Falooda in Arani, ₹119 flat",
    description:
      "Twelve faloodas at Twin's Golden Cafe, Old Bus Stand, Arani — nine at a flat ₹119 and three premium at ₹149. All vegetarian, layered to order. Open 9 AM to 10:30 PM.",
    standfirst: "A flat price across nine flavours, which is either confidence or laziness. Here it is the first.",
    date: "2026-12-23",
    minutes: 3,
    topics: ["falooda", "dessert", "Arani"],
    faq: [
      {
        q: "Where can I get falooda in Arani?",
        a: "Twin's Golden Cafe at the Old Bus Stand layers twelve kinds — nine at ₹119 and three premium at ₹149 — built in the glass when you order.",
      },
      {
        q: "How much does falooda cost in Arani?",
        a: "₹119 for nine of the twelve, including royal, mango, kesar pista and butterscotch. The malai, rabdi and dry fruit ones are ₹149.",
      },
      {
        q: "What is in a falooda?",
        a: "Rose syrup or the flavour you picked, soaked basil seeds, vermicelli, chilled milk and a scoop on top. It is a drink and a dessert at the same time, and it is eaten with a spoon and a straw.",
      },
    ],
    body: [
      p(
        "Falooda is the one dessert on the board that nobody has to explain in Tamil Nadu, and the one most easily cheated: skip the soaking, skip the vermicelli, pour syrup over cold milk, call it a falooda. It takes about forty seconds and it is not the thing.",
      ),
      p(
        "Twelve here. Nine of them cost the same ₹119, which is the useful part — there is no cheap one and no dear one among those nine, so the choice is only about what you want.",
      ),

      h2("The nine at ₹119"),
      list([
        "Royal Falooda",
        "Vannilla Cashew Falooda",
        "Strawberry Falooda",
        "Mix Icecream Falooda",
        "Mango Falooda",
        "Choco Cream Falooda",
        "Kesar Pista Falooda",
        "Blackcurrant Falooda",
        "Butterscotch Falooda",
      ]),
      p(
        "Royal is the standard and the one to order first. Kesar pista is the one that tastes most like the thing your grandmother would recognise. Choco cream is the one children pick, and it is the furthest from a falooda on the list.",
      ),

      h2("The premium three at ₹149"),
      list([
        "Malai Falooda — ₹149",
        "Rabdi Falooda — ₹149",
        "Dry Fruit Falooda — ₹149",
      ]),
      p(
        "Thirty rupees buys a thicker base — reduced milk rather than plain — and these three eat more like a dessert and less like a drink. Rabdi is the heaviest thing in the glass on the whole board.",
      ),

      h2("All twelve are vegetarian"),
      p("Nothing in a falooda here needs a warning. Milk, ice cream, seeds, syrup, nuts."),

      h2("Ordering it to the house"),
      p(
        `Falooda is layered in the glass and it does not want to be carried far — the layers go to one thing on the way. ${CAFE.deliveryTown} delivery is ₹${ORDERING.deliveryFee} and it is still good, but it arrives as a mixed drink rather than as the layers it left as.`,
      ),
      p(
        `Open ${CAFE.hoursShort}, every day, at ${CAFE.shortAddress}. ${CAFE.phone} if you want to ask what is best today.`,
      ),
    ],
  },
  {
    slug: "sandwiches-in-arani",
    title: "Sandwiches in Arani: twelve off the grill, from ₹79",
    seoTitle: "Sandwiches in Arani, from ₹79",
    description:
      "Twelve grilled sandwiches at Twin's Golden Cafe, Old Bus Stand, Arani — nine savoury from ₹79 and three sweet to ₹169. Nine of the twelve vegetarian. Open 9 AM to 10:30 PM.",
    standfirst: "Pressed, not assembled. The difference is about four minutes and the whole point.",
    date: "2026-12-23",
    minutes: 4,
    topics: ["sandwich", "snacks", "Arani"],
    faq: [
      {
        q: "Where can I get a grilled sandwich in Arani?",
        a: "Twin's Golden Cafe at the Old Bus Stand grills twelve — nine savoury from ₹79 to ₹149 and three sweet from ₹129 to ₹169 — pressed on the grill after you order.",
      },
      {
        q: "Are there vegetarian sandwiches?",
        a: "Nine of the twelve are vegetarian, including all three sweet ones. The crispy veg at ₹79 is the cheapest, and the paneer, mushroom and mint ones are ₹119 each.",
      },
      {
        q: "How much is a sandwich in Arani?",
        a: "₹79 for the crispy veg, ₹99 for chicken grill, ₹119 for the paneer and mushroom ones, ₹139 for mutton patty and ₹149 for fish fillet.",
      },
    ],
    body: [
      p(
        "A sandwich is the fastest hot thing a kitchen can make and the easiest to serve badly. Two slices, a filling, and either it goes under the grill or it does not. One comes out with the bread crisp and the inside melted; the other is lunch handed to you cold in a paper napkin.",
      ),
      p("All twelve here go under the grill. None of them is assembled and wrapped."),

      h2("The savoury nine"),
      list([
        "Crispy Veg Sandwich — ₹79",
        "Spicy Corn Sandwich — ₹89",
        "Chicken Grill Sandwich — ₹99",
        "Peri Peri Panner Sandwich — ₹119",
        "Tandoori Mushroom Sandwich — ₹119",
        "Veg Pinky Sandwich — ₹119",
        "Mint Veg Sandwich — ₹119",
        "Mutton Patty Sandwich — ₹139",
        "Fish Fillet Grill Sandwich — ₹149",
      ]),
      p(
        "Six of those nine are vegetarian. The four at ₹119 are where the board gets interesting — peri peri paneer is the hot one, tandoori mushroom is the one people are surprised by, and mint veg is the only cold-tasting thing on a grilled list.",
      ),
      p(
        "Fish fillet at ₹149 is the most expensive sandwich and the least ordered, which is usually a sign that a town has not tried it rather than that it is not good.",
      ),

      h2("The sweet three"),
      list([
        "Chocolate Grill Sandwich — ₹129",
        "Nutella Sandwich — ₹149",
        "Lotus Biscoff Sandwich — ₹169",
      ]),
      p(
        "A grilled sandwich with chocolate inside is a dessert that arrives in four minutes, which makes it the fastest sweet thing on a board that also runs to nineteen waffles and twelve faloodas. The Biscoff one at ₹169 is the most expensive sandwich of the twelve and the one worth the money.",
      ),

      h2("What to order with it"),
      p(
        "A sandwich on its own is a snack rather than a meal. Loaded fries alongside turns it into one, and so does any of the fifteen shakes — the chocolate sandwich with a cold coffee is the order the counter sees most after four in the afternoon.",
      ),

      h2("Sending one out"),
      p(
        `Grilled bread holds up better than fried food does, so a sandwich is a reasonable thing to order to the house. Delivery across ${CAFE.deliveryTown} is ₹${ORDERING.deliveryFee}.`,
      ),
      p(`Open ${CAFE.hoursShort} at ${CAFE.shortAddress}. ${CAFE.phone} to order ahead.`),
    ],
  },
  {
    slug: "pasta-in-arani",
    title: "Pasta in Arani: seven, red, white and schezwan",
    seoTitle: "Pasta in Arani, ₹99 to ₹149",
    description:
      "Seven pastas at Twin's Golden Cafe, Old Bus Stand, Arani — red, white and schezwan sauce, ₹99 to ₹149, six of the seven vegetarian. Cooked to order. Open 9 AM to 10:30 PM.",
    standfirst: "Three sauces, seven plates, and one of them is not pretending to be Italian.",
    date: "2026-12-23",
    minutes: 3,
    topics: ["pasta", "vegetarian food", "Arani"],
    faq: [
      {
        q: "Where can I get pasta in Arani?",
        a: "Twin's Golden Cafe at the Old Bus Stand does seven — red sauce, white sauce and schezwan — from ₹99 to ₹149, cooked after you order.",
      },
      {
        q: "Is there vegetarian pasta in Arani?",
        a: "Six of the seven are vegetarian. Only the chicken pasta at ₹139 is not, so the red, white, schezwan, corn, paneer and cheese-loaded ones are all veg.",
      },
      {
        q: "How much does pasta cost in Arani?",
        a: "₹99 for the red sauce, ₹109 for white and schezwan, ₹119 for corn, ₹129 for paneer, ₹139 for chicken and ₹149 for the cheese-loaded one.",
      },
    ],
    body: [
      p(
        "Pasta in a small town is usually one sauce wearing different hats. Seven names on the board, one pot of red sauce behind it, and whatever is stirred in at the end becomes the dish.",
      ),
      p("There are three sauces here, which is the only number that matters."),

      h2("The seven"),
      list([
        "Red Sauce Pasta — ₹99",
        "White Sauce Pasta — ₹109",
        "Schezwan Pasta — ₹109",
        "Corn Pasta — ₹119",
        "Paneer Pasta — ₹129",
        "Chicken Pasta — ₹139",
        "Cheese Loaded Pasta — ₹149",
      ]),

      h2("Which sauce"),
      p(
        "Red is tomato and herbs and it is the plate to judge the kitchen on, because there is nothing in it to hide behind. White is cream and it is the heaviest of the three. Schezwan is the one that is not pretending to be Italian at all — it is a Tamil Nadu plate and it is the one most people here actually want.",
      ),
      p(
        "Corn, paneer, chicken and cheese-loaded are each built on one of those three, so decide the sauce first and the topping second.",
      ),

      h2("Six of seven are vegetarian"),
      p(
        "Only the chicken pasta at ₹139 is not. For a board of 259 dishes with 172 vegetarian, pasta is one of the sections where that ratio holds up rather than collapsing.",
      ),

      h2("It travels"),
      p(
        `Pasta is one of the better things to send out — it does not go soggy the way fried food does, and it is still hot after a ride across town. Delivery across ${CAFE.deliveryTown} is ₹${ORDERING.deliveryFee}.`,
      ),
      p(
        `Open ${CAFE.hoursShort} at ${CAFE.shortAddress}, or ring ${CAFE.phone} and it will be on the pan by the time you arrive.`,
      ),
    ],
  },
  {
    slug: "family-dinner-in-arani",
    title: "Taking the family out to eat in Arani",
    seoTitle: "Best place for family dinner in Arani",
    description:
      "Where to take the family to eat in Arani — Twin's Golden Cafe at the Old Bus Stand, 259 dishes with 172 vegetarian, family trays at ₹599 and ₹899. Open 9 AM to 10:30 PM.",
    standfirst: "Four people, four different ideas of dinner, one table. The honest way to solve it.",
    date: "2026-12-23",
    minutes: 5,
    topics: ["family", "best restaurant", "Arani"],
    faq: [
      {
        q: "Where can I take my family to eat in Arani?",
        a: "Twin's Golden Cafe at the Old Bus Stand runs 34 counters and 259 dishes, 172 of them vegetarian, so a table with different tastes can all order from one board. Family trays are ₹599 and ₹899.",
      },
      {
        q: "How much does dinner for four cost in Arani?",
        a: "The ₹899 Family Combo 2 feeds four comfortably. Ordering separately, four mains and four drinks comes to roughly ₹700 to ₹1,000 depending on what is picked.",
      },
      {
        q: "Is there enough vegetarian food for a mixed family?",
        a: "172 of the 259 dishes are vegetarian — including every one of the nineteen waffles, fifteen shakes and twelve faloodas — so a vegetarian at the table is not reduced to two choices.",
      },
    ],
    body: [
      p(
        "The problem with taking a family out in a small town is never the food. It is that one person wants biryani, one wants something fried, one will not eat meat, and the youngest will eat nothing that is not sweet. Most places solve three of those four.",
      ),

      h2("Why a long board helps"),
      p(
        "259 dishes across 34 counters sounds like showing off, and in most places it is. Here it does one useful thing: everybody at a table of four or six orders what they actually wanted, off the same list, and it arrives together.",
      ),
      p(
        "172 of those 259 are vegetarian. That matters at a family table more than anywhere else, because the vegetarian is usually the person handed a menu with two things on it.",
      ),

      h2("The trays, if you would rather not decide"),
      list([
        "Snack Combo — ₹169",
        "Burger Combo — ₹219",
        "Wrap Combo — ₹219",
        "Chicken Lover Combo — ₹229",
        "Wings Combo — ₹239",
        "Premium Burger Combo — ₹249",
        "Family Combo 1 — ₹599",
        "Family Combo 2 — ₹899",
      ]),
      p(
        "The two family trays are the ones to look at. ₹599 covers three people without anybody going short; ₹899 covers four and usually leaves something on the table. Ordered item by item the same food costs about the same — the tray saves the argument, not the money.",
      ),

      h2("The part that decides it for children"),
      p(
        "Nineteen waffles, fifteen milkshakes, twelve faloodas, and all of them vegetarian. A child who has eaten badly all evening will finish an Ice-Wich, and a table that ends well is remembered as a table that went well.",
      ),

      h2("Timing"),
      p(
        `Open ${CAFE.hoursShort}, every day. Between seven and nine in the evening is the busiest stretch, so a family of six is better off at half past six or after nine — or ring ${CAFE.phone} ahead and the order starts before you sit down.`,
      ),

      h2("Or eat at home"),
      p(
        `The two family trays are the most ordered things on the delivery list for the obvious reason. Delivery across ${CAFE.deliveryTown} is ₹${ORDERING.deliveryFee} wherever you are in it.`,
      ),
      p(`${CAFE.shortAddress}. ${CAFE.phone}.`),
    ],
  },
];

/** Newest first, which is the order a reader expects. */
export const postsByDate = [...posts].sort((a, b) => b.date.localeCompare(a.date));

export const findPost = (slug: string) => posts.find((x) => x.slug === slug);

/** words that say nothing about what a post is about */
const DULL = new Set([
  "the",
  "and",
  "for",
  "with",
  "from",
  "that",
  "what",
  "when",
  "where",
  "which",
  "this",
  "arani",
  "cafe",
  "twin",
  "twins",
  "golden",
  "food",
  "order",
  "orders",
  "your",
  "you",
  "its",
  "are",
  "not",
  "all",
  "one",
  "two",
  "how",
  "out",
  "but",
  "them",
  "they",
  "here",
  "about",
  "into",
  "over",
  "than",
  "then",
  "there",
  "their",
  "much",
  "most",
  "some",
]);

const topicWords = (p: Post) =>
  new Set(
    `${p.slug.replace(/-/g, " ")} ${p.title} ${p.description}`
      .toLowerCase()
      .split(/[^a-z]+/)
      .filter((w) => w.length > 2 && !DULL.has(w)),
  );

/**
 * The posts worth reading after this one.
 *
 * It used to be the two newest, which meant the same two on every page: the
 * other fourteen had nothing pointing at them, and a page nothing links to is
 * one Google has little reason to think matters. This scores every other post
 * on the words it shares — the pizza piece leads to the momos and the burgers
 * rather than to whatever happened to be published last — and falls back to
 * the newest when a post shares nothing with anything.
 */
export function relatedPosts(slug: string, n = 3): Post[] {
  const i = posts.findIndex((x) => x.slug === slug);
  if (i < 0) return postsByDate.slice(0, n);
  const mine = topicWords(posts[i]!);

  // Scoring alone still left four posts with nothing pointing at them — the
  // ones that share no words with anything. So one slot is given to the next
  // post in the list, wrapping at the end. That single rule puts every post in
  // one unbroken ring, and the other slots stay topical.
  const ring = posts[(i + 1) % posts.length]!;

  const byTopic = [...posts]
    .filter((x) => x.slug !== slug && x.slug !== ring.slug)
    .map((x) => {
      let score = 0;
      for (const w of topicWords(x)) if (mine.has(w)) score++;
      return { post: x, score };
    })
    .sort((a, b) => b.score - a.score || b.post.date.localeCompare(a.post.date))
    .map((x) => x.post);

  return [...byTopic.slice(0, Math.max(0, n - 1)), ring];
}
