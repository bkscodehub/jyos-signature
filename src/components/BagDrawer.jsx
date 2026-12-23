import { useEffect, useState } from 'react';
import {
  buildWhatsAppUrl,
  FREE_SHIPPING_THRESHOLD,
} from '../data/soaps';

export function BagDrawer({
  isOpen,
  bag,
  soaps,
  defaultName,
  onClose,
  onIncrement,
  onDecrement,
  onRemove,
  onBrowseCollection,
  onNotify,
}) {
  const [customerName, setCustomerName] = useState('');
  const [customerCity, setCustomerCity] = useState('');
  const [customerNote, setCustomerNote] = useState('');

  useEffect(() => {
    if (defaultName && !customerName) {
      setCustomerName(defaultName);
    }
  }, [defaultName, customerName]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const entries = Object.entries(bag)
    .map(([id, qty]) => {
      const soap = soaps.find((s) => s.id === id);
      return soap && qty > 0 ? { soap, qty } : null;
    })
    .filter(Boolean);

  const subtotal = entries.reduce((sum, { soap, qty }) => sum + soap.price * qty, 0);

  const shippingText =
    subtotal === 0
      ? `Free shipping on orders above ₹${FREE_SHIPPING_THRESHOLD}`
      : subtotal < FREE_SHIPPING_THRESHOLD
        ? `Add ₹${FREE_SHIPPING_THRESHOLD - subtotal} more to unlock free shipping!`
        : 'Yay! Your order qualifies for free shipping.';

  const buildMessage = () => {
    if (entries.length === 0) {
      return "Hello Jyo's Signature! I'd love to know more about your handmade cold-process soaps.";
    }

    const lines = ["Hello Jyo's Signature! I'd like to place an order:", ''];
    entries.forEach(({ soap, qty }) => {
      lines.push(`• ${soap.name} x ${qty} = ₹${soap.price * qty}`);
    });
    lines.push('');
    lines.push(
      `Estimated Total: ₹${subtotal}${
        subtotal >= FREE_SHIPPING_THRESHOLD ? ' (Free shipping eligible)' : ''
      }`
    );

    const name = customerName.trim();
    const city = customerCity.trim();
    const note = customerNote.trim();
    if (name) lines.push(`Name: ${name}`);
    if (city) lines.push(`City / Pincode: ${city}`);
    if (note) lines.push(`Note: ${note}`);

    lines.push('');
    lines.push('Please confirm availability and payment details. Thank you!');
    return lines.join('\n');
  };

  const waMessage = buildMessage();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(waMessage);
      onNotify?.('Order summary copied! Paste in WhatsApp or Instagram DM.');
    } catch {
      onNotify?.('Could not copy automatically—select the preview text above.');
    }
  };

  return (
    <>
      <div className="drawer-backdrop" hidden={!isOpen} onClick={onClose} />
      <aside
        className={`bag-drawer${isOpen ? ' open' : ''}`}
        aria-label="WhatsApp Order Bag"
        aria-hidden={!isOpen}
      >
        <div className="drawer-header">
          <div>
            <p className="eyebrow drawer-eyebrow">Direct Order</p>
            <h3>Your Order Bag</h3>
          </div>
          <button
            type="button"
            className="icon-close"
            onClick={onClose}
            aria-label="Close order bag"
          >
            &times;
          </button>
        </div>

        <div className="shipping-note">{shippingText}</div>

        <div className="drawer-items">
          {entries.length === 0 ? (
            <div className="bag-empty">
              <h4>Your order bag is empty</h4>
              <p>
                Pick your favorite handmade products to automatically prepare a WhatsApp or Instagram DM order message.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={onBrowseCollection}
              >
                Browse Products
              </button>
            </div>
          ) : (
            entries.map(({ soap, qty }) => (
              <div className="bag-item" key={soap.id}>
                <img src={soap.image} alt={soap.name} />
                <div>
                  <div className="bag-item-top">
                    <span className="bag-item-name">{soap.name}</span>
                    <button
                      type="button"
                      className="bag-remove"
                      onClick={() => onRemove(soap.id)}
                    >
                      Remove
                    </button>
                  </div>
                  <div className="bag-item-bottom">
                    <div className="qty-control">
                      <button
                        type="button"
                        onClick={() => onDecrement(soap.id)}
                        aria-label="Decrease quantity"
                      >
                        &minus;
                      </button>
                      <span>{qty}</span>
                      <button
                        type="button"
                        onClick={() => onIncrement(soap.id)}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                    <span className="bag-item-price">₹{soap.price * qty}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {entries.length > 0 && (
          <>
            <div className="drawer-form">
              <div className="form-row">
                <label htmlFor="customerName">Your Name (optional)</label>
                <input
                  type="text"
                  id="customerName"
                  placeholder="e.g., Priya"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>
              <div className="form-row">
                <label htmlFor="customerCity">City / Pincode (optional)</label>
                <input
                  type="text"
                  id="customerCity"
                  placeholder="e.g., Bengaluru 560001"
                  value={customerCity}
                  onChange={(e) => setCustomerCity(e.target.value)}
                />
              </div>
              <div className="form-row">
                <label htmlFor="customerNote">Gift Note or Special Request (optional)</label>
                <input
                  type="text"
                  id="customerNote"
                  placeholder="e.g., Wrap as birthday gift"
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                />
              </div>

              <div className="wa-preview-box">
                <span className="wa-preview-label">Preview WhatsApp Message</span>
                <pre>{waMessage}</pre>
              </div>
            </div>

            <div className="drawer-footer">
              <div className="subtotal-row">
                <span>Estimated Subtotal</span>
                <strong>₹{subtotal}</strong>
              </div>
              <a
                href={buildWhatsAppUrl(waMessage)}
                className="btn btn-primary btn-full"
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
                Send Order on WhatsApp
              </a>
              <button
                type="button"
                className="btn btn-outline btn-full"
                onClick={handleCopy}
              >
                Copy Message for Instagram DM
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
