import { useState } from 'react';

export function Header({
  bagCount,
  onOpenBag,
  user,
  displayName,
  authLoading,
  onSignIn,
  onSignOut,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const initial = displayName ? displayName.trim().charAt(0).toUpperCase() : '?';

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <>
      <div className="top-bar">
        <div className="container top-bar-inner">
          <div className="top-auth" aria-live="polite">
            {authLoading ? (
              <span className="top-auth-note">Checking sign-in&hellip;</span>
            ) : user ? (
              <>
                <span className="top-auth-greeting" title={user.email || ''}>
                  <span className="top-avatar" aria-hidden="true">
                    {initial}
                  </span>
                  Hi, {displayName}
                </span>
                <button
                  type="button"
                  className="top-auth-btn"
                  onClick={onSignOut}
                >
                  Sign out
                </button>
              </>
            ) : (
              <button
                type="button"
                className="top-auth-btn top-auth-btn-primary"
                onClick={onSignIn}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="13"
                  height="13"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                  <polyline points="10 17 15 12 10 7" />
                  <line x1="15" y1="12" x2="3" y2="12" />
                </svg>
                Sign in with Google
              </button>
            )}
          </div>

          <span className="top-announcement-text">
            Handcrafted in small batches &middot; Cured 4&ndash;6 weeks &middot; Free shipping on orders above ₹999
          </span>
        </div>
      </div>

      <header className="site-header" id="top">
        <div className="container header-inner">
          <a href="#top" className="brand" aria-label="Jyo's Signature Home">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M18 32C18 32 7 24.5 7 14.5C7 9 12 4.5 18 4.5C24 4.5 29 9 29 14.5C29 24.5 18 32 18 32Z"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <path
                  d="M18 31V9.5"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                <path
                  d="M18 22L12.5 17.5"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                <path
                  d="M18 17.5L23.5 13"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="brand-text">
              <span className="brand-name">Jyo&apos;s Signature</span>
              <span className="brand-sub">BOTANICAL SOAPS</span>
            </span>
          </a>

          <nav className="nav-links" aria-label="Primary navigation">
            <a href="#collection">Collection</a>
            <a href="#skin-guide">Skin Guide</a>
            <a href="#craft">Our Craft</a>
            <a href="#ingredients">Ingredients</a>
            <a href="#reviews">Reviews</a>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="bag-btn"
              onClick={onOpenBag}
              aria-label="Open order bag"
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
                <path d="M6 8h12l1 12H5L6 8z" />
                <path d="M9 8V6a3 3 0 0 1 6 0v2" />
              </svg>
              <span className="bag-label">Order Bag</span>
              <span className="bag-count">{bagCount}</span>
            </button>
            <button
              type="button"
              className="menu-btn"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              <span />
              <span />
            </button>
          </div>
        </div>

        <div className={`mobile-nav${mobileMenuOpen ? ' open' : ''}`} hidden={!mobileMenuOpen}>
          <a href="#collection" onClick={closeMenu}>
            Collection
          </a>
          <a href="#skin-guide" onClick={closeMenu}>
            Skin Guide
          </a>
          <a href="#craft" onClick={closeMenu}>
            Our Craft
          </a>
          <a href="#ingredients" onClick={closeMenu}>
            Ingredients
          </a>
          <a href="#reviews" onClick={closeMenu}>
            Reviews
          </a>
        </div>
      </header>
    </>
  );
}
