import { useEffect, useState } from 'react';
import { buildWhatsAppUrl, STOCK_STATUS_META } from '../data/soaps';

function renderStars(rating) {
  const filled = Math.min(5, Math.max(0, Math.round(rating)));
  return '★'.repeat(filled) + '☆'.repeat(5 - filled);
}

export function ProductModal({
  soap,
  reviews = [],
  ratingSummary,
  initialTab = 'details',
  onClose,
  onAddAndOpenBag,
  onWriteReview,
}) {
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    if (soap) {
      setActiveTab(initialTab || 'details');
    }
  }, [soap, initialTab]);

  useEffect(() => {
    if (!soap) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [soap, onClose]);

  if (!soap) return null;

  const statusMeta = STOCK_STATUS_META[soap.stockStatus] || STOCK_STATUS_META.in_stock;
  const isSoldOut = soap.stockStatus === 'sold_out';
  const quickMsg = `Hello Jyo's Signature! I'd like to order ${soap.name} (₹${soap.price}). Please share availability!`;
  const reviewCount = ratingSummary?.count ?? reviews.length;
  const avgRating = ratingSummary?.average ?? 0;

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
        <button
          type="button"
          className="icon-close modal-close"
          onClick={onClose}
          aria-label="Close product details"
        >
          &times;
        </button>
        <div className="modal-body">
          <div className="modal-grid">
            <div className="modal-img">
              <img src={soap.image} alt={soap.name} />
            </div>
            <div className="modal-details">
              <div className="modal-badge-row">
                <span className="match-kicker">{soap.shortTag}</span>
                <span className={`stock-pill stock-${statusMeta.tone}`}>
                  {statusMeta.label}
                  {soap.batchReadyLabel ? ` · ${soap.batchReadyLabel}` : ''}
                </span>
              </div>
              <h3 id="modalTitle">{soap.name}</h3>
              <div className="modal-price">
                ₹{soap.price} <span>&middot; {soap.weight}</span>
              </div>

              <div className="modal-tabs" role="tablist" aria-label="Product sections">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'details'}
                  className={`modal-tab${activeTab === 'details' ? ' active' : ''}`}
                  onClick={() => setActiveTab('details')}
                >
                  Details
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'reviews'}
                  className={`modal-tab${activeTab === 'reviews' ? ' active' : ''}`}
                  onClick={() => setActiveTab('reviews')}
                >
                  Reviews ({reviewCount})
                </button>
              </div>

              {activeTab === 'details' ? (
                <>
                  <p>{soap.whyLove}</p>
                  <div className="modal-meta-row">
                    <div>
                      <strong>Aroma</strong>
                      {soap.aroma}
                    </div>
                    <div>
                      <strong>Curing / Prep</strong>
                      {soap.cureTime}
                    </div>
                  </div>
                  <div>
                    <div className="modal-section-label">Full Natural Ingredients</div>
                    <div className="ingredient-pills">
                      {soap.ingredients.map((item) => (
                        <span key={item}>{item}</span>
                      ))}
                    </div>
                  </div>
                  <div className="modal-actions">
                    <button
                      type="button"
                      className="btn btn-primary btn-full"
                      disabled={isSoldOut}
                      onClick={() => onAddAndOpenBag(soap.id)}
                    >
                      {isSoldOut
                        ? 'Currently Sold Out'
                        : `Add to Order Bag · ₹${soap.price}`}
                    </button>
                    <a
                      className="btn btn-outline btn-full"
                      href={buildWhatsAppUrl(quickMsg)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {isSoldOut
                        ? 'Ask About Next Batch on WhatsApp'
                        : 'Quick Order This Item'}
                    </a>
                  </div>
                </>
              ) : (
                <div className="modal-reviews-pane">
                  {reviewCount > 0 ? (
                    <div className="modal-reviews-summary">
                      <span className="stars" aria-hidden="true">
                        {renderStars(avgRating)}
                      </span>
                      <strong>{avgRating.toFixed(1)} out of 5</strong>
                      <span>
                        &middot; {reviewCount} review{reviewCount === 1 ? '' : 's'}
                      </span>
                    </div>
                  ) : (
                    <p className="modal-reviews-empty">
                      No reviews yet for this product. Be the first to share what you loved!
                    </p>
                  )}

                  {reviews.length > 0 && (
                    <div className="modal-reviews-list">
                      {reviews.map((review) => (
                        <article className="modal-review-item" key={review.id}>
                          <div
                            className="stars"
                            aria-label={`${review.rating} out of 5 stars`}
                          >
                            {renderStars(review.rating)}
                          </div>
                          <p>&ldquo;{review.comment}&rdquo;</p>
                          <div className="modal-review-meta">
                            <strong>{review.authorName || 'Happy Customer'}</strong>
                            <span>{review.location}</span>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}

                  <div className="modal-actions">
                    <button
                      type="button"
                      className="btn btn-outline btn-full"
                      onClick={() => onWriteReview?.(soap.id)}
                    >
                      Write a Review for This Product
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
