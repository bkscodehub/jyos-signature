import { useEffect, useMemo, useState } from 'react';

function renderStars(rating) {
  const filled = Math.min(5, Math.max(0, Math.round(rating)));
  return '★'.repeat(filled) + '☆'.repeat(5 - filled);
}

export function ReviewsAdminPanel({
  isOpen,
  reviews,
  products,
  reviewsSource,
  onClose,
  onSetApproved,
  onDeleteReview,
  onReloadReviews,
  onNotify,
}) {
  const [visibilityFilter, setVisibilityFilter] = useState('all'); // 'all' | 'visible' | 'hidden'
  const [productFilter, setProductFilter] = useState('all');
  const [busyId, setBusyId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setConfirmDeleteId(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const productMap = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [products]);

  const counts = useMemo(() => {
    const visible = reviews.filter((r) => r.isApproved !== false).length;
    const hidden = reviews.length - visible;
    return { all: reviews.length, visible, hidden };
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      const isVisible = r.isApproved !== false;
      if (visibilityFilter === 'visible' && !isVisible) return false;
      if (visibilityFilter === 'hidden' && isVisible) return false;
      if (productFilter !== 'all' && r.productId !== productFilter) return false;
      return true;
    });
  }, [reviews, visibilityFilter, productFilter]);

  if (!isOpen) return null;

  const isLive = reviewsSource === 'supabase';

  const handleToggleApproved = async (review) => {
    const nextApproved = review.isApproved === false;
    setBusyId(review.id);
    const { error } = await onSetApproved(review.id, nextApproved);
    setBusyId(null);

    if (error) {
      onNotify?.(error.message || 'Could not update review visibility.');
      return;
    }

    onNotify?.(
      nextApproved
        ? 'Review restored to storefront.'
        : 'Review hidden from storefront.'
    );
  };

  const handleConfirmDelete = async (review) => {
    setBusyId(review.id);
    const { error } = await onDeleteReview(review.id);
    setBusyId(null);
    setConfirmDeleteId(null);

    if (error) {
      onNotify?.(error.message || 'Could not delete review.');
      return;
    }

    onNotify?.('Review deleted permanently.');
  };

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
        aria-labelledby="reviewsAdminTitle"
      >
        <div className="admin-header">
          <div>
            <p className="eyebrow drawer-eyebrow">Family &amp; Admin &middot; Schema: jyos</p>
            <h3 id="reviewsAdminTitle">Manage Customer Reviews</h3>
          </div>
          <div className="admin-header-actions">
            <button
              type="button"
              className="btn-link-subtle"
              onClick={onReloadReviews}
            >
              Refresh
            </button>
            <button
              type="button"
              className="icon-close"
              onClick={onClose}
              aria-label="Close reviews admin panel"
            >
              &times;
            </button>
          </div>
        </div>

        <div className="admin-status-bar">
          {isLive ? (
            <span className="admin-source-ok">
              Connected to live Supabase reviews (<code>jyos.reviews</code>) &mdash; hide reviews temporarily or delete them permanently.
            </span>
          ) : (
            <span className="admin-source-warn">
              Showing fallback reviews &mdash; run <code>supabase/003_products_rename_and_reviews.sql</code> and <code>supabase/004_review_limits_and_admin_roles.sql</code> in Supabase SQL Editor.
            </span>
          )}
        </div>

        <div className="admin-table-section">
          <div className="admin-toolbar">
            <div className="admin-vis-tabs" role="tablist" aria-label="Filter reviews by visibility">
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
                aria-selected={visibilityFilter === 'visible'}
                className={`admin-vis-tab${visibilityFilter === 'visible' ? ' active' : ''}`}
                onClick={() => setVisibilityFilter('visible')}
              >
                Visible ({counts.visible})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={visibilityFilter === 'hidden'}
                className={`admin-vis-tab${visibilityFilter === 'hidden' ? ' active' : ''}`}
                onClick={() => setVisibilityFilter('hidden')}
              >
                Pending / Hidden ({counts.hidden})
              </button>
            </div>

            <label className="admin-type-filter">
              <span>Product</span>
              <select
                value={productFilter}
                onChange={(e) => setProductFilter(e.target.value)}
              >
                <option value="all">All Products</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Reviewer</th>
                  <th>Rating</th>
                  <th>Review</th>
                  <th>Status</th>
                  <th className="admin-col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredReviews.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="admin-table-empty">
                      No reviews match this filter.
                    </td>
                  </tr>
                ) : (
                  filteredReviews.map((review) => {
                    const isVisible = review.isApproved !== false;
                    const isBusy = busyId === review.id;
                    const isConfirming = confirmDeleteId === review.id;
                    const productName =
                      productMap[review.productId]?.name || review.productId;

                    return (
                      <tr
                        key={review.id}
                        className={!isVisible ? 'admin-row-hidden' : undefined}
                      >
                        <td>
                          <strong className="admin-review-product">{productName}</strong>
                        </td>
                        <td>
                          <div className="admin-review-author">
                            <strong>{review.authorName || 'Anonymous'}</strong>
                            <span>{review.location}</span>
                          </div>
                        </td>
                        <td>
                          <div className="admin-review-rating">
                            <span className="rating-star">{renderStars(review.rating)}</span>
                            <span>{review.rating}/5</span>
                          </div>
                        </td>
                        <td>
                          <p className="admin-review-comment">{review.comment}</p>
                        </td>
                        <td>
                          <span
                            className={`admin-visibility-pill ${
                              isVisible ? 'vis-active' : 'vis-hidden'
                            }`}
                          >
                            {isVisible ? 'Visible' : 'Hidden'}
                          </span>
                        </td>
                        <td className="admin-col-actions">
                          <div className="admin-row-actions">
                            {isConfirming ? (
                              <>
                                <button
                                  type="button"
                                  className="admin-action-btn admin-action-delete"
                                  disabled={!isLive || isBusy}
                                  onClick={() => handleConfirmDelete(review)}
                                >
                                  {isBusy ? 'Deleting…' : 'Confirm?'}
                                </button>
                                <button
                                  type="button"
                                  className="admin-action-btn"
                                  disabled={isBusy}
                                  onClick={() => setConfirmDeleteId(null)}
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  className={`admin-action-btn ${
                                    isVisible
                                      ? 'admin-action-hide'
                                      : 'admin-action-reinstate'
                                  }`}
                                  disabled={!isLive || isBusy}
                                  onClick={() => handleToggleApproved(review)}
                                >
                                  {isBusy
                                    ? 'Saving…'
                                    : isVisible
                                      ? 'Hide'
                                      : 'Restore'}
                                </button>
                                <button
                                  type="button"
                                  className="admin-action-btn admin-action-delete"
                                  disabled={!isLive || isBusy}
                                  onClick={() => setConfirmDeleteId(review.id)}
                                >
                                  Delete
                                </button>
                              </>
                            )}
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
      </div>
    </div>
  );
}
