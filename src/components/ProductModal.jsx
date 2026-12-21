import { useEffect } from 'react';
import { buildWhatsAppUrl } from '../data/soaps';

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
              <span className="match-kicker">{soap.shortTag}</span>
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
                  <strong>Curing</strong>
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
                  onClick={() => onAddAndOpenBag(soap.id)}
                >
                  Add to Order Bag &middot; ₹{soap.price}
                </button>
                <a
                  className="btn btn-outline btn-full"
                  href={buildWhatsAppUrl(quickMsg)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Quick Order Just This Bar
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
