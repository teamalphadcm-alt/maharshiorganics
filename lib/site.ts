// ─────────────────────────────────────────────────────────────
// Maharshi Organics — single source of truth for business data
// ─────────────────────────────────────────────────────────────

export const SITE = {
  name: "Maharshi Organics",
  legalName: "Sri Maharshi Organics",
  tagline: "100% Certified, Authentic Organic Food",
  description:
    "Maharshi Organics, Rajajinagar, Bengaluru — certified organic groceries, millets, cold-pressed oils, pulses, spices, jaggery, Himalayan pink rock salt and natural products. Grown without chemical fertilizers, pesticides or preservatives.",
  // TODO: replace with the live domain before deploying
  url: "https://www.maharshiorganics.com",
  phoneDisplay: "076769 91488",
  phoneIntl: "+91 76769 91488",
  phoneHref: "tel:+917676991488",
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
  { href: "/products", label: "Products" },
  { href: "/gallery", label: "Gallery" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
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
    image: "/hero/hero-bath-jar.png", width: 1753, height: 897,
  },
  {
    name: "Urja Revitalizing Salt",
    eyebrow: "Natural ingredients",
    headline: ["a little ritual", "for your evenings"],
    sub: "Blended with rose, chamomile, rosemary and a special essential oil blend.",
    image: "/hero/hero-foot-bath.png", width: 1679, height: 937,
  },
  {
    name: "Urja Revitalizing Salt",
    eyebrow: "Urja Revitalizing Bath Salt",
    headline: ["rose petals", "and Himalayan salt"],
    sub: "Himalayan pink rock salt, Epsom salt, dried rose petals and herbs, in a 500 g jar.",
    image: "/hero/hero-urja-rose.png", width: 1753, height: 897,
  },
];

/* ───────────────────────── Homepage content ─────────────────────────
   Only facts taken from the product label and existing site copy.
   Add real customer reviews to TESTIMONIALS — the carousel appears
   automatically once it has entries. Never add placeholder quotes.      */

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
  lidColours: ["Blue", "Plum"],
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

export type Testimonial = { quote: string; name: string; place?: string };

/** Customer reviews. Intentionally empty until real, approved reviews are added. */
export const TESTIMONIALS: Testimonial[] = [];

export const HOME_FAQS: { q: string; a: string }[] = [
  {
    q: "Are your products certified organic?",
    a: "Yes. Sri Maharshi Organics provides 100% certified, authentic organic food, prepared according to the norms set by an organic certifying body.",
  },
  {
    q: "What is in Urja Revitalizing Bath Salt?",
    a: "Himalayan pink rock salt, Epsom salt, dried flower petals (rose, chamomile) and herbs, rosemary and a special essential blend oil. All ingredients are listed on the jar label.",
  },
  {
    q: "How can I order?",
    a: `Send your order on WhatsApp, or call ${SITE.phoneDisplay}. You can also visit our store in Rajajinagar.`,
  },
  {
    q: "Do you deliver?",
    a: "Please call or WhatsApp us to check delivery options for your area in Bengaluru.",
  },
  {
    q: "Where is your store?",
    a: `${SITE.addressLines.join(", ")}. We're near Bhasyam Circle, right next to A2B.`,
  },
];

export const TRUST_POINTS = [
  { title: "100% Certified", text: "Every product meets the norms of an organic certifying body." },
  { title: "Zero Chemicals", text: "No chemical fertilizers, pesticides or synthetic inputs." },
  { title: "No Preservatives", text: "Nothing artificial added during processing or packing." },
  { title: "Ethically Sourced", text: "Partnerships with farmers who share our honesty." },
];
