/* ==========================================================================
   Jyo's Signature — Product Catalog, Pricing & Reviews
   Update WHATSAPP_NUMBER (country code + number, no + or spaces) as needed.
   ========================================================================== */

export const WHATSAPP_NUMBER = '919952965194';
export const FREE_SHIPPING_THRESHOLD = 999;

export const STOCK_STATUS_META = {
  in_stock: { label: 'In Stock', tone: 'ok' },
  low_stock: { label: 'Low Stock', tone: 'warn' },
  curing: { label: 'Curing', tone: 'curing' },
  sold_out: { label: 'Sold Out', tone: 'out' },
};

export const PRODUCT_TYPE_ORDER = [
  'soap',
  'lip_balm',
  'hair_oil',
  'body_care',
  'other',
];

export const PRODUCT_TYPES = {
  soap: {
    label: 'Cold-Process Soap',
    plural: 'Soaps',
    sectionTitle: 'Cold-Process Soaps',
    sectionDesc: 'Small-batch botanical bars air-cured 4–6 weeks for a creamy, gentle lather.',
    defaultWeight: '100g hand-cut bar',
    defaultCureTime: '5 weeks air-cured',
    defaultImage: '/images/hero.jpg',
  },
  lip_balm: {
    label: 'Lip Balm',
    plural: 'Lip Balms',
    sectionTitle: 'Lip Balms',
    sectionDesc: 'Nourishing plant-butter blends for soft, naturally hydrated lips.',
    defaultWeight: '10g tin',
    defaultCureTime: 'Freshly poured',
    defaultImage: '/images/hero.jpg',
  },
  hair_oil: {
    label: 'Hair Oil',
    plural: 'Hair Oils',
    sectionTitle: 'Hair Oils',
    sectionDesc: 'Slow-infused herbal oils crafted to nourish roots and scalp naturally.',
    defaultWeight: '100ml glass bottle',
    defaultCureTime: 'Slow herbal infusion',
    defaultImage: '/images/hero.jpg',
  },
  body_care: {
    label: 'Body Care',
    plural: 'Body Care',
    sectionTitle: 'Body Care',
    sectionDesc: 'Gentle small-batch body care made from whole botanicals and plant oils.',
    defaultWeight: '100g jar',
    defaultCureTime: 'Small-batch fresh',
    defaultImage: '/images/hero.jpg',
  },
  other: {
    label: 'Botanical Care',
    plural: 'Other Products',
    sectionTitle: 'Botanical Care',
    sectionDesc: 'More handcrafted herbal essentials from our home studio.',
    defaultWeight: '100g',
    defaultCureTime: 'Small-batch fresh',
    defaultImage: '/images/hero.jpg',
  },
};

export const FILTER_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'dry-sensitive', label: 'Dry & Sensitive' },
  { id: 'oily-blemish', label: 'Oily & Blemish' },
  { id: 'glow', label: 'Brightening & Glow' },
  { id: 'everyday', label: 'Everyday Gentle' },
  { id: 'cooling', label: 'Cooling & Detox' },
];

