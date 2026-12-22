import { useEffect, useState } from 'react';
import { STOCK_STATUS_META } from '../data/soaps';

function buildDrafts(soaps) {
  const drafts = {};
  soaps.forEach((soap) => {
    drafts[soap.id] = {
      price: String(soap.price),
      stockStatus: soap.stockStatus || 'in_stock',
      batchReadyLabel: soap.batchReadyLabel || 'Ready now',
      summary: soap.summary || '',
    };
  });
  return drafts;
}

export function AdminPanel({
  isOpen,
  soaps,
  catalogSource,
  userEmail,
  onClose,
  onSaveSoap,
  onReloadCatalog,
  onNotify,
}) {
  const [drafts, setDrafts] = useState(() => buildDrafts(soaps));
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setDrafts(buildDrafts(soaps));
    }
  }, [isOpen, soaps]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const updateField = (id, field, value) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }));
  };

  const handleSave = async (soap) => {
    const draft = drafts[soap.id];
    if (!draft) return;

    const numericPrice = Number(draft.price);
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      onNotify?.('Please enter a valid non-negative price.');
      return;
    }

    setSavingId(soap.id);
    const { error } = await onSaveSoap(
      soap.id,
      {
        price: numericPrice,
        stockStatus: draft.stockStatus,
        batchReadyLabel: draft.batchReadyLabel,
        summary: draft.summary,
      },
      userEmail
    );
    setSavingId(null);

    if (error) {
      onNotify?.(
        error.message ||
          'Could not save changes. Check that jyos schema is exposed and your email is in jyos.allowed_users.'
      );
      return;
    }

    onNotify?.(`Saved ${soap.name}.`);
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
        aria-labelledby="adminPanelTitle"
      >
        <div className="admin-header">
          <div>
            <p className="eyebrow drawer-eyebrow">Family Admin &middot; Schema: jyos</p>
            <h3 id="adminPanelTitle">Manage Soaps &amp; Curing Stock</h3>
          </div>
          <div className="admin-header-actions">
            <button
              type="button"
              className="btn-link-subtle"
              onClick={onReloadCatalog}
            >
              Refresh
            </button>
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
          {catalogSource === 'supabase' ? (
            <span className="admin-source-ok">
              Connected to live Supabase catalog (<code>jyos.soaps</code>)
            </span>
          ) : (
            <span className="admin-source-warn">
              Showing fallback catalog &mdash; run <code>supabase/001_jyos_schema.sql</code> in Supabase SQL Editor and add <code>jyos</code> to <strong>Settings &rarr; Data API &rarr; Exposed schemas</strong> to enable saving.
            </span>
          )}
        </div>

        <div className="admin-list">
          {soaps.map((soap) => {
            const draft = drafts[soap.id] || {
              price: String(soap.price),
              stockStatus: soap.stockStatus || 'in_stock',
              batchReadyLabel: soap.batchReadyLabel || 'Ready now',
              summary: soap.summary || '',
            };
            const isSaving = savingId === soap.id;

            return (
              <div className="admin-soap-card" key={soap.id}>
                <div className="admin-soap-head">
                  <img src={soap.image} alt={soap.name} />
                  <div>
                    <h4>{soap.name}</h4>
                    <span className="admin-soap-meta">
                      {soap.weight} &middot; {soap.cureTime}
                    </span>
                  </div>
                </div>

                <div className="admin-fields">
                  <label className="admin-field">
                    <span>Price (₹)</span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={draft.price}
                      onChange={(e) => updateField(soap.id, 'price', e.target.value)}
                    />
                  </label>

                  <label className="admin-field">
                    <span>Stock Status</span>
                    <select
                      value={draft.stockStatus}
                      onChange={(e) =>
                        updateField(soap.id, 'stockStatus', e.target.value)
                      }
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
                      value={draft.batchReadyLabel}
                      onChange={(e) =>
                        updateField(soap.id, 'batchReadyLabel', e.target.value)
                      }
                    />
                  </label>

                  <label className="admin-field admin-field-full">
                    <span>Description</span>
                    <textarea
                      rows="2"
                      value={draft.summary}
                      onChange={(e) => updateField(soap.id, 'summary', e.target.value)}
                    />
                  </label>
                </div>

                <div className="admin-card-footer">
                  <span className="admin-updated-note">
                    {soap.updatedAt
                      ? `Updated ${new Date(soap.updatedAt).toLocaleDateString()}${
                          soap.updatedBy ? ` by ${soap.updatedBy}` : ''
                        }`
                      : 'Default seed'}
                  </span>
                  <button
                    type="button"
                    className="btn-add"
                    disabled={isSaving || catalogSource !== 'supabase'}
                    onClick={() => handleSave(soap)}
                  >
                    {isSaving ? 'Saving…' : 'Save Changes'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
