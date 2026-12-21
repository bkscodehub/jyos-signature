/* ==========================================================================
   Jyo's Signature — Interactive Catalog, Skin Guide & WhatsApp Order Builder
   Replace WHATSAPP_NUMBER below with your real number (country code + number).
   ========================================================================== */

const WHATSAPP_NUMBER = '919952965194'; // Placeholder — update before launch
const FREE_SHIPPING_THRESHOLD = 999;

const SOAPS = [
  {
    id: 'turmeric',
    name: 'Turmeric, Saffron & Honey',
    shortTag: 'Brightening & Glow',
    categories: ['glow', 'everyday'],
    skinType: 'Normal, Dull & Uneven Skin',
    price: 260,
    weight: '100g hand-cut bar',
    cureTime: '5 weeks air-cured',
    aroma: 'Warm honey & subtle earthy spice',
    image: 'images/turmeric.jpg',
    summary: 'A golden brightening bar infused with wild kasturi turmeric, Kashmiri saffron threads, and raw forest honey.',
    whyLove: 'Gently lifts dullness and leaves skin naturally radiant while raw honey locks in soft, bouncy moisture without any artificial dyes.',
    ingredients: [
      'Cold-Pressed Coconut Oil',
      'Extra Virgin Olive Oil',
      'Unrefined Shea Butter',
      'Castor Oil',
      'Kasturi Turmeric',
      'Saffron Strands',
      'Raw Honey',
      'Sweet Orange Essential Oil'
    ]
  },
  {
    id: 'neem',
    name: 'Neem, Tulsi & Tea Tree',
    shortTag: 'Clarifying Herbal',
    categories: ['oily-blemish', 'cooling'],
    skinType: 'Oily & Blemish-Prone Skin',
    price: 230,
    weight: '100g hand-cut bar',
    cureTime: '6 weeks air-cured',
    aroma: 'Crisp garden neem & fresh tulsi',
    image: 'images/neem.jpg',
    summary: 'Traditional antibacterial neem and sacred tulsi leaf paired with pure tea tree essential oil for clean, calm skin.',
    whyLove: 'Balances excess oil and calms angry bumps gently—without the harsh stripping feeling of chemical anti-acne cleansers.',
    ingredients: [
      'Cold-Pressed Coconut Oil',
      'Olive Oil',
      'Neem Oil',
      'Fresh Neem Leaf Infusion',
      'Tulsi Leaf Powder',
      'French Green Clay',
      'Pure Tea Tree Essential Oil'
    ]
  },
  {
    id: 'lavender',
    name: 'Lavender & Colloidal Oatmeal',
    shortTag: 'Ultra-Gentle Calm',
    categories: ['dry-sensitive', 'everyday'],
    skinType: 'Dry, Tight & Sensitive Skin',
    price: 250,
    weight: '100g hand-cut bar',
    cureTime: '5 weeks air-cured',
    aroma: 'Soft floral lavender & warm oats',
    image: 'images/lavender.jpg',
    summary: 'Silky finely ground oats suspended in creamy shea butter with calming lavender essential oil.',
    whyLove: 'Creates a soothing milky lather that comforts dry, flaky, or easily irritated skin—ideal for relaxing evening showers.',
    ingredients: [
      'Unrefined Shea Butter',
      'Sweet Almond Oil',
      'Olive Oil',
      'Cold-Pressed Coconut Oil',
      'Colloidal Oatmeal',
      'Natural Purple Clay',
      'Pure Lavender Essential Oil'
    ]
  },
  {
    id: 'sandalwood',
    name: 'Sandalwood, Rose & Clay',
    shortTag: 'Velvet Glow',
    categories: ['glow', 'dry-sensitive'],
    skinType: 'Normal to Dry & Delicate Skin',
    price: 270,
    weight: '100g hand-cut bar',
    cureTime: '6 weeks air-cured',
    aroma: 'Woody sandalwood & fresh rose petals',
    image: 'images/sandalwood.jpg',
    summary: 'Heirloom sandalwood and sun-dried rose petals swirled with gentle pink kaolin clay for velvety smooth skin.',
    whyLove: 'A timeless spa-like bar that softly polishes and calms redness while leaving a whisper of peaceful woody-floral aroma.',
    ingredients: [
      'Olive Oil',
      'Cold-Pressed Coconut Oil',
      'Shea & Cocoa Butter',
      'Sandalwood Powder',
      'Dried Rose Petal Infusion',
      'Pink Kaolin Clay',
      'Rose Geranium Essential Oil'
    ]
  },
  {
    id: 'aloe',
    name: 'Aloe Vera & Cucumber',
    shortTag: 'Daily Hydration',
    categories: ['everyday', 'dry-sensitive', 'cooling'],
    skinType: 'All Skin Types & Sensitive',
    price: 220,
    weight: '100g hand-cut bar',
    cureTime: '4–5 weeks air-cured',
    aroma: 'Fresh dew & cooling green cucumber',
    image: 'images/aloe.svg',
    summary: 'Fresh home-scooped aloe gel and cool cucumber juice blended into a light, hydrating everyday family bar.',
    whyLove: 'Perfect for hot mornings and sun-kissed skin. Leaves zero residue—just clean, refreshed, comfortable hydration for the whole family.',
    ingredients: [
      'Fresh Aloe Vera Gel',
      'Cucumber Juice',
      'Olive Oil',
      'Cold-Pressed Coconut Oil',
      'Castor Oil',
      'White Kaolin Clay',
      'Gentle Spearmint Essential Oil'
    ]
  },
  {
    id: 'charcoal',
    name: 'Activated Charcoal & Peppermint',
    shortTag: 'Cooling Detox',
    categories: ['cooling', 'oily-blemish'],
    skinType: 'Oily, Combination & Congested Skin',
    price: 240,
    weight: '100g hand-cut bar',
    cureTime: '6 weeks air-cured',
    aroma: 'Brisk cooling peppermint leaf',
    image: 'images/charcoal.svg',
    summary: 'Fine coconut-shell activated charcoal marbled with creamy plant oils and a refreshing splash of peppermint.',
    whyLove: 'Draws out everyday dust, sweat, and urban buildup from pores while giving a crisp, invigorating tingle after workouts or long commutes.',
    ingredients: [
      'Cold-Pressed Coconut Oil',
      'Olive Oil',
      'Castor Oil',
      'Shea Butter',
      'Activated Coconut Charcoal',
      'Pure Peppermint Essential Oil'
    ]
  }
];