export const SOAPS = [
  {
    id: 'turmeric',
    productType: 'soap',
    name: 'Turmeric, Saffron & Honey',
    shortTag: 'Brightening & Glow',
    categories: ['glow', 'everyday'],
    skinType: 'Normal, Dull & Uneven Skin',
    price: 260,
    weight: '100g hand-cut bar',
    cureTime: '5 weeks air-cured',
    aroma: 'Warm honey & subtle earthy spice',
    image: '/images/turmeric.jpg',
    summary:
      'A golden brightening bar infused with wild kasturi turmeric, Kashmiri saffron threads, and raw forest honey.',
    whyLove:
      'Gently lifts dullness and leaves skin naturally radiant while raw honey locks in soft, bouncy moisture without any artificial dyes.',
    ingredients: [
      'Cold-Pressed Coconut Oil',
      'Extra Virgin Olive Oil',
      'Unrefined Shea Butter',
      'Castor Oil',
      'Kasturi Turmeric',
      'Saffron Strands',
      'Raw Honey',
      'Sweet Orange Essential Oil',
    ],
    stockStatus: 'in_stock',
    batchReadyLabel: 'Ready now',
    isActive: true,
    deletedAt: null,
  },
  {
    id: 'neem',
    productType: 'soap',
    name: 'Neem, Tulsi & Tea Tree',
    shortTag: 'Clarifying Herbal',
    categories: ['oily-blemish', 'cooling'],
    skinType: 'Oily & Blemish-Prone Skin',
    price: 230,
    weight: '100g hand-cut bar',
    cureTime: '6 weeks air-cured',
    aroma: 'Crisp garden neem & fresh tulsi',
    image: '/images/neem.jpg',
    summary:
      'Traditional antibacterial neem and sacred tulsi leaf paired with pure tea tree essential oil for clean, calm skin.',
    whyLove:
      'Balances excess oil and calms angry bumps gently—without the harsh stripping feeling of chemical anti-acne cleansers.',
    ingredients: [
      'Cold-Pressed Coconut Oil',
      'Olive Oil',
      'Neem Oil',
      'Fresh Neem Leaf Infusion',
      'Tulsi Leaf Powder',
      'French Green Clay',
      'Pure Tea Tree Essential Oil',
    ],
    stockStatus: 'in_stock',
    batchReadyLabel: 'Ready now',
    isActive: true,
    deletedAt: null,
  },
  {
    id: 'lavender',
    productType: 'soap',
    name: 'Lavender & Colloidal Oatmeal',
    shortTag: 'Ultra-Gentle Calm',
    categories: ['dry-sensitive', 'everyday'],
    skinType: 'Dry, Tight & Sensitive Skin',
    price: 250,
    weight: '100g hand-cut bar',
    cureTime: '5 weeks air-cured',
    aroma: 'Soft floral lavender & warm oats',
    image: '/images/lavender.jpg',
    summary:
      'Silky finely ground oats suspended in creamy shea butter with calming lavender essential oil.',
    whyLove:
      'Creates a soothing milky lather that comforts dry, flaky, or easily irritated skin—ideal for relaxing evening showers.',
    ingredients: [
      'Unrefined Shea Butter',
      'Sweet Almond Oil',
      'Olive Oil',
      'Cold-Pressed Coconut Oil',
      'Colloidal Oatmeal',
      'Natural Purple Clay',
      'Pure Lavender Essential Oil',
    ],
    stockStatus: 'in_stock',
    batchReadyLabel: 'Ready now',
    isActive: true,
    deletedAt: null,
  },
  {
    id: 'sandalwood',
    productType: 'soap',
    name: 'Sandalwood, Rose & Clay',
    shortTag: 'Velvet Glow',
    categories: ['glow', 'dry-sensitive'],
    skinType: 'Normal to Dry & Delicate Skin',
    price: 270,
    weight: '100g hand-cut bar',
    cureTime: '6 weeks air-cured',
    aroma: 'Woody sandalwood & fresh rose petals',
    image: '/images/sandalwood.jpg',
    summary:
      'Heirloom sandalwood and sun-dried rose petals swirled with gentle pink kaolin clay for velvety smooth skin.',
    whyLove:
      'A timeless spa-like bar that softly polishes and calms redness while leaving a whisper of peaceful woody-floral aroma.',
    ingredients: [
      'Olive Oil',
      'Cold-Pressed Coconut Oil',
      'Shea & Cocoa Butter',
      'Sandalwood Powder',
      'Dried Rose Petal Infusion',
      'Pink Kaolin Clay',
      'Rose Geranium Essential Oil',
    ],
    stockStatus: 'in_stock',
    batchReadyLabel: 'Ready now',
    isActive: true,
    deletedAt: null,
  },
  {
    id: 'aloe',
    productType: 'soap',
    name: 'Aloe Vera & Cucumber',
    shortTag: 'Daily Hydration',
    categories: ['everyday', 'dry-sensitive', 'cooling'],
    skinType: 'All Skin Types & Sensitive',
    price: 220,
    weight: '100g hand-cut bar',
    cureTime: '4–5 weeks air-cured',
    aroma: 'Fresh dew & cooling green cucumber',
    image: '/images/aloe.svg',
    summary:
      'Fresh home-scooped aloe gel and cool cucumber juice blended into a light, hydrating everyday family bar.',
    whyLove:
      'Perfect for hot mornings and sun-kissed skin. Leaves zero residue—just clean, refreshed, comfortable hydration for the whole family.',
    ingredients: [
      'Fresh Aloe Vera Gel',
      'Cucumber Juice',
      'Olive Oil',
      'Cold-Pressed Coconut Oil',
      'Castor Oil',
      'White Kaolin Clay',
      'Gentle Spearmint Essential Oil',
    ],
    stockStatus: 'in_stock',
    batchReadyLabel: 'Ready now',
    isActive: true,
    deletedAt: null,
  },
  {
    id: 'charcoal',
    productType: 'soap',
    name: 'Activated Charcoal & Peppermint',
    shortTag: 'Cooling Detox',
    categories: ['cooling', 'oily-blemish'],
    skinType: 'Oily, Combination & Congested Skin',
    price: 240,
    weight: '100g hand-cut bar',
    cureTime: '6 weeks air-cured',
    aroma: 'Brisk cooling peppermint leaf',
    image: '/images/charcoal.svg',
    summary:
      'Fine coconut-shell activated charcoal marbled with creamy plant oils and a refreshing splash of peppermint.',
    whyLove:
      'Draws out everyday dust, sweat, and urban buildup from pores while giving a crisp, invigorating tingle after workouts or long commutes.',
    ingredients: [
      'Cold-Pressed Coconut Oil',
      'Olive Oil',
      'Castor Oil',
      'Shea Butter',
      'Activated Coconut Charcoal',
      'Pure Peppermint Essential Oil',
    ],
    stockStatus: 'in_stock',
    batchReadyLabel: 'Ready now',
    isActive: true,
    deletedAt: null,
  },
];

