import { useEffect, useMemo, useState } from 'react';
import {
  FILTER_OPTIONS,
  PRODUCT_TYPES,
  STOCK_STATUS_META,
} from '../data/soaps';

const CONCERN_OPTIONS = FILTER_OPTIONS.filter((opt) => opt.id !== 'all');

function createEmptyForm(productType = 'lip_balm') {
  const typeMeta = PRODUCT_TYPES[productType] || PRODUCT_TYPES.soap;
  return {
    name: '',
    productType,
    price: '',
    stockStatus: 'in_stock',
    batchReadyLabel: 'Ready now',
    weight: typeMeta.defaultWeight,
    cureTime: typeMeta.defaultCureTime,
    shortTag: '',
    skinType: '',
    aroma: '',
    image: typeMeta.defaultImage || '/images/hero.jpg',
    categories: [],
    summary: '',
    whyLove: '',
    ingredientsText: '',
  };
}

function formFromProduct(product) {
  return {
    name: product.name || '',
    productType: product.productType || 'soap',
    price: String(product.price ?? ''),
    stockStatus: product.stockStatus || 'in_stock',
    batchReadyLabel: product.batchReadyLabel || 'Ready now',
    weight: product.weight || '',
    cureTime: product.cureTime || '',
    shortTag: product.shortTag || '',
    skinType: product.skinType || '',
    aroma: product.aroma || '',
    image: product.image || '/images/hero.jpg',
    categories: Array.isArray(product.categories) ? product.categories : [],
    summary: product.summary || '',
    whyLove: product.whyLove || '',
    ingredientsText: Array.isArray(product.ingredients)
      ? product.ingredients.join(', ')
      : '',
  };
}