const SKIN_GUIDE_COPY = {
  lavender: 'Best for comfort and moisture. Colloidal oats cushion dry, tight skin while pure lavender helps you unwind.',
  neem: 'Best for clarifying balance. Traditional neem, tulsi, and tea tree keep oily and breakout-prone skin feeling clear.',
  turmeric: 'Best for natural radiance. Wild turmeric, saffron, and raw honey gently awaken tired, uneven skin tones.',
  aloe: 'Best for delicate daily care. Fresh aloe vera and cool cucumber calm sensitivity without any heavy scent.',
  sandalwood: 'Best for serene indulgence. Sandalwood and pink clay gently polish and soothe for a soft, petal-smooth feel.',
  charcoal: 'Best for deep freshness. Coconut charcoal lifts away sweat and city grime with a crisp peppermint finish.'
};

// State
let activeFilter = 'all';
let bag = loadBag();

function loadBag() {
  try {
    const raw = localStorage.getItem('jyos_bag');
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveBag() {
  try {
    localStorage.setItem('jyos_bag', JSON.stringify(bag));
  } catch {
    // ignore storage errors
  }
}

// DOM Refs
const productGrid = document.getElementById('productGrid');
const filterBar = document.getElementById('filterBar');
const skinChoices = document.getElementById('skinChoices');
const skinGuideResult = document.getElementById('skinGuideResult');
const bagDrawer = document.getElementById('bagDrawer');
const bagBackdrop = document.getElementById('bagBackdrop');
const bagCount = document.getElementById('bagCount');
const bagItems = document.getElementById('bagItems');
const bagForm = document.getElementById('bagForm');
const bagFooter = document.getElementById('bagFooter');
const bagSubtotal = document.getElementById('bagSubtotal');
const shippingNote = document.getElementById('shippingNote');
const waMessagePreview = document.getElementById('waMessagePreview');
const sendWhatsAppBtn = document.getElementById('sendWhatsAppBtn');
const copyOrderBtn = document.getElementById('copyOrderBtn');
const customerName = document.getElementById('customerName');
const customerCity = document.getElementById('customerCity');
const customerNote = document.getElementById('customerNote');
const modalBackdrop = document.getElementById('productModalBackdrop');
const modalBody = document.getElementById('modalBody');
const toast = document.getElementById('toast');

// Render Product Cards
function renderProducts() {
  const list = activeFilter === 'all'
    ? SOAPS
    : SOAPS.filter(soap => soap.categories.includes(activeFilter));

  productGrid.innerHTML = list.map(soap => `
    <article class="product-card">
      <button class="product-img-wrap" data-view="${soap.id}" aria-label="View details for ${soap.name}">
        <img src="${soap.image}" alt="${soap.name} handmade cold-process soap bar" loading="lazy" />
        <span class="product-tag">${soap.shortTag}</span>
      </button>
      <div class="product-body">
        <div class="product-meta">
          <span>${soap.skinType}</span>
        </div>
        <button class="product-title" data-view="${soap.id}">${soap.name}</button>
        <p class="product-desc">${soap.summary}</p>
        <div class="product-footer">
          <div class="price-block">
            <strong>₹${soap.price}</strong>
            <span>${soap.weight}</span>
          </div>
          <div class="card-actions">
            <button class="btn-link-subtle" data-view="${soap.id}">Details</button>
            <button class="btn-add" data-add="${soap.id}">+ Add</button>
          </div>
        </div>
      </div>
    </article>
  `).join('');
}

// Render Skin Guide Result
function renderSkinMatch(soapId) {
  const soap = SOAPS.find(s => s.id === soapId) || SOAPS[2];
  skinGuideResult.innerHTML = `
    <img src="${soap.image}" alt="${soap.name}" />
    <div>
      <span class="match-kicker">Recommended Match</span>
      <h3>${soap.name}</h3>
      <p>${SKIN_GUIDE_COPY[soap.id]}</p>
      <div class="match-actions">
        <button class="btn-add" data-add="${soap.id}">Add to Bag &middot; ₹${soap.price}</button>
        <button class="btn-link-subtle" data-view="${soap.id}">Read Ingredients</button>
      </div>
    </div>
  `;
}

// Bag Logic
function getBagEntries() {
  return Object.entries(bag)
    .map(([id, qty]) => {
      const soap = SOAPS.find(s => s.id === id);
      return soap && qty > 0 ? { soap, qty } : null;
    })
    .filter(Boolean);
}

function getTotalCount() {
  return getBagEntries().reduce((sum, entry) => sum + entry.qty, 0);
}

function getSubtotal() {
  return getBagEntries().reduce((sum, entry) => sum + entry.soap.price * entry.qty, 0);
}

function buildWhatsAppMessage() {
  const entries = getBagEntries();
  if (entries.length === 0) {
    return "Hello Jyo's Signature! I'd love to know more about your handmade cold-process soaps.";
  }

  const lines = [
    "Hello Jyo's Signature! I'd like to place an order:",
    ''
  ];

  entries.forEach(({ soap, qty }) => {
    lines.push(`• ${soap.name} x ${qty} = ₹${soap.price * qty}`);
  });

  const subtotal = getSubtotal();
  lines.push('');
  lines.push(`Estimated Total: ₹${subtotal}${subtotal >= FREE_SHIPPING_THRESHOLD ? ' (Free shipping eligible)' : ''}`);

  const name = customerName.value.trim();
  const city = customerCity.value.trim();
  const note = customerNote.value.trim();

  if (name) lines.push(`Name: ${name}`);
  if (city) lines.push(`City / Pincode: ${city}`);
  if (note) lines.push(`Note: ${note}`);

  lines.push('');
  lines.push('Please confirm availability and payment details. Thank you!');
  return lines.join('\n');
}

function buildWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function renderBag() {
  const entries = getBagEntries();
  const count = getTotalCount();
  const subtotal = getSubtotal();

  bagCount.textContent = count;

  if (subtotal === 0) {
    shippingNote.textContent = `Free shipping on orders above ₹${FREE_SHIPPING_THRESHOLD}`;
  } else if (subtotal < FREE_SHIPPING_THRESHOLD) {
    shippingNote.textContent = `Add ₹${FREE_SHIPPING_THRESHOLD - subtotal} more to unlock free shipping!`;
  } else {
    shippingNote.textContent = 'Yay! Your order qualifies for free shipping.';
  }

  if (entries.length === 0) {
    bagItems.innerHTML = `
      <div class="bag-empty">
        <h4>Your soap bag is empty</h4>
        <p>Pick your favorite cold-process bars to automatically prepare a WhatsApp or Instagram DM order message.</p>
        <button class="btn btn-primary" id="emptyBrowseBtn">Browse Soaps</button>
      </div>
    `;
    bagForm.hidden = true;
    bagFooter.hidden = true;

    const emptyBtn = document.getElementById('emptyBrowseBtn');
    if (emptyBtn) {
      emptyBtn.addEventListener('click', () => {
        closeBag();
        document.getElementById('collection').scrollIntoView({ behavior: 'smooth' });
      });
    }
    return;
  }

  bagItems.innerHTML = entries.map(({ soap, qty }) => `
    <div class="bag-item">
      <img src="${soap.image}" alt="${soap.name}" />
      <div>
        <div class="bag-item-top">
          <span class="bag-item-name">${soap.name}</span>
          <button class="bag-remove" data-remove="${soap.id}">Remove</button>
        </div>
        <div class="bag-item-bottom">
          <div class="qty-control">
            <button data-dec="${soap.id}" aria-label="Decrease quantity">&minus;</button>
            <span>${qty}</span>
            <button data-inc="${soap.id}" aria-label="Increase quantity">+</button>
          </div>
          <span class="bag-item-price">₹${soap.price * qty}</span>
        </div>
      </div>
    </div>
  `).join('');

  bagForm.hidden = false;
  bagFooter.hidden = false;
  bagSubtotal.textContent = `₹${subtotal}`;
  updateWhatsAppPreview();
}

function updateWhatsAppPreview() {
  const message = buildWhatsAppMessage();
  waMessagePreview.textContent = message;
  sendWhatsAppBtn.href = buildWhatsAppUrl(message);
}

function addToBag(soapId, openDrawer = false) {
  const soap = SOAPS.find(s => s.id === soapId);
  if (!soap) return;
  bag[soapId] = (bag[soapId] || 0) + 1;
  saveBag();
  renderBag();
  showToast(`Added ${soap.name} to your bag`);
  if (openDrawer) openBag();
}

function openBag() {
  bagBackdrop.hidden = false;
  bagDrawer.classList.add('open');
  bagDrawer.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeBag() {
  bagBackdrop.hidden = true;
  bagDrawer.classList.remove('open');
  bagDrawer.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

// Product Detail Modal
function openProductModal(soapId) {
  const soap = SOAPS.find(s => s.id === soapId);
  if (!soap) return;

  const quickMsg = `Hello Jyo's Signature! I'd like to order ${soap.name} (₹${soap.price}). Please share availability!`;

  modalBody.innerHTML = `
    <div class="modal-grid">
      <div class="modal-img">
        <img src="${soap.image}" alt="${soap.name} handmade soap bar" />
      </div>
      <div class="modal-details">
        <span class="match-kicker">${soap.shortTag}</span>
        <h3 id="modalTitle">${soap.name}</h3>
        <div class="modal-price">₹${soap.price} <span>&middot; ${soap.weight}</span></div>
        <p>${soap.whyLove}</p>
        <div class="modal-meta-row">
          <div><strong>Aroma</strong>${soap.aroma}</div>
          <div><strong>Curing</strong>${soap.cureTime}</div>
        </div>
        <div>
          <div class="modal-section-label">Full Natural Ingredients</div>
          <div class="ingredient-pills">
            ${soap.ingredients.map(i => `<span>${i}</span>`).join('')}
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-primary btn-full" data-modal-add="${soap.id}">Add to Order Bag &middot; ₹${soap.price}</button>
          <a class="btn btn-outline btn-full" href="${buildWhatsAppUrl(quickMsg)}" target="_blank" rel="noopener">Quick Order Just This Bar</a>
        </div>
      </div>
    </div>
  `;

  modalBackdrop.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeProductModal() {
  modalBackdrop.hidden = true;
  document.body.style.overflow = '';
}

// Toast
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}

// Event Listeners
filterBar.addEventListener('click', e => {
  const btn = e.target.closest('.filter-chip');
  if (!btn) return;
  activeFilter = btn.dataset.filter;
  filterBar.querySelectorAll('.filter-chip').forEach(chip => {
    const isActive = chip === btn;
    chip.classList.toggle('active', isActive);
    chip.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });
  renderProducts();
});

skinChoices.addEventListener('click', e => {
  const btn = e.target.closest('.skin-choice');
  if (!btn) return;
  skinChoices.querySelectorAll('.skin-choice').forEach(c => c.classList.toggle('active', c === btn));
  renderSkinMatch(btn.dataset.match);
});

document.addEventListener('click', e => {
  const addBtn = e.target.closest('[data-add]');
  if (addBtn) {
    addToBag(addBtn.dataset.add);
    return;
  }

  const viewBtn = e.target.closest('[data-view]');
  if (viewBtn) {
    openProductModal(viewBtn.dataset.view);
    return;
  }

  const modalAdd = e.target.closest('[data-modal-add]');
  if (modalAdd) {
    const id = modalAdd.dataset.modalAdd;
    closeProductModal();
    addToBag(id, true);
    return;
  }

  const incBtn = e.target.closest('[data-inc]');
  if (incBtn) {
    const id = incBtn.dataset.inc;
    bag[id] = (bag[id] || 0) + 1;
    saveBag();
    renderBag();
    return;
  }

  const decBtn = e.target.closest('[data-dec]');
  if (decBtn) {
    const id = decBtn.dataset.dec;
    if (bag[id] > 1) bag[id] -= 1;
    else delete bag[id];
    saveBag();
    renderBag();
    return;
  }

  const remBtn = e.target.closest('[data-remove]');
  if (remBtn) {
    delete bag[remBtn.dataset.remove];
    saveBag();
    renderBag();
  }
});

[customerName, customerCity, customerNote].forEach(input => {
  input.addEventListener('input', updateWhatsAppPreview);
});

copyOrderBtn.addEventListener('click', async () => {
  const msg = buildWhatsAppMessage();
  try {
    await navigator.clipboard.writeText(msg);
    showToast('Order summary copied! Paste in WhatsApp or Instagram DM.');
  } catch {
    showToast('Could not copy automatically—select the preview text above.');
  }
});

document.getElementById('openBagBtn').addEventListener('click', openBag);
document.getElementById('heroOrderBtn').addEventListener('click', openBag);
document.getElementById('ctaOpenBagBtn').addEventListener('click', openBag);
document.getElementById('closeBagBtn').addEventListener('click', closeBag);
bagBackdrop.addEventListener('click', closeBag);

document.getElementById('closeModalBtn').addEventListener('click', closeProductModal);
modalBackdrop.addEventListener('click', e => {
  if (e.target === modalBackdrop) closeProductModal();
});

document.getElementById('footerWaLink').href = buildWhatsAppUrl(
  "Hello Jyo's Signature! I'd love to learn more about your cold-process handmade soaps."
);
document.getElementById('footerWaLink').target = '_blank';
document.getElementById('footerWaLink').rel = 'noopener';

// Mobile menu
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileNav = document.getElementById('mobileNav');
mobileMenuBtn.addEventListener('click', () => {
  const open = mobileNav.classList.toggle('open');
  mobileNav.hidden = !open;
  mobileMenuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
});
mobileNav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    mobileNav.classList.remove('open');
    mobileNav.hidden = true;
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
  });
});

// Close overlays with Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (!modalBackdrop.hidden) closeProductModal();
    if (bagDrawer.classList.contains('open')) closeBag();
  }
});

// Initialize
renderProducts();
renderSkinMatch('lavender');
renderBag();
