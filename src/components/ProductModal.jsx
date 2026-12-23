import { useEffect } from 'react';
import { buildWhatsAppUrl, STOCK_STATUS_META } from '../data/soaps';

export function ProductModal({ soap, onClose, onAddAndOpenBag }) {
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
              <img src={soap.image} alt={`${soap.name} handmade soap bar`} />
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
