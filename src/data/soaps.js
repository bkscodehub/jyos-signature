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
    defaultWeight: '90–100g molded bar',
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
    id: 'multani-mitti',
    productType: 'soap',
    name: 'Multani Mitti',
    shortTag: 'Oil Control & Cool',
    categories: ['oily-blemish', 'cooling'],
    skinType: 'Oily & Combination Skin',
    price: 120,
    weight: '90–100g molded bar',
    cureTime: '4–6 weeks air-cured',
    aroma: 'Clean earthy clay',
    image: '/images/multani-mitti.jpg',
    summary:
      "Traditional Fuller's earth clay gently absorbs excess oil and leaves skin fresh, smooth, and matte.",
    whyLove:
      'A classic cooling cold-process bar that lifts everyday dust and excess sebum without harsh chemical cleansers.',
    ingredients: [
      'Cold-Pressed Coconut Oil',
      'Olive Oil',
      'Castor Oil',
      'Shea Butter',
      'Multani Mitti Clay',
    ],
    stockStatus: 'in_stock',
    batchReadyLabel: 'Ready now',
    isActive: true,
    isMostLoved: true,
    deletedAt: null,
  },
  {
    id: 'manjistha',
    productType: 'soap',
    name: 'Manjistha',
    shortTag: 'Natural Radiance',
    categories: ['glow', 'everyday'],
    skinType: 'Dull & Uneven Skin',
    price: 140,
    weight: '90–100g molded bar',
    cureTime: '4–6 weeks air-cured',
    aroma: 'Subtle warm herbal root',
    image: '/images/manjistha.jpg',
    summary:
      'Infused with Ayurvedic manjistha root to gently clarify tone and restore a calm, healthy glow.',
    whyLove:
      'Rich in traditional skin-loving botanicals that soothe blemishes and promote even-looking skin naturally.',
    ingredients: [
      'Cold-Pressed Coconut Oil',
      'Olive Oil',
      'Unrefined Shea Butter',
      'Castor Oil',
      'Manjistha Root Powder',
    ],
    stockStatus: 'in_stock',
    batchReadyLabel: 'Ready now',
    isActive: true,
    isMostLoved: false,
    deletedAt: null,
  },
  {
    id: 'avarampoo',
    productType: 'soap',
    name: 'Avarampoo',
    shortTag: 'Herbal Skin Glow',
    categories: ['glow', 'dry-sensitive'],
    skinType: 'Normal, Dry & Sensitive Skin',
    price: 130,
    weight: '90–100g molded bar',
    cureTime: '4–6 weeks air-cured',
    aroma: 'Soft sunlit floral-herbal',
    image: '/images/avarampoo.jpg',
    summary:
      'Crafted with heirloom avarampoo petals treasured for soothing, brightening, and cooling tired skin.',
    whyLove:
      'Leaves skin velvety soft and comfortably hydrated—gentle enough for everyday use across the whole family.',
    ingredients: [
      'Cold-Pressed Coconut Oil',
      'Olive Oil',
      'Shea Butter',
      'Castor Oil',
      'Dried Avarampoo Petals',
    ],
    stockStatus: 'in_stock',
    batchReadyLabel: 'Ready now',
    isActive: true,
    isMostLoved: false,
    deletedAt: null,
  },
  {
    id: 'kuppaimeni',
    productType: 'soap',
    name: 'Kuppaimeni',
    shortTag: 'Soothing Herbal',
    categories: ['oily-blemish', 'dry-sensitive'],
    skinType: 'Sensitive & Blemish-Prone Skin',
    price: 130,
    weight: '90–100g molded bar',
    cureTime: '4–6 weeks air-cured',
    aroma: 'Fresh garden leaf',
    image: '/images/kuppaimeni.jpg',
    summary:
      'Traditional South Indian kuppaimeni leaf infused slowly to comfort irritated, blemish-prone skin.',
    whyLove:
      'Known for gentle clarifying care that calms redness and keeps skin feeling clean and balanced.',
    ingredients: [
      'Cold-Pressed Coconut Oil',
      'Olive Oil',
      'Castor Oil',
      'Shea Butter',
      'Kuppaimeni Leaf Powder',
    ],
    stockStatus: 'in_stock',
    batchReadyLabel: 'Ready now',
    isActive: true,
    isMostLoved: false,
    deletedAt: null,
  },
  {
    id: 'vettiver',
    productType: 'soap',
    name: 'Vettiver',
    shortTag: 'Cooling & Grounding',
    categories: ['cooling', 'everyday'],
    skinType: 'All Skin Types',
    price: 130,
    weight: '90–100g molded bar',
    cureTime: '4–6 weeks air-cured',
    aroma: 'Earthy cooling vetiver root',
    image: '/images/vettiver.jpg',
    summary:
      'Slow-cured with cooling vettiver roots for a crisp, refreshing bath ideal for warm weather.',
    whyLove:
      'Naturally deodorizing and wonderfully soothing after sunny days, leaving a whisper of peaceful woody aroma.',
    ingredients: [
      'Cold-Pressed Coconut Oil',
      'Olive Oil',
      'Castor Oil',
      'Shea Butter',
      'Vettiver Root Infusion',
    ],
    stockStatus: 'in_stock',
    batchReadyLabel: 'Ready now',
    isActive: true,
    isMostLoved: false,
    deletedAt: null,
  },
  {
    id: 'sandalwood',
    productType: 'soap',
    name: 'Sandalwood',
    shortTag: 'Velvet Glow',
    categories: ['glow', 'dry-sensitive'],
    skinType: 'Normal to Dry & Delicate Skin',
    price: 140,
    weight: '90–100g molded bar',
    cureTime: '4–6 weeks air-cured',
    aroma: 'Warm classic sandalwood',
    image: '/images/sandalwood.jpg',
    summary:
      'Heirloom sandalwood blended into creamy plant oils for smooth, calm, and softly fragrant skin.',
    whyLove:
      'A timeless cold-process bar that gently polishes and soothes dryness with a serene woody finish.',
    ingredients: [
      'Olive Oil',
      'Cold-Pressed Coconut Oil',
      'Shea Butter',
      'Castor Oil',
      'Sandalwood Powder',
    ],
    stockStatus: 'in_stock',
    batchReadyLabel: 'Ready now',
    isActive: true,
    isMostLoved: false,
    deletedAt: null,
  },
  {
    id: 'turmeric',
    productType: 'soap',
    name: 'Turmeric',
    shortTag: 'Brightening Care',
    categories: ['glow', 'everyday'],
    skinType: 'Normal, Dull & Uneven Skin',
    price: 130,
    weight: '90–100g molded bar',
    cureTime: '4–6 weeks air-cured',
    aroma: 'Warm earthy turmeric',
    image: '/images/turmeric.jpg',
    summary:
      'A golden brightening bar made with natural herbal turmeric and gentle cold-pressed oils.',
    whyLove:
      'Lifts everyday dullness and leaves skin naturally radiant without artificial colors or harsh detergents.',
    ingredients: [
      'Cold-Pressed Coconut Oil',
      'Olive Oil',
      'Unrefined Shea Butter',
      'Castor Oil',
      'Herbal Turmeric Powder',
    ],
    stockStatus: 'in_stock',
    batchReadyLabel: 'Ready now',
    isActive: true,
    isMostLoved: false,
    deletedAt: null,
  },
  {
    id: 'neem',
    productType: 'soap',
    name: 'Neem',
    shortTag: 'Clarifying Herbal',
    categories: ['oily-blemish', 'cooling'],
    skinType: 'Oily & Blemish-Prone Skin',
    price: 120,
    weight: '90–100g molded bar',
    cureTime: '4–6 weeks air-cured',
    aroma: 'Crisp garden neem',
    image: '/images/neem.jpg',
    summary:
      'Traditional antibacterial neem leaf and oil crafted into a gentle, everyday purifying bar.',
    whyLove:
      'Balances excess oil and calms breakouts softly—without the stripping feeling of chemical cleansers.',
    ingredients: [
      'Cold-Pressed Coconut Oil',
      'Olive Oil',
      'Castor Oil',
      'Neem Oil',
      'Neem Leaf Powder',
    ],
    stockStatus: 'in_stock',
    batchReadyLabel: 'Ready now',
    isActive: true,
    isMostLoved: false,
    deletedAt: null,
  },
  {
    id: 'nutmeg',
    productType: 'soap',
    name: 'Nutmeg',
    shortTag: 'Warm Glow & Clarity',
    categories: ['glow', 'oily-blemish'],
    skinType: 'Combination & Blemish-Prone Skin',
    price: 140,
    weight: '90–100g molded bar',
    cureTime: '4–6 weeks air-cured',
    aroma: 'Cozy gentle nutmeg spice',
    image: '/images/nutmeg.jpg',
    summary:
      'Fine nutmeg blended into moisturizing plant oils to gently refine texture and brighten marks.',
    whyLove:
      'A comforting small-batch bar valued for supporting clearer, smoother-looking skin over time.',
    ingredients: [
      'Cold-Pressed Coconut Oil',
      'Olive Oil',
      'Shea Butter',
      'Castor Oil',
      'Fine Nutmeg Powder',
    ],
    stockStatus: 'in_stock',
    batchReadyLabel: 'Ready now',
    isActive: true,
    isMostLoved: false,
    deletedAt: null,
  },
  {
    id: 'choco-lip-balm',
    productType: 'lip_balm',
    name: 'Choco Lip Balm',
    shortTag: 'Rich Moisture',
    categories: ['dry-sensitive', 'everyday'],
    skinType: 'Dry & Chapped Lips',
    price: 80,
    weight: '8g',
    cureTime: 'Freshly poured',
    aroma: 'Natural warm cocoa',
    image: '/images/choco-lip-balm.jpg',
    summary:
      'Nourishing chocolate-butter lip balm crafted in small batches to keep lips soft and supple.',
    whyLove:
      'Locks in lasting natural hydration with zero mineral oil, parabens, or artificial flavors.',
    ingredients: ['Cocoa Butter', 'Shea Butter', 'Sweet Almond Oil', 'Beeswax'],
    stockStatus: 'in_stock',
    batchReadyLabel: 'Ready now',
    isActive: true,
    isMostLoved: false,
    deletedAt: null,
  },
  {
    id: 'pink-lip-balm',
    productType: 'lip_balm',
    name: 'Pink Lip Balm',
    shortTag: 'Soft Tinted Care',
    categories: ['dry-sensitive', 'glow'],
    skinType: 'Dry & Dull Lips',
    price: 80,
    weight: '8g',
    cureTime: 'Freshly poured',
    aroma: 'Delicate soft botanical',
    image: '/images/pink-lip-balm.jpg',
    summary:
      'A gentle moisturizing lip balm offering a soft natural rosy feel for everyday wear.',
    whyLove:
      'Deeply conditions dry lips while adding a subtle healthy tint without synthetic dyes.',
    ingredients: [
      'Shea Butter',
      'Cocoa Butter',
      'Sweet Almond Oil',
      'Beeswax',
      'Natural Botanical Tint',
    ],
    stockStatus: 'in_stock',
    batchReadyLabel: 'Ready now',
    isActive: true,
    isMostLoved: false,
    deletedAt: null,
  },
  {
    id: 'magnetised-hair-oil',
    productType: 'hair_oil',
    name: 'Magnetised Hair Oil',
    shortTag: 'Nourishing Herbal Oil',
    categories: ['everyday', 'cooling'],
    skinType: 'All Hair & Scalp Types',
    price: 199,
    weight: '100ml',
    cureTime: 'Slow herbal infusion · 4–5 days magnetised',
    aroma: 'Pure herbal oil',
    image: '/images/magnetised-hair-oil.jpg',
    summary:
      'Small-batch herbal hair oil infused with 10 botanicals and placed between strong magnets for 4–5 days to support deeper scalp absorption, circulation, and stronger roots.',
    whyLove:
      'After slow herbal infusion, each bottle is placed between strong magnets for 4–5 days—a traditional magnetising step believed to energise the oil, enhance scalp micro-circulation, improve nutrient absorption into hair follicles, and promote thicker, healthier-looking hair without mineral oil or silicones.',
    ingredients: [
      'Cold-Pressed Plant Oils',
      'Aloe Vera',
      'Fenugreek Seeds',
      'Shoe Flower (Hibiscus)',
      'Amla',
      'Neem Leaves',
      'Nigella Seeds',
      'Rosemary',
      'Avarampoo',
      'Dry Rose Petals',
      'Vettiver Roots',
    ],
    stockStatus: 'in_stock',
    batchReadyLabel: 'Ready now',
    isActive: true,
    isMostLoved: false,
    deletedAt: null,
  },
];

export const SKIN_CHOICES = [
  { id: 'multani-mitti', label: 'Oily or shiny skin' },
  { id: 'neem', label: 'Breakout-prone skin' },
  { id: 'turmeric', label: 'Dull or uneven tone' },
  { id: 'avarampoo', label: 'Dry or sensitive skin' },
  { id: 'sandalwood', label: 'Normal, seeking calm glow' },
  { id: 'vettiver', label: 'Warm, sweaty or tired skin' },
];

export const SKIN_GUIDE_COPY = {
  'multani-mitti':
    "Best for fresh oil control. Traditional Fuller's earth clay keeps oily and combination skin balanced and smooth.",
  neem: 'Best for clarifying balance. Traditional neem leaf and oil keep blemish-prone skin feeling clean and calm.',
  turmeric:
    'Best for natural radiance. Pure herbal turmeric gently brightens tired, uneven skin tones.',
  avarampoo:
    'Best for gentle comfort. Heirloom avarampoo petals soothe dryness and keep delicate skin soft.',
  sandalwood:
    'Best for serene daily care. Classic sandalwood gently calms and leaves a smooth, velvety feel.',
  vettiver:
    'Best for cooling freshness. Earthy vettiver roots refresh warm, tired skin after long days.',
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