export function AdminPanel({
  isOpen,
  products,
  catalogSource,
  catalogTable = 'products',
  userEmail,
  onClose,
  onAddProduct,
  onUpdateProduct,
  onSetProductActive,
  onSetMostLoved,
  onReloadCatalog,
  onNotify,
}) {
  const [view, setView] = useState('table'); // 'table' | 'form'
  const [editingId, setEditingId] = useState(null); // null = creating new
  const [form, setForm] = useState(() => createEmptyForm('soap'));
  const [customWeight, setCustomWeight] = useState(false);
  const [customCure, setCustomCure] = useState(false);

  const [visibilityFilter, setVisibilityFilter] = useState('all'); // 'all' | 'active' | 'hidden'
  const [typeFilter, setTypeFilter] = useState('all');
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [savingMostLoved, setSavingMostLoved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setView('table');
      setEditingId(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (view === 'form') {
          setView('table');
          setEditingId(null);
        } else {
          onClose();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, view, onClose]);

  const counts = useMemo(() => {
    const active = products.filter((p) => p.isActive !== false).length;
    const hidden = products.length - active;
    return { all: products.length, active, hidden };
  }, [products]);

  const activeProducts = useMemo(
    () => products.filter((p) => p.isActive !== false),
    [products]
  );

  const currentMostLoved = useMemo(
    () =>
      activeProducts.find((p) => p.isMostLoved) ||
      activeProducts.find((p) => p.id === 'multani-mitti') ||
      activeProducts[0] ||
      null,
    [activeProducts]
  );

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const isActive = p.isActive !== false;
      if (visibilityFilter === 'active' && !isActive) return false;
      if (visibilityFilter === 'hidden' && isActive) return false;
      if (typeFilter !== 'all' && (p.productType || 'soap') !== typeFilter) return false;
      return true;
    });
  }, [products, visibilityFilter, typeFilter]);

  if (!isOpen) return null;

  const openAddForm = () => {
    setEditingId(null);
    setForm(createEmptyForm('lip_balm'));
    setCustomWeight(false);
    setCustomCure(false);
    setView('form');
  };

  const openEditForm = (product) => {
    setEditingId(product.id);
    setForm(formFromProduct(product));
    setCustomWeight(true);
    setCustomCure(true);
    setView('form');
  };

  const backToTable = () => {
    setView('table');
    setEditingId(null);
  };

  const updateFormField = (field, value) => {
    if (field === 'weight') setCustomWeight(true);
    if (field === 'cureTime') setCustomCure(true);

    if (field === 'productType' && !editingId) {
      const typeMeta = PRODUCT_TYPES[value] || PRODUCT_TYPES.soap;
      setForm((prev) => ({
        ...prev,
        productType: value,
        weight: customWeight ? prev.weight : typeMeta.defaultWeight,
        cureTime: customCure ? prev.cureTime : typeMeta.defaultCureTime,
      }));
      return;
    }

    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const toggleConcern = (concernId) => {
    setForm((prev) => {
      const exists = prev.categories.includes(concernId);
      return {
        ...prev,
        categories: exists
          ? prev.categories.filter((c) => c !== concernId)
          : [...prev.categories, concernId],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    if (!trimmedName) {
      onNotify?.('Please enter a product name.');
      return;
    }
    const numericPrice = Number(form.price);
    if (form.price === '' || !Number.isFinite(numericPrice) || numericPrice < 0) {
      onNotify?.('Please enter a valid non-negative price.');
      return;
    }

    const payload = {
      name: trimmedName,
      productType: form.productType,
      price: numericPrice,
      stockStatus: form.stockStatus,
      batchReadyLabel: form.batchReadyLabel,
      weight: form.weight,
      cureTime: form.cureTime,
      shortTag: form.shortTag,
      skinType: form.skinType,
      aroma: form.aroma,
      image: form.image,
      categories: form.categories,
      summary: form.summary,
      whyLove: form.whyLove,
      ingredients: form.ingredientsText,
    };

    setSaving(true);
    const result = editingId
      ? await onUpdateProduct(editingId, payload, userEmail)
      : await onAddProduct(payload, userEmail);
    setSaving(false);

    if (result?.error) {
      onNotify?.(
        result.error.message ||
          'Could not save product. Please check your permissions and try again.'
      );
      return;
    }

    onNotify?.(editingId ? `Updated ${trimmedName}.` : `Added ${trimmedName}.`);
    setView('table');
    setEditingId(null);
  };

  const handleToggleActive = async (product) => {
    const nextIsActive = product.isActive === false;
    setTogglingId(product.id);
    const { error } = await onSetProductActive(product.id, nextIsActive, userEmail);
    setTogglingId(null);

    if (error) {
      onNotify?.(
        error.message ||
          'Could not update product visibility. Please try again.'
      );
      return;
    }

    if (nextIsActive) {
      onNotify?.(`Reinstated ${product.name} to storefront.`);
    } else {
      onNotify?.(`Hidden ${product.name} from storefront. You can reinstate it anytime.`);
    }
  };

  const handleMostLovedChange = async (nextId) => {
    if (!nextId || !onSetMostLoved || nextId === currentMostLoved?.id) return;
    const targetProduct = activeProducts.find((p) => p.id === nextId);
    setSavingMostLoved(true);
    const { error } = await onSetMostLoved(nextId);
    setSavingMostLoved(false);

    if (error) {
      onNotify?.(
        error.message ||
          'Could not update the Most Loved product. Please try again.'
      );
      return;
    }

    onNotify?.(
      `Set ${targetProduct?.name || 'selected product'} as Most Loved.`
    );
  };

  const isLive = catalogSource === 'supabase';

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="admin-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="adminPanelTitle"
      >
        <div className="admin-header">
          <div>
            <p className="eyebrow drawer-eyebrow">Family &amp; Admin</p>
            <h3 id="adminPanelTitle">
              {view === 'form'
                ? editingId
                  ? 'Edit Product'
                  : 'Add New Product'
                : 'Manage Products & Inventory'}
            </h3>
          </div>
          <div className="admin-header-actions">
            {view === 'table' ? (
              <>
                <button
                  type="button"
                  className="btn-link-subtle"
                  onClick={onReloadCatalog}
                >
                  Refresh
                </button>
                <button
                  type="button"
                  className="btn-add"
                  disabled={!isLive}
                  onClick={openAddForm}
                >
                  + Add Product
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn-link-subtle"
                onClick={backToTable}
              >
                &larr; Back to Products
              </button>
            )}
            <button
              type="button"
              className="icon-close"
              onClick={onClose}
              aria-label="Close admin panel"
            >
              &times;
            </button>
          </div>
        </div>

        <div className="admin-status-bar">
          {isLive ? (
            <span className="admin-source-ok">
              Connected to live product catalog
            </span>
          ) : (
            <span className="admin-source-warn">
              Showing fallback catalog &mdash; live catalog is temporarily unavailable for editing.
            </span>
          )}
        </div>

        {view === 'table' ? (
          <div className="admin-table-section">
            <div className="admin-toolbar">
              <div className="admin-vis-tabs" role="tablist" aria-label="Filter by visibility">
                <button
                  type="button"
                  role="tab"
                  aria-selected={visibilityFilter === 'all'}
                  className={`admin-vis-tab${visibilityFilter === 'all' ? ' active' : ''}`}
                  onClick={() => setVisibilityFilter('all')}
                >
                  All ({counts.all})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={visibilityFilter === 'active'}
                  className={`admin-vis-tab${visibilityFilter === 'active' ? ' active' : ''}`}
                  onClick={() => setVisibilityFilter('active')}
                >
                  Active ({counts.active})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={visibilityFilter === 'hidden'}
                  className={`admin-vis-tab${visibilityFilter === 'hidden' ? ' active' : ''}`}
                  onClick={() => setVisibilityFilter('hidden')}
                >
                  Hidden ({counts.hidden})
                </button>
              </div>

              <div className="admin-toolbar-filters">
                <label className="admin-type-filter">
                  <span>Most Loved (Hero)</span>
                  <select
                    value={currentMostLoved?.id || ''}
                    disabled={!isLive || savingMostLoved || activeProducts.length === 0}
                    onChange={(e) => handleMostLovedChange(e.target.value)}
                  >
                    {activeProducts.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="admin-type-filter">
                  <span>Type</span>
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                  >
                    <option value="all">All Types</option>
                    {Object.entries(PRODUCT_TYPES).map(([value, meta]) => (
                      <option key={value} value={value}>
                        {meta.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Type</th>
                    <th>Details</th>
                    <th>Status</th>
                    <th className="admin-col-price">Price</th>
                    <th className="admin-col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="admin-table-empty">
                        No products match this filter.
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((product) => {
                      const isActive = product.isActive !== false;
                      const isToggling = togglingId === product.id;
                      const typeMeta =
                        PRODUCT_TYPES[product.productType] || { label: 'Product' };
                      const stockMeta =
                        STOCK_STATUS_META[product.stockStatus] ||
                        STOCK_STATUS_META.in_stock;

                      return (
                        <tr
                          key={product.id}
                          className={!isActive ? 'admin-row-hidden' : undefined}
                        >
                          <td>
                            <div className="admin-prod-cell">
                              <img
                                src={product.image}
                                alt={product.name}
                                className="admin-prod-thumb"
                              />
                              <div>
                                <div className="admin-prod-name">
                                  {product.name}
                                  {currentMostLoved?.id === product.id && (
                                    <span className="admin-most-loved-badge">
                                      &#9733; Most Loved
                                    </span>
                                  )}
                                  {!isActive && (
                                    <span className="admin-hidden-badge">Hidden</span>
                                  )}
                                </div>
                                <div className="admin-prod-sub">
                                  {product.shortTag}
                                  {product.weight ? ` · ${product.weight}` : ''}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="admin-type-pill">{typeMeta.label}</span>
                          </td>
                          <td>
                            <div className="admin-details-cell">
                              <p className="admin-details-summary">{product.summary}</p>
                              <span className="admin-details-meta">
                                {product.skinType}
                                {product.batchReadyLabel
                                  ? ` · ${product.batchReadyLabel}`
                                  : ''}
                              </span>
                            </div>
                          </td>
                          <td>
                            <div className="admin-status-cell">
                              <span className={`stock-pill stock-${stockMeta.tone}`}>
                                {stockMeta.label}
                              </span>
                              <span
                                className={`admin-visibility-pill ${
                                  isActive ? 'vis-active' : 'vis-hidden'
                                }`}
                              >
                                {isActive ? 'Visible' : 'Hidden'}
                              </span>
                            </div>
                          </td>
                          <td className="admin-col-price">
                            <strong className="admin-price-val">₹{product.price}</strong>
                          </td>
                          <td className="admin-col-actions">
                            <div className="admin-row-actions">
                              <button
                                type="button"
                                className="admin-action-btn"
                                disabled={!isLive}
                                onClick={() => openEditForm(product)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className={`admin-action-btn ${
                                  isActive
                                    ? 'admin-action-hide'
                                    : 'admin-action-reinstate'
                                }`}
                                disabled={!isLive || isToggling}
                                onClick={() => handleToggleActive(product)}
                              >
                                {isToggling
                                  ? 'Updating…'
                                  : isActive
                                    ? 'Hide'
                                    : 'Reinstate'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <form className="admin-form-scroll" onSubmit={handleSubmit}>
            <div className="admin-form-grid">
              <label className="admin-field admin-field-span-2">
                <span>Product Name *</span>
                <input
                  type="text"
                  required
                  placeholder="e.g., Beetroot & Shea Lip Balm"
                  value={form.name}
                  onChange={(e) => updateFormField('name', e.target.value)}
                />
              </label>

              <label className="admin-field">
                <span>Product Type</span>
                <select
                  value={form.productType}
                  onChange={(e) => updateFormField('productType', e.target.value)}
                >
                  {Object.entries(PRODUCT_TYPES).map(([value, meta]) => (
                    <option key={value} value={value}>
                      {meta.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="admin-field">
                <span>Price (₹) *</span>
                <input
                  type="number"
                  required
                  min="0"
                  step="1"
                  placeholder="e.g., 180"
                  value={form.price}
                  onChange={(e) => updateFormField('price', e.target.value)}
                />
              </label>

              <label className="admin-field">
                <span>Stock Status</span>
                <select
                  value={form.stockStatus}
                  onChange={(e) => updateFormField('stockStatus', e.target.value)}
                >
                  {Object.entries(STOCK_STATUS_META).map(([value, meta]) => (
                    <option key={value} value={value}>
                      {meta.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="admin-field">
                <span>Batch / Ready Label</span>
                <input
                  type="text"
                  placeholder="e.g., Ready now or Ready Jan 5"
                  value={form.batchReadyLabel}
                  onChange={(e) => updateFormField('batchReadyLabel', e.target.value)}
                />
              </label>

              <label className="admin-field">
                <span>Weight / Size</span>
                <input
                  type="text"
                  placeholder="e.g., 10g tin, 100ml bottle, 100g bar"
                  value={form.weight}
                  onChange={(e) => updateFormField('weight', e.target.value)}
                />
              </label>

              <label className="admin-field">
                <span>Curing / Preparation</span>
                <input
                  type="text"
                  placeholder="e.g., 5 weeks air-cured or Freshly poured"
                  value={form.cureTime}
                  onChange={(e) => updateFormField('cureTime', e.target.value)}
                />
              </label>

              <label className="admin-field">
                <span>Short Tag</span>
                <input
                  type="text"
                  placeholder="e.g., Tinted Moisture"
                  value={form.shortTag}
                  onChange={(e) => updateFormField('shortTag', e.target.value)}
                />
              </label>

              <label className="admin-field">
                <span>Best For / Skin or Hair Type</span>
                <input
                  type="text"
                  placeholder="e.g., Dry & Chapped Lips"
                  value={form.skinType}
                  onChange={(e) => updateFormField('skinType', e.target.value)}
                />
              </label>

              <label className="admin-field">
                <span>Aroma / Scent</span>
                <input
                  type="text"
                  placeholder="e.g., Soft sweet rose & cocoa butter"
                  value={form.aroma}
                  onChange={(e) => updateFormField('aroma', e.target.value)}
                />
              </label>

              <label className="admin-field admin-field-span-2">
                <span>Image Path or URL</span>
                <input
                  type="text"
                  placeholder="/images/hero.jpg or https://..."
                  value={form.image}
                  onChange={(e) => updateFormField('image', e.target.value)}
                />
              </label>

              <div className="admin-field admin-field-span-3">
                <span>Filter Concerns</span>
                <div className="admin-concern-pills">
                  {CONCERN_OPTIONS.map((opt) => {
                    const checked = form.categories.includes(opt.id);
                    return (
                      <label
                        key={opt.id}
                        className={`admin-concern-pill${checked ? ' checked' : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleConcern(opt.id)}
                        />
                        {opt.label}
                      </label>
                    );
                  })}
                </div>
              </div>

              <label className="admin-field admin-field-span-3">
                <span>Short Description</span>
                <textarea
                  rows="2"
                  placeholder="Shown on the product card..."
                  value={form.summary}
                  onChange={(e) => updateFormField('summary', e.target.value)}
                />
              </label>

              <label className="admin-field admin-field-span-3">
                <span>Why You&apos;ll Love It</span>
                <textarea
                  rows="2"
                  placeholder="Shown inside the product details modal..."
                  value={form.whyLove}
                  onChange={(e) => updateFormField('whyLove', e.target.value)}
                />
              </label>

              <label className="admin-field admin-field-span-3">
                <span>Ingredients (comma-separated)</span>
                <textarea
                  rows="2"
                  placeholder="Beeswax, Cold-Pressed Almond Oil, Beetroot Extract, Shea Butter"
                  value={form.ingredientsText}
                  onChange={(e) => updateFormField('ingredientsText', e.target.value)}
                />
              </label>
            </div>

            <div className="admin-form-footer">
              <button
                type="button"
                className="btn-link-subtle"
                onClick={backToTable}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-add"
                disabled={saving || !isLive}
              >
                {saving
                  ? 'Saving…'
                  : editingId
                    ? 'Save Changes'
                    : 'Create Product'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
