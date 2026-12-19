// ─────────────────────────────────────────────────────────────
// Maharshi Organics — single source of truth for business data
// ─────────────────────────────────────────────────────────────

export const SITE = {
  name: "Maharshi Organics",
  legalName: "Sowmya Renukaaradhya (trading as Maharshi Organics)",
  /** From the GST registration certificate (Form GST REG-06). */
  gst: {
    gstin: "29AYIPR4530Q1ZL",
    legalName: "Sowmya Renukaaradhya",
    tradeName: "Maharshi Organics",
    constitution: "Proprietorship",
    state: "Karnataka",
  },
  tagline: "100% Certified, Authentic Organic Food",
  description:
    "Maharshi Organics, Rajajinagar, Bengaluru — certified organic groceries, millets, cold-pressed oils, pulses, spices, jaggery, Himalayan pink rock salt and natural products. Grown without chemical fertilizers, pesticides or preservatives.",
  // TODO: replace with the live domain before deploying
  url: "https://www.maharshiorganics.com",
  phoneDisplay: "076769 91488",
  phoneIntl: "+91 76769 91488",
  phoneHref: "tel:+917676991488",
  email: "Srimaharshiorganics@gmail.com",
  whatsappNumber: "917676991488",
  addressLines: [
    "Ground Floor, #751, Shop A, 60th Cross Rd",
    "Near Bhasyam Circle, Next to A2B",
    "5th Block, Rajajinagar",
    "Bengaluru, Karnataka 560010",
  ],
  addressShort: "Near Bhasyam Circle, next to A2B, Rajajinagar, Bengaluru",
  street: "Ground Floor, #751, Shop A, 60th Cross Rd, near Bhasyam Circle, next to A2B, 5th Block, Rajajinagar",
  locality: "Bengaluru",
  region: "Karnataka",
  postalCode: "560010",
  mapsLink: "https://www.google.com/maps/search/?api=1&query=Maharshi+Organics+Rajajinagar+Bengaluru",
  mapsEmbed: "https://www.google.com/maps?q=Maharshi+Organics+Bhasyam+Circle+Rajajinagar+Bengaluru&output=embed",
  instagram: "https://www.instagram.com/maharshiorganics2023/",
  facebook: "https://www.facebook.com/maharshiorganicsofficial/",
};

