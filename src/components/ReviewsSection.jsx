import { useEffect, useMemo, useRef, useState } from 'react';

const PAGE_SIZE = 3;
const MAX_AUTHOR_LEN = 60;
const MAX_LOCATION_LEN = 60;
const MAX_COMMENT_LEN = 500;
const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim() || '';
const TURNSTILE_ACTION = 'submit_review';

function charCounterClass(remaining, max) {
  return remaining <= Math.ceil(max * 0.1) ? 'char-count char-count-low' : 'char-count';
}

function renderStars(rating) {
  const filled = Math.min(5, Math.max(0, Math.round(rating)));
  return '★'.repeat(filled) + '☆'.repeat(5 - filled);
}

export function ReviewsSection({
  reviews,
  products,
  reviewsSource,
  preselectedProductId,
  formOpenSignal,
  onSubmitReview,
  onNotify,
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [page, setPage] = useState(0);

  const [productId, setProductId] = useState(() => products[0]?.id || '');
  const [rating, setRating] = useState(0);
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [showThankYou, setShowThankYou] = useState(false);
  const thankYouTimerRef = useRef(null);
  const [location, setLocation] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileError, setTurnstileError] = useState('');
  const turnstileContainerRef = useRef(null);
  const turnstileWidgetIdRef = useRef(null);

  const productMap = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [products]);

  useEffect(() => {
    if (!productId && products.length > 0) {
      setProductId(products[0].id);
    }
  }, [products, productId]);

  useEffect(() => {
    if (formOpenSignal > 0) {
      setFormOpen(true);
      if (preselectedProductId) {
        setProductId(preselectedProductId);
      }
    }
  }, [formOpenSignal, preselectedProductId]);

  const pages = useMemo(() => {
    const chunks = [];
    for (let i = 0; i < reviews.length; i += PAGE_SIZE) {
      chunks.push(reviews.slice(i, i + PAGE_SIZE));
    }
    return chunks.length > 0 ? chunks : [[]];
  }, [reviews]);

  const safePage = Math.min(page, pages.length - 1);

  useEffect(() => {
    if (page !== safePage) setPage(safePage);
  }, [page, safePage]);

  useEffect(() => () => clearTimeout(thankYouTimerRef.current), []);

  useEffect(() => {
    if (!formOpen || !TURNSTILE_SITE_KEY) {
      setTurnstileToken('');
      setTurnstileError('');
      return undefined;
    }

    let cancelled = false;
    let pollTimer = null;

    const mountWidget = () => {
      if (cancelled || !turnstileContainerRef.current) return;
      if (!window.turnstile || typeof window.turnstile.render !== 'function') {
        pollTimer = setTimeout(mountWidget, 200);
        return;
      }
      if (turnstileWidgetIdRef.current !== null) return;

      turnstileWidgetIdRef.current = window.turnstile.render(
        turnstileContainerRef.current,
        {
          sitekey: TURNSTILE_SITE_KEY,
          action: TURNSTILE_ACTION,
          theme: 'light',
          callback: (token) => {
            if (!cancelled) {
              setTurnstileToken(token);
              setTurnstileError('');
            }
          },
          'expired-callback': () => {
            if (!cancelled) {
              setTurnstileToken('');
              setTurnstileError('Verification expired. Please complete the check again.');
            }
          },
          'error-callback': () => {
            if (!cancelled) {
              setTurnstileToken('');
              setTurnstileError('Could not load verification. Please refresh and try again.');
            }
          },
        }
      );
    };

    mountWidget();

    return () => {
      cancelled = true;
      clearTimeout(pollTimer);
      if (
        turnstileWidgetIdRef.current !== null &&
        window.turnstile &&
        typeof window.turnstile.remove === 'function'
      ) {
        window.turnstile.remove(turnstileWidgetIdRef.current);
      }
      turnstileWidgetIdRef.current = null;
    };
  }, [formOpen]);

  const resetTurnstileWidget = () => {
    setTurnstileToken('');
    if (
      turnstileWidgetIdRef.current !== null &&
      window.turnstile &&
      typeof window.turnstile.reset === 'function'
    ) {
      window.turnstile.reset(turnstileWidgetIdRef.current);
    }
  };

  const handleSelectStar = (value) => {
    if (value === rating) return;
    setRating(value);
    clearTimeout(thankYouTimerRef.current);
    if (value >= 4) {
      setShowThankYou(true);
      setCelebrateKey((k) => k + 1);
      thankYouTimerRef.current = setTimeout(() => {
        setShowThankYou(false);
      }, 5600);
    } else {
      setShowThankYou(false);
      setCelebrateKey(0);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!productId) {
      onNotify?.('Please choose the product you are reviewing.');
      return;
    }
    if (rating < 1) {
      onNotify?.('Please select a star rating.');
      return;
    }
    if (!location.trim()) {
      onNotify?.('Please enter your city or location.');
      return;
    }
    if (location.trim().length > MAX_LOCATION_LEN) {
      onNotify?.(`Location must be ${MAX_LOCATION_LEN} characters or fewer.`);
      return;
    }
    if (authorName.trim().length > MAX_AUTHOR_LEN) {
      onNotify?.(`Name must be ${MAX_AUTHOR_LEN} characters or fewer.`);
      return;
    }
    if (!comment.trim()) {
      onNotify?.('Please share a short review about your experience.');
      return;
    }
    if (comment.trim().length > MAX_COMMENT_LEN) {
      onNotify?.(`Review must be ${MAX_COMMENT_LEN} characters or fewer.`);
      return;
    }

    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      onNotify?.('Please complete the human verification check before posting.');
      return;
    }

    const now = Date.now();
    try {
      const lastSubmitted = Number(localStorage.getItem('jyos_review_last_submit') || 0);
      if (now - lastSubmitted < 60_000) {
        onNotify?.('Please wait a minute before submitting another review.');
        return;
      }
    } catch {
      // ignore storage errors
    }

    setSubmitting(true);
    const { error } = await onSubmitReview({
      productId,
      authorName,
      location,
      rating,
      comment,
      turnstileToken,
    });
    setSubmitting(false);

    // Turnstile tokens are single-use; always reset after any submission attempt
    resetTurnstileWidget();

    if (error) {
      onNotify?.(
        error.message ||
          'Could not save your review right now. Please try again later.'
      );
      return;
    }

    try {
      localStorage.setItem('jyos_review_last_submit', String(now));
    } catch {
      // ignore storage errors
    }

    onNotify?.('Thank you! Your review has been submitted and will appear after approval.');
    setAuthorName('');
    setLocation('');
    setComment('');
    setRating(0);
    clearTimeout(thankYouTimerRef.current);
    setShowThankYou(false);
    setCelebrateKey(0);
    setFormOpen(false);
    setPage(0);
  };

  const handleNext = () => {
    setPage((prev) => (prev + 1) % pages.length);
  };

  const handlePrev = () => {
    setPage((prev) => (prev - 1 + pages.length) % pages.length);
  };

  const startIdx = reviews.length === 0 ? 0 : safePage * PAGE_SIZE + 1;
  const endIdx = Math.min((safePage + 1) * PAGE_SIZE, reviews.length);

  return (
    <section className="section" id="reviews">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Real Skin Stories</p>
            <h2>Loved by sensitive &amp; natural-care families</h2>
          </div>
          <div className="reviews-head-right">
            <p className="section-sub">
              Honest notes from families using Jyo&apos;s Signature in their daily routine.
            </p>
            <button
              type="button"
              className="btn btn-outline reviews-toggle-btn"
              onClick={() => setFormOpen((open) => !open)}
              aria-expanded={formOpen}
            >
              {formOpen ? 'Close Review Form' : 'Write a Review'}
            </button>
          </div>
        </div>

        {formOpen && (
          <form className="review-form-card" onSubmit={handleSubmit}>
            <div className="review-form-head">
              <div>
                <h3>Share your experience</h3>
                <p>Name is optional &mdash; please tell us which product you tried and your city.</p>
              </div>
              {reviewsSource !== 'supabase' && (
                <span className="review-form-note">
                  Reviews are temporarily unavailable. Please try again later.
                </span>
              )}
            </div>

            <div className="review-form-grid">
              <label className="admin-field">
                <span>Product *</span>
                <select
                  required
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                >
                  <option value="" disabled>
                    Select a product
                  </option>
                  {products.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>

              <div className="admin-field">
                <span>Your Rating *</span>
                <div className="star-picker-wrap">
                  <div
                    className="star-picker"
                    role="radiogroup"
                    aria-label="Star rating"
                  >
                    {[1, 2, 3, 4, 5].map((value) => {
                      const active = rating >= value;
                      const shouldPop =
                        showThankYou && rating >= 4 && value === rating && celebrateKey > 0;
                      return (
                        <button
                          key={shouldPop ? `${value}-${celebrateKey}` : value}
                          type="button"
                          role="radio"
                          aria-checked={rating === value}
                          aria-label={`${value} star${value > 1 ? 's' : ''}`}
                          className={`star-picker-btn${active ? ' active' : ''}${
                            shouldPop ? ' pop' : ''
                          }`}
                          onMouseEnter={() => handleSelectStar(value)}
                          onClick={() => handleSelectStar(value)}
                        >
                          ★
                        </button>
                      );
                    })}
                    <span className="star-picker-label">
                      {rating > 0 ? `${rating} / 5` : 'Select a rating'}
                    </span>
                  </div>

                  {showThankYou && rating >= 4 && celebrateKey > 0 && (
                    <div
                      key={celebrateKey}
                      className="star-thankyou-wrap"
                      role="status"
                      aria-live="polite"
                    >
                      <span className="star-burst" aria-hidden="true">
                        <span className="star-burst-dot dot-1" />
                        <span className="star-burst-dot dot-2" />
                        <span className="star-burst-dot dot-3" />
                        <span className="star-burst-dot dot-4" />
                        <span className="star-burst-dot dot-5" />
                        <span className="star-burst-dot dot-6" />
                      </span>
                      <span className="star-thankyou-pill">
                        {rating === 5 ? '✨ Thank you so much!' : '✨ Thank you!'}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <label className="admin-field">
                <span className="field-label-row">
                  <span>Location (City) *</span>
                  <span
                    className={charCounterClass(
                      MAX_LOCATION_LEN - location.length,
                      MAX_LOCATION_LEN
                    )}
                  >
                    {location.length}/{MAX_LOCATION_LEN}
                  </span>
                </span>
                <input
                  type="text"
                  required
                  maxLength={MAX_LOCATION_LEN}
                  placeholder="e.g., Bengaluru"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </label>

              <label className="admin-field">
                <span className="field-label-row">
                  <span>Your Name (optional)</span>
                  <span
                    className={charCounterClass(
                      MAX_AUTHOR_LEN - authorName.length,
                      MAX_AUTHOR_LEN
                    )}
                  >
                    {authorName.length}/{MAX_AUTHOR_LEN}
                  </span>
                </span>
                <input
                  type="text"
                  maxLength={MAX_AUTHOR_LEN}
                  placeholder="Leave blank for anonymous"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                />
              </label>

              <label className="admin-field review-field-full">
                <span className="field-label-row">
                  <span>Your Review *</span>
                  <span
                    className={charCounterClass(
                      MAX_COMMENT_LEN - comment.length,
                      MAX_COMMENT_LEN
                    )}
                  >
                    {comment.length}/{MAX_COMMENT_LEN}
                  </span>
                </span>
                <textarea
                  rows="3"
                  required
                  maxLength={MAX_COMMENT_LEN}
                  placeholder="How did it feel on your skin, aroma, lather, or results?"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </label>
            </div>

            {TURNSTILE_SITE_KEY ? (
              <div className="turnstile-wrap">
                <div ref={turnstileContainerRef} />
                {turnstileError && (
                  <p className="turnstile-error" role="alert">
                    {turnstileError}
                  </p>
                )}
              </div>
            ) : (
              <p className="turnstile-error">
                Verification widget is not configured yet.
              </p>
            )}

            <div className="review-form-actions">
              <button
                type="button"
                className="btn-link-subtle"
                onClick={() => setFormOpen(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting || !TURNSTILE_SITE_KEY || !turnstileToken}
              >
                {submitting ? 'Posting…' : 'Post Review'}
              </button>
            </div>
          </form>
        )}

        <div className="reviews-viewport">
          <div
            className="reviews-track"
            style={{ transform: `translateX(-${safePage * 100}%)` }}
          >
            {pages.map((slideReviews, slideIdx) => (
              <div className="reviews-slide" key={`slide-${slideIdx}`}>
                <div className="reviews-grid">
                  {slideReviews.length === 0 ? (
                    <article className="review-card review-card-empty">
                      <p className="review-quote">
                        No reviews yet. Be the first to share your Jyo&apos;s Signature story!
                      </p>
                    </article>
                  ) : (
                    slideReviews.map((review) => {
                      const prodName = productMap[review.productId]?.name || '';
                      return (
                        <article className="review-card" key={review.id}>
                          <div
                            className="stars"
                            aria-label={`${review.rating} out of 5 stars`}
                          >
                            {renderStars(review.rating)}
                          </div>
                          <p className="review-quote">&ldquo;{review.comment}&rdquo;</p>
                          <div className="review-author">
                            <strong>{review.authorName || 'Happy Customer'}</strong>
                            <span>
                              {review.location}
                              {prodName ? ` · ${prodName}` : ''}
                            </span>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {pages.length > 1 && (
          <div className="reviews-controls">
            <button
              type="button"
              className="btn btn-outline reviews-nav-btn"
              onClick={handlePrev}
            >
              &larr; Previous
            </button>

            <div className="reviews-pager">
              <div className="reviews-dots" role="tablist" aria-label="Review pages">
                {pages.map((_, idx) => (
                  <button
                    key={`dot-${idx}`}
                    type="button"
                    role="tab"
                    aria-selected={idx === safePage}
                    aria-label={`Show reviews page ${idx + 1}`}
                    className={`reviews-dot${idx === safePage ? ' active' : ''}`}
                    onClick={() => setPage(idx)}
                  />
                ))}
              </div>
              <span className="reviews-range">
                Showing {startIdx}&ndash;{endIdx} of {reviews.length}
              </span>
            </div>

            <button
              type="button"
              className="btn btn-primary reviews-nav-btn"
              onClick={handleNext}
            >
              View More Reviews &rarr;
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
