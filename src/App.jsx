import { useCallback, useEffect, useRef, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { BagDrawer } from './components/BagDrawer';
import { Header } from './components/Header';
import {
  isNewYear2027Active,
  NEW_YEAR_2027_END_MS,
  NewYearFestiveOverlay,
  NewYearPopup,
} from './components/NewYearCelebration';
import { ProductModal } from './components/ProductModal';
import { ReviewsAdminPanel } from './components/ReviewsAdminPanel';
import { ReviewsSection } from './components/ReviewsSection';
import { TeamAdminPanel } from './components/TeamAdminPanel';
import {
  buildWhatsAppUrl,
  FILTER_OPTIONS,
  PRODUCT_TYPE_ORDER,
  PRODUCT_TYPES,
  SKIN_CHOICES,
  SKIN_GUIDE_COPY,
  STOCK_STATUS_META,
} from './data/soaps';
import { useAuth } from './hooks/useAuth';
import { useCatalog } from './hooks/useCatalog';
import { useReviews } from './hooks/useReviews';

function loadInitialBag() {
  try {
    const raw = localStorage.getItem('jyos_bag');
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const clean = {};
    Object.entries(parsed).forEach(([key, value]) => {
      const qty = Number(value);
      if (key && Number.isInteger(qty) && qty >= 1 && qty <= 99) {
        clean[key] = qty;
      }
    });
    return clean;
  } catch {
    return {};
  }
}

export default function App() {
  const [bag, setBag] = useState(loadInitialBag);
  const [activeTypeFilter, setActiveTypeFilter] = useState('all');
  const [activeFilter, setActiveFilter] = useState('all');
  const [activeSkinMatch, setActiveSkinMatch] = useState('sandalwood');
  const [selectedSoapId, setSelectedSoapId] = useState(null);
  const [modalTab, setModalTab] = useState('details');
  const [reviewPreselectId, setReviewPreselectId] = useState('');
  const [reviewFormSignal, setReviewFormSignal] = useState(0);
  const [bagOpen, setBagOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [reviewsAdminOpen, setReviewsAdminOpen] = useState(false);
  const [teamAdminOpen, setTeamAdminOpen] = useState(false);
  const [newYearActive, setNewYearActive] = useState(() => isNewYear2027Active());
  const [newYearPopupOpen, setNewYearPopupOpen] = useState(() =>
    isNewYear2027Active()
  );
  const [toastMsg, setToastMsg] = useState('');
  const toastTimerRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 3200);
  }, []);

  const {
    user,
    allowedProfile,
    displayName,
    loading: authLoading,
    signInWithGoogle,
    signOut,
  } = useAuth(showToast);
  const userRole = allowedProfile?.role || 'family';
  const {
    products,
    activeProducts,
    catalogSource,
    catalogTable,
    reloadCatalog,
    addProduct,
    updateProduct,
    setProductActive,
    setMostLovedProduct,
  } = useCatalog(user?.id || 'anon');
  const {
    reviews,
    allReviews,
    ratingByProduct,
    reviewsSource,
    reloadReviews,
    submitReview,
    setReviewApproved,
    deleteReview,
  } = useReviews(user?.id || 'anon');

  useEffect(() => {
    if (!user) {
      if (adminOpen) setAdminOpen(false);
      if (reviewsAdminOpen) setReviewsAdminOpen(false);
      if (teamAdminOpen) setTeamAdminOpen(false);
    }
  }, [user, adminOpen, reviewsAdminOpen, teamAdminOpen]);

  useEffect(() => {
    try {
      localStorage.setItem('jyos_bag', JSON.stringify(bag));
    } catch {
      // ignore storage errors
    }
  }, [bag]);

  useEffect(() => {
    if (!newYearActive) return undefined;
    const remaining = NEW_YEAR_2027_END_MS - Date.now();
    if (remaining <= 0) {
      setNewYearActive(false);
      setNewYearPopupOpen(false);
      return undefined;
    }
    const timer = setTimeout(() => {
      setNewYearActive(false);
      setNewYearPopupOpen(false);
    }, Math.min(remaining, 2147483647));
    return () => clearTimeout(timer);
  }, [newYearActive]);

  useEffect(() => {
    if (
      bagOpen ||
      selectedSoapId ||
      adminOpen ||
      reviewsAdminOpen ||
      teamAdminOpen ||
      (newYearActive && newYearPopupOpen)
    ) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [
    bagOpen,
    selectedSoapId,
    adminOpen,
    reviewsAdminOpen,
    teamAdminOpen,
    newYearActive,
    newYearPopupOpen,
  ]);

  useEffect(() => () => clearTimeout(toastTimerRef.current), []);

  const bagCount = Object.values(bag).reduce((sum, qty) => sum + (qty > 0 ? qty : 0), 0);

  const availableTypeTabs = (() => {
    const countsByType = {};
    activeProducts.forEach((p) => {
      const t = p.productType || 'soap';
      countsByType[t] = (countsByType[t] || 0) + 1;
    });
    const types = Object.keys(countsByType);
    if (types.length < 2) return [];
    return [
      { id: 'all', label: `All Products (${activeProducts.length})` },
      ...types.map((t) => ({
        id: t,
        label: `${PRODUCT_TYPES[t]?.plural || t} (${countsByType[t]})`,
      })),
    ];
  })();

  const effectiveTypeFilter =
    activeTypeFilter !== 'all' &&
    availableTypeTabs.some((tab) => tab.id === activeTypeFilter)
      ? activeTypeFilter
      : 'all';

  const typeFilteredProducts =
    effectiveTypeFilter === 'all'
      ? activeProducts
      : activeProducts.filter(
          (item) => (item.productType || 'soap') === effectiveTypeFilter
        );

  const filteredProducts =
    activeFilter === 'all'
      ? typeFilteredProducts
      : typeFilteredProducts.filter((item) => item.categories.includes(activeFilter));

  const groupedProductSections = (() => {
    const groups = {};
    filteredProducts.forEach((item) => {
      const type = item.productType || 'soap';
      if (!groups[type]) groups[type] = [];
      groups[type].push(item);
    });
    const orderedKeys = [
      ...PRODUCT_TYPE_ORDER.filter((key) => groups[key]?.length > 0),
      ...Object.keys(groups).filter((key) => !PRODUCT_TYPE_ORDER.includes(key)),
    ];
    return orderedKeys.map((typeKey) => {
      const meta = PRODUCT_TYPES[typeKey] || {
        sectionTitle: typeKey,
        sectionDesc: '',
        label: typeKey,
      };
      return {
        typeKey,
        title: meta.sectionTitle || meta.plural || meta.label,
        desc: meta.sectionDesc || '',
        items: groups[typeKey],
      };
    });
  })();

  const openProductModal = (productId, tab = 'details') => {
    setModalTab(tab);
    setSelectedSoapId(productId);
  };

  const handleWriteReviewFromModal = (productId) => {
    setSelectedSoapId(null);
    setReviewPreselectId(productId);
    setReviewFormSignal((n) => n + 1);
    setTimeout(() => {
      document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const featuredSoap =
    activeProducts.find((p) => p.isMostLoved) ||
    activeProducts.find((p) => p.id === 'multani-mitti') ||
    activeProducts[0] ||
    null;
  const matchedSoap =
    activeProducts.find((s) => s.id === activeSkinMatch) ||
    activeProducts.find((s) => s.productType === 'soap') ||
    activeProducts[0] ||
    null;
  const selectedSoap = selectedSoapId
    ? activeProducts.find((s) => s.id === selectedSoapId) || null
    : null;

  const addToBag = (soapId, openAfter = false) => {
    const soap = activeProducts.find((s) => s.id === soapId);
    if (!soap || soap.stockStatus === 'sold_out') return;
    setBag((prev) => ({ ...prev, [soapId]: (prev[soapId] || 0) + 1 }));
    showToast(`Added ${soap.name} to your bag`);
    if (openAfter) setBagOpen(true);
  };

  const incrementItem = (soapId) => {
    setBag((prev) => ({ ...prev, [soapId]: (prev[soapId] || 0) + 1 }));
  };

  const decrementItem = (soapId) => {
    setBag((prev) => {
      const next = { ...prev };
      if (next[soapId] > 1) next[soapId] -= 1;
      else delete next[soapId];
      return next;
    });
  };

  const removeItem = (soapId) => {
    setBag((prev) => {
      const next = { ...prev };
      delete next[soapId];
      return next;
    });
  };

  const scrollToCollection = () => {
    setBagOpen(false);
    document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
  };

  const footerWaUrl = buildWhatsAppUrl(
    "Hello Jyo's Signature! I'd love to learn more about your cold-process handmade soaps."
  );

  return (
    <>
      {newYearActive && <NewYearFestiveOverlay />}
      <Header
        bagCount={bagCount}
        onOpenBag={() => setBagOpen(true)}
        onOpenAdmin={() => setAdminOpen(true)}
        onOpenReviewsAdmin={() => setReviewsAdminOpen(true)}
        onOpenTeamAdmin={() => setTeamAdminOpen(true)}
        user={user}
        userRole={userRole}
        displayName={displayName}
        authLoading={authLoading}
        onSignIn={signInWithGoogle}
        onSignOut={signOut}
        showNewYearBanner={newYearActive}
        onOpenNewYearPopup={() => setNewYearPopupOpen(true)}
      />

      <main>
        {/* Hero */}
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">
                <span className="dot" aria-hidden="true" />
                Cold-Process &middot; Zero Harsh Chemicals
              </p>
              <h1>
                Pure herbs, slow-cured for <em>gentler</em> skin.
              </h1>
              <p className="hero-lead">
                Thoughtfully handmade in small home batches using cold-pressed plant oils, whole botanicals, and traditional curing&mdash;never sulfates, parabens, or synthetic perfumes.
              </p>
              <div className="hero-ctas">
                <a href="#collection" className="btn btn-primary">
                  Explore the Collection
                </a>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setBagOpen(true)}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                  </svg>
                  Order via WhatsApp
                </button>
              </div>
              <div className="hero-stats">
                <div>
                  <strong>4&ndash;6 Wks</strong>
                  <span>Air-cured naturally</span>
                </div>
                <div>
                  <strong>100%</strong>
                  <span>Herbal &amp; plant-based</span>
                </div>
                <div>
                  <strong>0%</strong>
                  <span>SLS, parabens &amp; dyes</span>
                </div>
              </div>
            </div>

            <div className="hero-visual">
              <div className="hero-img-frame">
                <img
                  src={featuredSoap?.image || '/images/hero.jpg'}
                  alt={
                    featuredSoap
                      ? `${featuredSoap.name} — Jyo's Signature`
                      : "Assorted cold-process handmade herbal soaps by Jyo's Signature"
                  }
                />
              </div>
              {featuredSoap && (
                <button
                  type="button"
                  className="hero-floating-card"
                  onClick={() => openProductModal(featuredSoap.id, 'details')}
                  aria-label={`View details for Most Loved product ${featuredSoap.name}`}
                >
                  <span className="floating-kicker">Most Loved</span>
                  <strong>{featuredSoap.name}</strong>
                  <span>
                    {featuredSoap.shortTag || featuredSoap.skinType} &middot; ₹{featuredSoap.price}
                  </span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Zero Chemical Promise Strip */}
        <section className="promise-strip" aria-label="Our purity commitments">
          <div className="container promise-grid">
            <div className="promise-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="M9 12l2 2 4-4" />
              </svg>
              <span>No SLS or Sulfates</span>
            </div>
            <div className="promise-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M4.9 4.9l14.2 14.2" />
              </svg>
              <span>No Parabens or Dyes</span>
            </div>
            <div className="promise-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3a6 6 0 0 0-6 6c0 4 6 12 6 12s6-8 6-12a6 6 0 0 0-6-6z" />
                <circle cx="12" cy="9" r="2" />
              </svg>
              <span>Pure Essential Oils</span>
            </div>
            <div className="promise-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" />
                <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
              </svg>
              <span>Biodegradable &amp; Kind</span>
            </div>
          </div>
        </section>

        {/* Product Collection */}
        <section className="section" id="collection">
          <div className="container">
            <div className="section-head">
              <div>
                <p className="eyebrow">Small-Batch Apothecary</p>
                <h2>Our Signature Collection</h2>
              </div>
              <p className="section-sub">
                Add your favorite bars to your Order Bag, then send your pre-filled list directly on WhatsApp or Instagram DM.
              </p>
            </div>

            {availableTypeTabs.length > 0 && (
              <div
                className="filter-bar type-filter-bar"
                role="tablist"
                aria-label="Filter products by category"
              >
                {availableTypeTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={effectiveTypeFilter === tab.id}
                    className={`filter-chip filter-chip-type${
                      effectiveTypeFilter === tab.id ? ' active' : ''
                    }`}
                    onClick={() => setActiveTypeFilter(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            <div className="filter-bar" role="tablist" aria-label="Filter products by concern">
              {FILTER_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === option.id}
                  className={`filter-chip${activeFilter === option.id ? ' active' : ''}`}
                  onClick={() => setActiveFilter(option.id)}
                >
                  {option.id === 'all'
                    ? `All Products (${typeFilteredProducts.length})`
                    : option.label}
                </button>
              ))}
            </div>

            {groupedProductSections.length === 0 ? (
              <div className="collection-empty">
                No products match this filter right now. Try another concern or view all products.
              </div>
            ) : (
              groupedProductSections.map((group) => (
                <div className="collection-group" key={group.typeKey}>
                  <div className="collection-group-head">
                    <div>
                      <h3>{group.title}</h3>
                      {group.desc && <p>{group.desc}</p>}
                    </div>
                    <span className="collection-group-count">
                      {group.items.length} item{group.items.length === 1 ? '' : 's'}
                    </span>
                  </div>

                  <div className="product-grid">
                    {group.items.map((soap) => {
                      const statusMeta =
                        STOCK_STATUS_META[soap.stockStatus] || STOCK_STATUS_META.in_stock;
                      const isSoldOut = soap.stockStatus === 'sold_out';
                      const showStockBadge =
                        soap.stockStatus && soap.stockStatus !== 'in_stock';
                      const ratingInfo = ratingByProduct[soap.id];
                      return (
                        <article className="product-card" key={soap.id}>
                          <button
                            type="button"
                            className="product-img-wrap"
                            onClick={() => openProductModal(soap.id, 'details')}
                            aria-label={`View details for ${soap.name}`}
                          >
                            <img src={soap.image} alt={soap.name} loading="lazy" />
                            <span className="product-tag">{soap.shortTag}</span>
                            {showStockBadge && (
                              <span
                                className={`product-stock-badge stock-${statusMeta.tone}`}
                              >
                                {statusMeta.label}
                                {soap.stockStatus === 'curing' && soap.batchReadyLabel
                                  ? ` · ${soap.batchReadyLabel}`
                                  : ''}
                              </span>
                            )}
                          </button>
                          <div className="product-body">
                            <div className="product-meta">
                              <span>{soap.skinType}</span>
                              <button
                                type="button"
                                className={`product-rating-btn${
                                  ratingInfo ? ' has-rating' : ''
                                }`}
                                onClick={() => openProductModal(soap.id, 'reviews')}
                                aria-label={
                                  ratingInfo
                                    ? `Read ${ratingInfo.count} reviews for ${soap.name}`
                                    : `Review ${soap.name}`
                                }
                              >
                                {ratingInfo ? (
                                  <>
                                    <span className="rating-star" aria-hidden="true">
                                      ★
                                    </span>{' '}
                                    {ratingInfo.average.toFixed(1)}{' '}
                                    <span className="rating-count">
                                      ({ratingInfo.count})
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <span aria-hidden="true">☆</span> Review
                                  </>
                                )}
                              </button>
                            </div>
                            <button
                              type="button"
                              className="product-title"
                              onClick={() => openProductModal(soap.id, 'details')}
                            >
                              {soap.name}
                            </button>
                            <p className="product-desc">{soap.summary}</p>
                            <div className="product-footer">
                              <div className="price-block">
                                <strong>₹{soap.price}</strong>
                                <span>{soap.weight}</span>
                              </div>
                              <div className="card-actions">
                                <button
                                  type="button"
                                  className="btn-link-subtle"
                                  onClick={() => openProductModal(soap.id, 'details')}
                                >
                                  Details
                                </button>
                                <button
                                  type="button"
                                  className="btn-add"
                                  disabled={isSoldOut}
                                  onClick={() => addToBag(soap.id)}
                                >
                                  {isSoldOut ? 'Sold Out' : '+ Add'}
                                </button>
                              </div>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Interactive Skin Type Guide */}
        <section className="section section-tinted" id="skin-guide">
          <div className="container">
            <div className="skin-guide-card">
              <div className="skin-guide-left">
                <p className="eyebrow">Not Sure Where to Start?</p>
                <h2>Find your gentle match</h2>
                <p className="skin-guide-desc">
                  Tap how your skin usually feels, and we&apos;ll suggest the cold-process bar crafted for it.
                </p>
                <div className="skin-choices" role="group" aria-label="Choose your skin need">
                  {SKIN_CHOICES.map((choice) => (
                    <button
                      key={choice.id}
                      type="button"
                      className={`skin-choice${activeSkinMatch === choice.id ? ' active' : ''}`}
                      onClick={() => setActiveSkinMatch(choice.id)}
                    >
                      {choice.label}
                    </button>
                  ))}
                </div>
              </div>

              {matchedSoap && (
                <div className="skin-guide-result">
                  <img src={matchedSoap.image} alt={matchedSoap.name} />
                  <div>
                    <span className="match-kicker">Recommended Match</span>
                    <h3>{matchedSoap.name}</h3>
                    <p>{SKIN_GUIDE_COPY[matchedSoap.id] || matchedSoap.summary}</p>
                    <div className="match-actions">
                      <button
                        type="button"
                        className="btn-add"
                        disabled={matchedSoap.stockStatus === 'sold_out'}
                        onClick={() => addToBag(matchedSoap.id)}
                      >
                        {matchedSoap.stockStatus === 'sold_out'
                          ? 'Sold Out'
                          : `Add to Bag · ₹${matchedSoap.price}`}
                      </button>
                      <button
                        type="button"
                        className="btn-link-subtle"
                        onClick={() => setSelectedSoapId(matchedSoap.id)}
                      >
                        Read Ingredients
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Cold-Process Craft Story */}
        <section className="section" id="craft">
          <div className="container craft-grid">
            <div className="craft-media">
              <div className="craft-img-frame">
                <img
                  src="/images/craft.jpg"
                  alt="Hand-cut natural herbal soap bars air-curing on slatted wooden racks in a warm sunlit home studio"
                />
              </div>
              <div className="craft-caption">
                <strong>Why wait 4 to 6 weeks?</strong>
                <span>
                  Patient curing makes every bar harder, creamier, and milder on your skin&mdash;lasting twice as long as hurried soap.
                </span>
              </div>
            </div>

            <div className="craft-content">
              <p className="eyebrow">The Cold-Process Tradition</p>
              <h2>Slow-made with patience, never rushed with heat.</h2>
              <p className="craft-intro">
                Unlike commercial detergent bars stripped of glycerin, our cold-process method preserves natural plant moisture so your skin feels soft right out of the shower.
              </p>

              <ol className="process-steps">
                <li>
                  <span className="step-num">01</span>
                  <div>
                    <h3>Infuse Real Botanicals</h3>
                    <p>Whole turmeric, neem leaves, dried rose petals, and soothing oats are steeped in cold-pressed coconut, olive, and shea oils.</p>
                  </div>
                </li>
                <li>
                  <span className="step-num">02</span>
                  <div>
                    <h3>Low-Temperature Blend</h3>
                    <p>We blend oils gently without boiling, protecting delicate herbal antioxidants, vitamins, and naturally occurring glycerin.</p>
                  </div>
                </li>
                <li>
                  <span className="step-num">03</span>
                  <div>
                    <h3>Hand-Poured &amp; Wire-Cut</h3>
                    <p>Each loaf sets in a wooden mold for 48 hours before being carefully sliced by hand into generous 100g bars.</p>
                  </div>
                </li>
                <li>
                  <span className="step-num">04</span>
                  <div>
                    <h3>4&ndash;6 Week Air Cure</h3>
                    <p>Bars rest on breathable wooden racks until excess moisture evaporates, giving a silky lather and mild skin-loving pH.</p>
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </section>

        {/* Pure Ingredients & No Chemicals Pledge */}
        <section className="section section-deep" id="ingredients">
          <div className="container">
            <div className="section-head head-light">
              <div>
                <p className="eyebrow eyebrow-light">Radical Transparency</p>
                <h2>Honest ingredients you can actually pronounce.</h2>
              </div>
              <p className="section-sub sub-light">
                Every bar is made from scratch&mdash;never melt-and-pour bases, never hidden fillers.
              </p>
            </div>

            <div className="compare-grid">
              <div className="compare-card compare-yes">
                <div className="compare-badge">Always Inside</div>
                <h3>Botanical Goodness</h3>
                <ul>
                  <li>
                    <span className="check">&#10003;</span>
                    <div>
                      <strong>Cold-Pressed Plant Oils</strong>
                      <span>Virgin coconut, olive, castor &amp; unrefined shea butter for creamy lather.</span>
                    </div>
                  </li>
                  <li>
                    <span className="check">&#10003;</span>
                    <div>
                      <strong>Sun-Dried Herbs &amp; Roots</strong>
                      <span>Turmeric, neem, tulsi, saffron, sandalwood &amp; soothing colloidal oats.</span>
                    </div>
                  </li>
                  <li>
                    <span className="check">&#10003;</span>
                    <div>
                      <strong>Natural Earth Clays &amp; Raw Honey</strong>
                      <span>Gentle mineral detox without stripping your skin&apos;s natural barrier.</span>
                    </div>
                  </li>
                  <li>
                    <span className="check">&#10003;</span>
                    <div>
                      <strong>Pure Steam-Distilled Essential Oils</strong>
                      <span>Subtle aromatherapy from real lavender, tea tree, rose &amp; peppermint.</span>
                    </div>
                  </li>
                </ul>
              </div>

              <div className="compare-card compare-no">
                <div className="compare-badge badge-muted">Never Used</div>
                <h3>Zero Harsh Chemicals</h3>
                <ul>
                  <li>
                    <span className="cross">&times;</span>
                    <div>
                      <strong>SLS / SLES &amp; Synthetic Detergents</strong>
                      <span>No harsh foaming agents that leave skin dry or itchy.</span>
                    </div>
                  </li>
                  <li>
                    <span className="cross">&times;</span>
                    <div>
                      <strong>Parabens, Phthalates &amp; Preservatives</strong>
                      <span>Naturally cured low-moisture bars stay fresh without synthetic chemicals.</span>
                    </div>
                  </li>
                  <li>
                    <span className="cross">&times;</span>
                    <div>
                      <strong>Artificial Fragrance Oils</strong>
                      <span>No overpowering synthetic perfumes or headache-inducing scents.</span>
                    </div>
                  </li>
                  <li>
                    <span className="cross">&times;</span>
                    <div>
                      <strong>Artificial Colors &amp; Mineral Oil</strong>
                      <span>Every swirl gets its hue solely from turmeric, clays, herbs &amp; charcoal.</span>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Customer Reviews */}
        <ReviewsSection
          reviews={reviews}
          products={activeProducts}
          reviewsSource={reviewsSource}
          preselectedProductId={reviewPreselectId}
          formOpenSignal={reviewFormSignal}
          onSubmitReview={submitReview}
          onNotify={showToast}
        />

        {/* WhatsApp Order Callout */}
        <section className="section cta-banner-section">
          <div className="container">
            <div className="cta-banner">
              <div>
                <p className="eyebrow">Direct From Our Home Studio</p>
                <h2>Ready to try Jyo&apos;s Signature?</h2>
                <p>
                  Pick individual bars, build a custom family pack, or message us for handmade gift boxes and festive favors.
                </p>
              </div>
              <div className="cta-banner-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={() => setBagOpen(true)}
                >
                  Review Order Bag
                </button>
                <a href="#collection" className="btn btn-outline btn-lg">
                  Browse All {activeProducts.length} Products
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <div className="footer-brand-head">
              <img src="/images/logo-mark.png" alt="" className="footer-logo-img" />
              <div className="brand-name footer-wordmark">Jyo&apos;s Signature</div>
            </div>
            <p>
              Handcrafted cold-process herbal soaps made in small batches with natural botanicals and zero harsh chemicals.
            </p>
            <p className="care-tip">
              <strong>Soap Care Tip:</strong> Store bars on a well-drained wooden dish between uses to keep them firm and long-lasting.
            </p>
          </div>

          <div>
            <h4>Explore</h4>
            <ul>
              <li>
                <a href="#collection">All Soaps</a>
              </li>
              <li>
                <a href="#skin-guide">Skin Type Guide</a>
              </li>
              <li>
                <a href="#craft">Cold-Process Craft</a>
              </li>
              <li>
                <a href="#ingredients">Pure Ingredients</a>
              </li>
            </ul>
          </div>

          <div>
            <h4>Order &amp; Connect</h4>
            <ul>
              <li>
                <a href={footerWaUrl} target="_blank" rel="noopener noreferrer">
                  WhatsApp Orders (+91 99529 65194)
                </a>
              </li>
              <li>
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
                  Instagram: @jyossignature
                </a>
              </li>
              <li>
                <span>Mon&ndash;Sat &middot; 10:00 AM &ndash; 7:00 PM IST</span>
              </li>
              <li>
                <span>Custom gift boxes on request</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="container footer-bottom">
          <span>&copy; 2026 Jyo&apos;s Signature. Handmade with love &amp; botanicals.</span>
        </div>
      </footer>

      <ProductModal
        soap={selectedSoap}
        reviews={selectedSoap ? ratingByProduct[selectedSoap.id]?.reviews || [] : []}
        ratingSummary={selectedSoap ? ratingByProduct[selectedSoap.id] : null}
        initialTab={modalTab}
        onClose={() => setSelectedSoapId(null)}
        onAddAndOpenBag={(id) => {
          setSelectedSoapId(null);
          addToBag(id, true);
        }}
        onWriteReview={handleWriteReviewFromModal}
      />

      <BagDrawer
        isOpen={bagOpen}
        bag={bag}
        soaps={activeProducts}
        defaultName={displayName}
        onClose={() => setBagOpen(false)}
        onIncrement={incrementItem}
        onDecrement={decrementItem}
        onRemove={removeItem}
        onBrowseCollection={scrollToCollection}
        onNotify={showToast}
      />

      <AdminPanel
        isOpen={adminOpen}
        products={products}
        catalogSource={catalogSource}
        catalogTable={catalogTable}
        userEmail={user?.email || ''}
        onClose={() => setAdminOpen(false)}
        onAddProduct={addProduct}
        onUpdateProduct={updateProduct}
        onSetProductActive={setProductActive}
        onSetMostLoved={setMostLovedProduct}
        onReloadCatalog={reloadCatalog}
        onNotify={showToast}
      />

      <ReviewsAdminPanel
        isOpen={reviewsAdminOpen}
        reviews={allReviews}
        products={products}
        reviewsSource={reviewsSource}
        onClose={() => setReviewsAdminOpen(false)}
        onSetApproved={setReviewApproved}
        onDeleteReview={deleteReview}
        onReloadReviews={reloadReviews}
        onNotify={showToast}
      />

      {userRole === 'admin' && (
        <TeamAdminPanel
          isOpen={teamAdminOpen}
          currentUserEmail={user?.email || ''}
          onClose={() => setTeamAdminOpen(false)}
          onNotify={showToast}
        />
      )}

      <NewYearPopup
        isOpen={newYearActive && newYearPopupOpen}
        onClose={() => setNewYearPopupOpen(false)}
      />

      <div className={`toast${toastMsg ? ' show' : ''}`} role="status" aria-live="polite">
        {toastMsg}
      </div>
    </>
  );
}