export const waLink = (message = "Hello Maharshi Organics! I would like to know more about your organic products.") =>
  `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(message)}`;

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/team", label: "Team" },
  { href: "/products", label: "Products" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

/* ───────────────────────── Team ─────────────────────────
   Shown on /team. Replace the placeholder names, roles and bios with real
   details, and add a photo path (e.g. "/team/priya.jpg" in /public/team)
   for each person. Without a photo, a tile with their initials is shown.  */

export type TeamMember = {
  name: string;
  role: string;
  bio?: string;
  /** Square-ish portrait in /public/team. */
  image?: string;
  linkedin?: string;
  instagram?: string;
};

export const FOUNDERS: TeamMember[] = [
  {
    name: "Founder Name",
    role: "Founder",
    bio: "Started Sri Maharshi Organics to bring 100% certified, authentic organic food to families in Bengaluru. Replace this with the founder's story: what led them here and what they care about.",
  },
  {
    name: "Co-founder Name",
    role: "Co-founder",
    bio: "Replace with a short bio: their background, what they look after at Maharshi Organics, and why it matters to them.",
  },
  {
    name: "Co-founder Name",
    role: "Co-founder",
    bio: "Replace with a short bio: their background, what they look after at Maharshi Organics, and why it matters to them.",
  },
];

export const TEAM: TeamMember[] = [
  { name: "Team Member", role: "Store Manager, Rajajinagar" },
  { name: "Team Member", role: "Sourcing & Farmer Relations" },
  { name: "Team Member", role: "Product & Quality" },
  { name: "Team Member", role: "Customer Care" },
];

export type Category =
  | "Millets & Grains"
  | "Pulses & Dals"
  | "Cold-Pressed Oils"
  | "Spices & Masalas"
  | "Sweeteners"
  | "Salt & Essentials"
  | "Flours"
  | "Dry Fruits & Nuts"
  | "Wellness & Bath";

export const CATEGORIES: { name: Category; emoji: string; blurb: string }[] = [
  { name: "Millets & Grains", emoji: "🌾", blurb: "Ragi, foxtail, little millet, red & brown rice" },
  { name: "Pulses & Dals", emoji: "🫘", blurb: "Unpolished toor, moong, urad & chana" },
  { name: "Cold-Pressed Oils", emoji: "🫒", blurb: "Wood-pressed groundnut, coconut & sesame" },
  { name: "Spices & Masalas", emoji: "🌶️", blurb: "Turmeric, chilli, coriander & pepper" },
  { name: "Sweeteners", emoji: "🍯", blurb: "Organic jaggery, honey & palm sugar" },
  { name: "Salt & Essentials", emoji: "🧂", blurb: "Himalayan pink rock salt & more" },
  { name: "Flours", emoji: "🥣", blurb: "Stone-ground atta & millet flours" },
  { name: "Dry Fruits & Nuts", emoji: "🥜", blurb: "Almonds, cashews, raisins & dates" },
  { name: "Wellness & Bath", emoji: "🛁", blurb: "Artisanal bath salts & self-care" },
];

export type Product = {
  name: string;
  category: Category;
  emoji: string;
  desc: string;
  tags: string[];
  featured?: boolean;
  /** Optional product photo/poster served from /public (shown instead of the emoji). */
  image?: string;
};

export const PRODUCTS: Product[] = [
  { name: "Himalayan Pink Rock Salt", category: "Salt & Essentials", emoji: "🧂", desc: "Unrefined, naturally mineral-rich rock salt with no anti-caking agents.", tags: ["Unrefined", "No additives"], featured: true },
  { name: "Ragi (Finger Millet)", category: "Millets & Grains", emoji: "🌾", desc: "Karnataka's favourite millet — perfect for mudde, dosa and porridge.", tags: ["Gluten-free", "Calcium-rich"], featured: true },
  { name: "Foxtail Millet", category: "Millets & Grains", emoji: "🌾", desc: "A light, versatile millet that replaces rice in everyday meals.", tags: ["Gluten-free", "High fibre"] },
  { name: "Little Millet (Saame)", category: "Millets & Grains", emoji: "🌾", desc: "Small-grained millet ideal for pongal, upma and khichdi.", tags: ["Gluten-free"] },
  { name: "Kodo Millet (Haraka)", category: "Millets & Grains", emoji: "🌾", desc: "Traditional millet with a nutty flavour, great for rice dishes.", tags: ["Gluten-free"] },
  { name: "Brown Sona Masoori Rice", category: "Millets & Grains", emoji: "🍚", desc: "Hand-pounded, bran-intact rice grown without chemical inputs.", tags: ["Unpolished"] },
  { name: "Red Rice", category: "Millets & Grains", emoji: "🍚", desc: "Wholesome heirloom red rice with a rich, earthy taste.", tags: ["Heirloom", "Unpolished"] },
  { name: "Toor Dal", category: "Pulses & Dals", emoji: "🫘", desc: "Unpolished toor dal for the perfect saaru and sambar.", tags: ["Unpolished"], featured: true },
  { name: "Moong Dal", category: "Pulses & Dals", emoji: "🫘", desc: "Easy-to-digest split green gram, yellow and wholesome.", tags: ["Unpolished"] },
  { name: "Urad Dal", category: "Pulses & Dals", emoji: "🫘", desc: "For soft idlis, crisp dosas and vadas.", tags: ["Unpolished"] },
  { name: "Chana Dal", category: "Pulses & Dals", emoji: "🫘", desc: "Split Bengal gram for curries, chutneys and sweets.", tags: ["Unpolished"] },
  { name: "Cold-Pressed Groundnut Oil", category: "Cold-Pressed Oils", emoji: "🥜", desc: "Wood-pressed (marachekku) oil with natural aroma intact.", tags: ["Wood-pressed", "Unrefined"], featured: true },
  { name: "Cold-Pressed Coconut Oil", category: "Cold-Pressed Oils", emoji: "🥥", desc: "Pure coconut oil for cooking, skin and hair.", tags: ["Wood-pressed", "Unrefined"] },
  { name: "Cold-Pressed Sesame Oil", category: "Cold-Pressed Oils", emoji: "🫒", desc: "Gingelly oil pressed slowly to retain nutrients.", tags: ["Wood-pressed", "Unrefined"] },
  { name: "Turmeric Powder", category: "Spices & Masalas", emoji: "🟡", desc: "Bright, aromatic turmeric — no colour, no fillers.", tags: ["No colour added"], featured: true },
  { name: "Red Chilli Powder", category: "Spices & Masalas", emoji: "🌶️", desc: "Sun-dried chillies ground for honest heat and colour.", tags: ["No colour added"] },
  { name: "Black Pepper", category: "Spices & Masalas", emoji: "⚫", desc: "Bold, pungent whole pepper from organic farms.", tags: ["Whole spice"] },
  { name: "Coriander Powder", category: "Spices & Masalas", emoji: "🌿", desc: "Freshly ground, fragrant dhaniya powder.", tags: ["Freshly ground"] },
  { name: "Organic Jaggery Powder", category: "Sweeteners", emoji: "🟤", desc: "Chemical-free jaggery — a natural swap for white sugar.", tags: ["No chemicals", "Unrefined"], featured: true },
  { name: "Raw Forest Honey", category: "Sweeteners", emoji: "🍯", desc: "Unprocessed honey with nothing added, nothing removed.", tags: ["Raw", "Unheated"] },
  { name: "Whole Wheat Atta", category: "Flours", emoji: "🥣", desc: "Stone-ground (chakki) atta for soft, wholesome rotis.", tags: ["Stone-ground"], featured: true },
  { name: "Ragi Flour", category: "Flours", emoji: "🥣", desc: "Finely milled ragi flour for mudde, rotti and malt.", tags: ["Gluten-free"] },
  { name: "Multi-Millet Flour", category: "Flours", emoji: "🥣", desc: "A blend of millets for nutritious dosas and rotis.", tags: ["Gluten-free", "Blend"] },
  { name: "Almonds", category: "Dry Fruits & Nuts", emoji: "🌰", desc: "Crunchy, wholesome almonds for everyday snacking.", tags: ["Naturally dried"] },
  { name: "Cashews", category: "Dry Fruits & Nuts", emoji: "🥜", desc: "Creamy whole cashews, carefully sourced.", tags: ["Whole"] },
  { name: "Black Raisins", category: "Dry Fruits & Nuts", emoji: "🍇", desc: "Sun-dried seedless raisins with no sulphur treatment.", tags: ["Sun-dried"] },
  { name: "Urja Revitalizing Salt", category: "Wellness & Bath", emoji: "🛁", desc: "Artisanal bath salts with Himalayan pink rock salt, Epsom salt, rose & chamomile petals, herbs and a special essential oil blend.", tags: ["100% Natural", "Bath Salt"], featured: true, image: "/hero/urja-jar.png" },
];

export type GalleryCategory = "Our Store" | "Products" | "Farms & Sourcing" | "Community";

export type GalleryItem = {
  caption: string;
  category: GalleryCategory;
  /** Shown on the placeholder tile until a photo is added. */
  emoji: string;
  /** Photo served from /public/gallery, e.g. "/gallery/store-front.jpg". Leave empty to show a placeholder. */
  src?: string;
  /** Tall tiles span two rows in the grid. */
  tall?: boolean;
};

// Add real photos to /public/gallery and set `src` on each item.
export const GALLERY: GalleryItem[] = [
  { caption: "Our store at Rajajinagar, near Bhasyam Circle", category: "Our Store", emoji: "🏪", tall: true },
  { caption: "Shelves of unpolished dals and pulses", category: "Our Store", emoji: "🫘" },
  { caption: "Millets & heirloom rice", category: "Products", emoji: "🌾" },
  { caption: "Wood-pressed oils", category: "Products", emoji: "🫒", tall: true },
  { caption: "Freshly ground spices", category: "Products", emoji: "🌶️" },
  { caption: "Organic jaggery & raw honey", category: "Products", emoji: "🍯" },
  { caption: "Fields our grains come from", category: "Farms & Sourcing", emoji: "🌱", tall: true },
  { caption: "Harvest season with partner farmers", category: "Farms & Sourcing", emoji: "🧑‍🌾" },
  { caption: "Himalayan pink rock salt", category: "Products", emoji: "🧂" },
  { caption: "Urja Revitalizing bath salts", category: "Products", emoji: "🛁" },
  { caption: "Customers at our store", category: "Community", emoji: "🤝" },
  { caption: "Millet awareness day", category: "Community", emoji: "🎉", tall: true },
];

export type HeroSlide = {
  /** Should match a product name in PRODUCTS. */
  name: string;
  /** Small uppercase line above the headline. */
  eyebrow: string;
  /** Headline: first line is highlighted, second line is white. */
  headline: [string, string];
  /** Supporting line under the headline. */
  sub: string;
  /** Text colour family: "dark" for text on dark photographs, "light" for text on pale ones. */
  tone?: "light" | "dark";
  /** Product photo in /public/hero, with its pixel size. */
  image: string;
  width: number;
  height: number;
};

export const HERO_SLIDES: HeroSlide[] = [
  {
    name: "Urja Revitalizing Salt",
    eyebrow: "Urja Revitalizing Bath Salt",
    headline: ["from negative", "to positive energy"],
    sub: "Himalayan pink rock salt, Epsom salt, rose petals and herbs. One soak to reset your day.",
    image: "/hero/hero-bath-jar.png", width: 1753, height: 897, tone: "light",
  },
  {
    name: "Urja Revitalizing Salt",
    eyebrow: "Natural ingredients",
    headline: ["a little ritual", "for your evenings"],
    sub: "Blended with rose, chamomile, rosemary and a special essential oil blend.",
    image: "/hero/hero-foot-bath.png", width: 1679, height: 937, tone: "light",
  },
  {
    name: "Urja Revitalizing Salt",
    eyebrow: "Urja Revitalizing Bath Salt",
    headline: ["rose petals", "and Himalayan salt"],
    sub: "Himalayan pink rock salt, Epsom salt, dried rose petals and herbs, in a 500 g jar.",
    image: "/hero/hero-urja-rose.png", width: 1753, height: 897, tone: "dark",
  },
];

/* ───────────────────────── Homepage content ─────────────────────────
   Only facts taken from the product label and existing site copy.
   Add real customer reviews to TESTIMONIALS. Until then the homepage
   shows SAMPLE_TESTIMONIALS while SHOW_SAMPLE_REVIEWS is true — turn it
   off before launch so no placeholder quotes reach real customers.     */

export const ANNOUNCEMENTS = [
  "Certified organic food, no chemicals, no preservatives",
  "Urja Revitalizing Bath Salt · ₹650 for 500 g, inclusive of all taxes",
  "Order on WhatsApp · Rajajinagar, Bengaluru",
];

export const FEATURED_SALT = {
  name: "Urja Revitalizing Bath Salt",
  type: "Artisanal Bath Salt",
  tagline: "From Negative to Positive Energy",
  price: "₹650",
  size: "500 g",
  priceNote: "Inclusive of all taxes",
  benefits: ["100% Natural", "Relax Mind & Body", "Detox & Rejuvenate", "Mood Upliftment"],
  ingredients: [
    "Himalayan Pink Rock Salt",
    "Epsom Salt",
    "Dried Flower Petals (Rose, Chamomile) & Herbs",
    "Rosemary",
    "Essential Special Blend Oil",
  ],
  orderMessage: "Hello Maharshi Organics! I'd like to order Urja Revitalizing Bath Salt (500 g, ₹650).",
  bundleMessage: "Hello Maharshi Organics! I'd like to know about bundle options for Urja Revitalizing Bath Salt.",
};

/* ───────────────────────── Home shop showcase ─────────────────────────
   Cards for the homepage product row. Only bathing salts are listed for
   now; add more entries here when other products are ready to sell.      */

export type ShopTagIcon = "flower" | "smile" | "leaf" | "sparkles" | "gift" | "drop";
export type ShopGroup = "bath" | "pantry";

export type ShopProduct = {
  id: string;
  name: string;
  /** Short line under the name, e.g. size or variant. */
  detail: string;
  group: ShopGroup;
  isNew?: boolean;
  image?: string;
  imagePos?: string;
  /** Shown on a tinted tile when there is no photo yet. */
  emoji?: string;
  /** Price of one unit in rupees; omitted means "price on request". */
  unitPrice?: number;
  /** Crossed-out price of one unit (MRP). Shown with the discount when set. */
  mrpPrice?: number;
  /** SKU of the matching database variant. When it exists and is active, the card adds to cart. */
  variantSku?: string;
  /** Pack options; each multiplies the unit price. A pack may show its own photo. */
  packs?: { label: string; qty: number; image?: string; imagePos?: string }[];
  tags: { label: string; icon: ShopTagIcon }[];
};

const URJA_PACKS = [
  { label: "1 jar", qty: 1 },
  { label: "2 jars", qty: 2 },
  { label: "4 jars", qty: 4, image: "/hero/urja-collection.png", imagePos: "object-[50%_50%]" },
];

export const SHOP_PRODUCTS: ShopProduct[] = [
  {
    id: "urja",
    name: "Urja Revitalizing Bath Salt",
    detail: "500 g jar",
    variantSku: "URJA-500G",
    group: "bath",
    isNew: true,
    image: "/hero/urja-jar.png",
    imagePos: "object-[50%_45%]",
    unitPrice: 650,
    packs: URJA_PACKS,
    tags: [
      { label: "Relax mind & body", icon: "flower" },
      { label: "Detox & rejuvenate", icon: "sparkles" },
      { label: "100% natural", icon: "leaf" },
    ],
  },
];

/* ───────────────────────── Reviews ───────────────────────── */

export type Testimonial = {
  quote: string;
  name: string;
  place?: string;
  rating?: number;
  /** Short headline for the review card. */
  title?: string;
  /** Filter chip the review belongs to. */
  topic?: string;
  /** SHOP_PRODUCTS id the review is about. */
  productId?: string;
  /** Only set for real, confirmed buyers. Shows the "Verified customer" mark. */
  verified?: boolean;
};

/** Customer reviews. Add real, approved reviews here; they replace the samples automatically. */
export const TESTIMONIALS: Testimonial[] = [];

/**
 * TEMPORARY placeholder reviews for design work. These are not real customers,
 * so they never carry the verified mark. Set SHOW_SAMPLE_REVIEWS to false
 * (or fill TESTIMONIALS) before going live.
 */
export const SHOW_SAMPLE_REVIEWS = true;

export const SAMPLE_TESTIMONIALS: Testimonial[] = [
  {
    title: "The best part of my week",
    quote: "Two handfuls in warm water and the rose and rosemary scent fills the whole bathroom. It has quietly become the best part of my week.",
    name: "Priya S.",
    place: "Malleshwaram",
    rating: 5,
    topic: "Relaxation",
    productId: "urja",
  },
  {
    title: "A gift she reordered",
    quote: "Bought a jar as a gift for my mother. She asked for a second one within a month.",
    name: "Karthik R.",
    place: "Rajajinagar",
    rating: 5,
    topic: "Gifting",
    productId: "urja",
  },
  {
    title: "Perfect for a foot soak",
    quote: "After long days on my feet, a warm foot soak with Urja is what I look forward to. Simple ingredients, nothing harsh.",
    name: "Ananya M.",
    place: "Jayanagar",
    rating: 5,
    topic: "Self-care",
    productId: "urja",
  },
  {
    title: "Quick and helpful",
    quote: "Ordering on WhatsApp was quick, and they patiently answered every question I had about the ingredients.",
    name: "Ravi K.",
    place: "Basaveshwaranagar",
    rating: 5,
    topic: "Service",
    productId: "urja",
  },
  {
    title: "Gentle, lovely fragrance",
    quote: "A gentle fragrance, not overpowering like most store-bought bath salts. The jar looks lovely on the shelf too.",
    name: "Meera N.",
    place: "Indiranagar",
    rating: 4,
    topic: "Self-care",
    productId: "urja",
  },
  {
    title: "One for me, one for my sister",
    quote: "Picked up two jars so my sister and I could each keep one. They look beautiful on the bathroom shelf.",
    name: "Deepa R.",
    place: "Yeshwanthpur",
    rating: 5,
    topic: "Gifting",
    productId: "urja",
  },
  {
    title: "My Sunday ritual",
    quote: "My Sunday evening ritual now. The petals and pink salt look as good in the water as they feel.",
    name: "Sneha P.",
    place: "Vijayanagar",
    rating: 5,
    topic: "Relaxation",
    productId: "urja",
  },
];

/** Reviews the site shows: real ones first; samples only while the flag is on. */
export const SHOWN_REVIEWS: Testimonial[] =
  TESTIMONIALS.length > 0 ? TESTIMONIALS : SHOW_SAMPLE_REVIEWS ? SAMPLE_TESTIMONIALS : [];

/** Average rating and count for one SHOP_PRODUCTS id, from the reviews shown. */
export function productRating(productId: string) {
  const list = SHOWN_REVIEWS.filter((r) => r.productId === productId);
  if (list.length === 0) return null;
  const average = list.reduce((sum, r) => sum + (r.rating ?? 5), 0) / list.length;
  return { average, count: list.length };
}

/* ───────────────────────── FAQs ─────────────────────────
   Shown in the home page FAQ band, which also carries the FAQPage
   structured data. Questions are phrased the way people search
   ("bath salt in Bengaluru", "how to use bath salt"), and answers lead with a
   direct one-sentence reply, then the detail. Keep every fact checkable:
   label ingredients, published price, store address. No medical claims.     */

export type Faq = { q: string; a: string };
export type FaqGroup = { title: string; items: Faq[] };

const STORE = `${SITE.addressLines.join(", ")}`;

export const FAQ_GROUPS: FaqGroup[] = [
  {
    title: "Urja Revitalizing Bath Salt",
    items: [
      {
        q: "What is Urja Revitalizing Bath Salt?",
        a: "Urja Revitalizing Bath Salt is a natural bath salt blend from Maharshi Organics, Bengaluru. It combines Himalayan pink rock salt and Epsom salt with dried rose and chamomile petals, herbs, rosemary and a special essential oil blend, packed in a 500 g jar for relaxing full baths and foot soaks.",
      },
      {
        q: "What are the benefits of a bath salt soak?",
        a: "A warm bath salt soak is a simple way to unwind at the end of the day. Urja is made to help you relax your mind and body, feel refreshed and rejuvenated, and lift your mood, with the gentle aroma of rose, chamomile and rosemary. It is a self-care ritual, not a medicine, and is not intended to treat any condition.",
      },
      {
        q: "How do I use bath salt for a bath or foot soak?",
        a: "Dissolve a handful of Urja bath salt in warm water, stir until the salt dissolves, then soak and relax for 15 to 20 minutes. Use a smaller amount in a basin for a foot soak and a little more for a full bathtub. Rinse with fresh water afterwards and always follow the directions printed on the jar label.",
      },
      {
        q: "Is Urja bath salt natural and safe for all skin types?",
        a: "Urja is made with natural ingredients, and every ingredient is printed on the jar label. It is for external use only. Do a small patch test first if you have sensitive skin, avoid broken or irritated skin, keep it away from the eyes, and check with your doctor before use if you are pregnant or have a skin or medical condition.",
      },
      {
        q: "What is the difference between Himalayan pink salt and Epsom salt?",
        a: "Himalayan pink salt is a natural rock salt with its pink colour from trace minerals, while Epsom salt is magnesium sulphate, a mineral compound widely used in bath soaks. Urja blends both, so one jar gives you the familiar Epsom salt soak together with the look and mineral character of Himalayan pink rock salt.",
      },
      {
        q: "What is the price of Urja bath salt?",
        a: "Urja Revitalizing Bath Salt costs ₹650 for a 500 g jar, inclusive of all taxes. For two or more jars, or gifting, message us on WhatsApp and we will help with your order.",
      },
      {
        q: "How should I store bath salt?",
        a: "Keep the jar tightly closed in a cool, dry place and scoop it out with a dry spoon or hand. Salt naturally absorbs moisture from the air, so a closed lid keeps it free-flowing and helps the petals and essential oil hold their fragrance.",
      },
      {
        q: "Is Urja bath salt a good gift?",
        a: "Yes. With rose petals, herbs and pink salt in a 500 g glass jar, Urja makes a thoughtful self-care gift for birthdays, festivals and housewarmings. Message us on WhatsApp if you would like more than one jar.",
      },
    ],
  },
  {
    title: "Ordering & delivery",
    items: [
      {
        q: "Where can I buy bath salt in Bengaluru?",
        a: `You can buy Urja Revitalizing Bath Salt at the Maharshi Organics store in Rajajinagar, Bengaluru: ${STORE}. You can also order on WhatsApp or by calling ${SITE.phoneDisplay}.`,
      },
      {
        q: "How do I order from Maharshi Organics?",
        a: `The quickest way is to send your order on WhatsApp. You can also call us on ${SITE.phoneDisplay} or visit our store in Rajajinagar, near Bhasyam Circle and next to A2B.`,
      },
      {
        q: "Do you deliver across Bengaluru?",
        a: `Delivery options depend on your area. Call or WhatsApp us on ${SITE.phoneDisplay} with your location and we will confirm delivery for your part of Bengaluru.`,
      },
      {
        q: "Why are grocery prices not listed online?",
        a: "Prices of organic produce change with harvests and seasons, so we share today's price and stock on WhatsApp. Urja Revitalizing Bath Salt has a fixed price of ₹650 for 500 g, inclusive of all taxes.",
      },
      {
        q: "Can I place a monthly organic grocery order?",
        a: "Yes. Send your regular monthly list on WhatsApp and we will keep it ready for you, so you do not have to reorder item by item.",
      },
    ],
  },
  {
    title: "Visiting our store",
    items: [
      {
        q: "Where is the Maharshi Organics store in Rajajinagar?",
        a: `Our organic store is at ${STORE}, near Bhasyam Circle and right next to A2B.`,
      },
      {
        q: "What are your store timings?",
        a: `Please call us on ${SITE.phoneDisplay} to confirm today's timings before you visit.`,
      },
      {
        q: "Is there parking near the store?",
        a: "Street parking is generally available around Bhasyam Circle. Call us if you need directions.",
      },
    ],
  },
];

/** The home page FAQ band: the bath salt questions people search for most, plus where to buy. */
export const HOME_FAQS: Faq[] = [
  ...FAQ_GROUPS[0].items.filter((f) =>
    [
      "What is Urja Revitalizing Bath Salt?",
      "What are the benefits of a bath salt soak?",
      "How do I use bath salt for a bath or foot soak?",
      "Is Urja bath salt natural and safe for all skin types?",
      "What is the price of Urja bath salt?",
    ].includes(f.q),
  ),
  FAQ_GROUPS[1].items[0],
];

/** Everything else, revealed by "View more" in the home page FAQ band. */
export const MORE_FAQS: Faq[] = FAQ_GROUPS.flatMap((g) => g.items).filter((f) => !HOME_FAQS.includes(f));

export const TRUST_POINTS = [
  { title: "100% Certified", text: "Every product meets the norms of an organic certifying body." },
  { title: "Zero Chemicals", text: "No chemical fertilizers, pesticides or synthetic inputs." },
  { title: "No Preservatives", text: "Nothing artificial added during processing or packing." },
  { title: "Ethically Sourced", text: "Partnerships with farmers who share our honesty." },
];