export const SKIN_CHOICES = [
  { id: 'lavender', label: 'Dry or tight' },
  { id: 'neem', label: 'Oily or breakout-prone' },
  { id: 'turmeric', label: 'Dull or uneven tone' },
  { id: 'aloe', label: 'Sensitive or irritated' },
  { id: 'sandalwood', label: 'Normal, seeking calm glow' },
  { id: 'charcoal', label: 'Sweaty or congested pores' },
];

export const SKIN_GUIDE_COPY = {
  lavender:
    'Best for comfort and moisture. Colloidal oats cushion dry, tight skin while pure lavender helps you unwind.',
  neem: 'Best for clarifying balance. Traditional neem, tulsi, and tea tree keep oily and breakout-prone skin feeling clear.',
  turmeric:
    'Best for natural radiance. Wild turmeric, saffron, and raw honey gently awaken tired, uneven skin tones.',
  aloe: 'Best for delicate daily care. Fresh aloe vera and cool cucumber calm sensitivity without any heavy scent.',
  sandalwood:
    'Best for serene indulgence. Sandalwood and pink clay gently polish and soothe for a soft, petal-smooth feel.',
  charcoal:
    'Best for deep freshness. Coconut charcoal lifts away sweat and city grime with a crisp peppermint finish.',
};

export const REVIEWS = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    productId: 'lavender',
    authorName: 'Ananya R.',
    location: 'Bengaluru',
    rating: 5,
    comment:
      'My skin usually feels tight right after a bath, especially in winter. The Lavender & Oatmeal bar leaves it calm and moisturized without needing lotion immediately.',
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    productId: 'turmeric',
    authorName: 'Meera K.',
    location: 'Chennai',
    rating: 5,
    comment:
      'Ordering on WhatsApp was so effortless. I bought Turmeric & Saffron along with Neem & Tulsi for my brother—both smell genuinely herbal, not like perfume.',
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    productId: 'sandalwood',
    authorName: 'Prakash & Divya S.',
    location: 'Hyderabad',
    rating: 5,
    comment:
      "The Sandalwood & Rose bar lasts remarkably long on a wooden dish and creates the softest lather. It has become our entire family's everyday favorite.",
  },
];

export function buildWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
