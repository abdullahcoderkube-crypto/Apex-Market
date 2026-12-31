import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../hooks/useTheme';
import { loginUser, registerUser, decodeToken, getProducts } from '../utils/api';
import './AuthLanding.css';

const CATEGORIES = [
  { id: '', label: 'All Products' },
  { id: 'd5f748d1-b4a5-4a1c-b314-83a0d88015c1', label: 'Electronics & Gadgets' },
  { id: '691529e7-1861-410b-8dba-6fbaded9ba26', label: 'Fashion & Apparel' },
  { id: 'b6522a3f-20ab-428e-a764-5d47c8d45500', label: 'Home & Kitchen' },
];

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80';

function getCategoryLabel(categoryId) {
  const match = CATEGORIES.find((c) => c.id && c.id === categoryId);
  return match ? match.label : 'Marketplace';
}

function getProductImages(product) {
  if (Array.isArray(product?.image_urls) && product.image_urls.length > 0) {
    return product.image_urls.filter(Boolean);
  }
  if (product?.imageUrl) {
    return [product.imageUrl];
  }
  return [FALLBACK_IMAGE];
}

function formatPrice(value) {
  const num = Number(value);
  return Number.isFinite(num) ? `$${num.toFixed(2)}` : '$—';
}

function formatApiError(err, fallback) {
  const raw = err?.data?.error;
  if (Array.isArray(raw) && raw.length > 0) {
    return raw.map((item) => item?.msg || String(item)).join(' ');
  }
  if (typeof raw === 'string' && raw.trim()) {
    return raw;
  }
  if (typeof err?.message === 'string' && err.message.trim()) {
    return err.message;
  }
  return fallback;
}

/* ── Minimal Inline Icons ───────────────────────────────────────────────── */
const LogoMark = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="al-logo-grad" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
        <stop stopColor="#4f46e5" />
        <stop offset="1" stopColor="#7c3aed" />
      </linearGradient>
    </defs>
    <rect width="28" height="28" rx="8" fill="url(#al-logo-grad)" />
    <path
      d="M14 6.5L21 19.5H17.6L14 12.6L10.4 19.5H7L14 6.5Z"
      fill="#ffffff"
    />
    <rect x="11.5" y="17.5" width="5" height="2.4" rx="1.2" fill="rgba(255,255,255,0.85)" />
  </svg>
);

const SunIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </svg>
);

const MoonIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

const EyeIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
    <line x1="1" y1="1" x2="23" y2="23" />
    <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
  </svg>
);

const BagIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <path d="M16 10a4 4 0 0 1-8 0" />
  </svg>
);

const StoreIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

export default function AuthLanding({ initialMode = 'login' }) {
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const authCardRef = useRef(null);
  const nameInputRef = useRef(null);
  const loginEmailRef = useRef(null);
  const productsSectionRef = useRef(null);

  // Auth tab state ('login' | 'register')
  const [mode, setMode] = useState(initialMode);

  // Sync mode when route changes externally (/login vs /register vs /)
  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  // Sign In form state
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Sign Up form state
  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'customer',
    storeName: '',
    businessAddress: '',
    phoneNumber: '',
  });
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);

  // Shared auth feedback state
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authElapsed, setAuthElapsed] = useState(0);

  // Live products showcase & Render cold-start status
  const [products, setProducts] = useState([]);
  const [heroProducts, setHeroProducts] = useState([]);
  const [totalProductsCount, setTotalProductsCount] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState('');
  const [serverStatus, setServerStatus] = useState('waking'); // 'waking' | 'ready' | 'error'
  const [wakeElapsed, setWakeElapsed] = useState(0);

  // Quick-view modal state
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Load session expired banner once
  useEffect(() => {
    const msg = sessionStorage.getItem('session_expired_message');
    if (msg) {
      setInfoMessage(msg);
      setMode('login');
      sessionStorage.removeItem('session_expired_message');
    }
  }, []);

  // Track elapsed seconds while Render server is waking up
  useEffect(() => {
    if (serverStatus !== 'waking') return undefined;
    const timer = setInterval(() => {
      setWakeElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [serverStatus]);

  // Track elapsed seconds during long auth submit
  useEffect(() => {
    if (!authLoading) {
      setAuthElapsed(0);
      return undefined;
    }
    const timer = setInterval(() => {
      setAuthElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [authLoading]);

  // Fetch live public products
  const loadProducts = useCallback(async (categoryId = '', isInitial = false) => {
    setProductsLoading(true);
    setProductsError('');
    if (isInitial) {
      setServerStatus('waking');
      setWakeElapsed(0);
    }

    try {
      const params = { page: 1, limit: 8 };
      if (categoryId) params.category = categoryId;

      const res = await getProducts(params);
      const list = Array.isArray(res?.products) ? res.products : [];
      setProducts(list);
      setServerStatus('ready');

      if (!categoryId) {
        if (typeof res?.metadata?.totalItems === 'number') {
          setTotalProductsCount(res.metadata.totalItems);
        }
        setHeroProducts(list.slice(0, 2));
      }
    } catch (err) {
      console.error('Landing products fetch error:', err);
      setProductsError(
        formatApiError(err, 'Unable to reach the server right now. Please retry in a moment.')
      );
      if (isInitial) {
        setServerStatus('error');
      }
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts('', true);
  }, [loadProducts]);

  // Modal keyboard & body scroll lock
  useEffect(() => {
    if (!quickViewProduct) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setQuickViewProduct(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [quickViewProduct]);

  const scrollToAuth = (targetMode = mode, presetRole = null) => {
    setMode(targetMode);
    setAuthError('');
    if (targetMode === 'register') {
      setAuthSuccess('');
      if (presetRole) {
        setRegisterData((prev) => ({ ...prev, role: presetRole }));
      }
      navigate('/register', { replace: true });
    } else {
      navigate('/login', { replace: true });
    }

    authCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => {
      if (targetMode === 'register') {
        nameInputRef.current?.focus({ preventScroll: true });
      } else {
        loginEmailRef.current?.focus({ preventScroll: true });
      }
    }, 350);
  };

  const handleTabSwitch = (nextMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setAuthError('');
    if (nextMode === 'register') {
      setAuthSuccess('');
      navigate('/register', { replace: true });
    } else {
      navigate('/login', { replace: true });
    }
  };

  const handleCategorySelect = (categoryId) => {
    if (categoryId === selectedCategory && !productsError) return;
    setSelectedCategory(categoryId);
    loadProducts(categoryId, false);
  };

  const openQuickView = (product) => {
    setActiveImageIdx(0);
    setQuickViewProduct(product);
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // ── Sign In Handlers ───────────────────────────────────────────────────
  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginData((prev) => ({ ...prev, [name]: value }));
    if (authError) setAuthError('');
    if (infoMessage) setInfoMessage('');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const email = loginData.email.trim();
    const password = loginData.password;

    if (!email || !password) {
      setAuthError('Please fill in both email and password.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setAuthError('Please enter a valid email address.');
      return;
    }

    setAuthLoading(true);
    setAuthError('');
    setAuthSuccess('');

    try {
      const response = await loginUser({ email, password });
      const token = response.accessToken;
      if (!token) {
        throw new Error('Authentication token not received from server.');
      }

      setServerStatus('ready');
      const decoded = decodeToken(token);
      let roles = decoded?.userRole || [];
      if (!Array.isArray(roles)) {
        roles = [roles];
      }

      login(token);
      if (roles.length > 1) {
        navigate('/role-selection');
      } else {
        navigate('/');
      }
    } catch (err) {
      console.error('Login error:', err);
      setAuthError(formatApiError(err, 'Failed to sign in. Please check your credentials.'));
    } finally {
      setAuthLoading(false);
    }
  };

  // ── Sign Up Handlers ───────────────────────────────────────────────────
  const handleRegisterChange = (e) => {
    const { name, value } = e.target;
    const nextValue = name === 'phoneNumber' ? value.replace(/\D/g, '').slice(0, 10) : value;
    setRegisterData((prev) => ({ ...prev, [name]: nextValue }));
    if (authError) setAuthError('');
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    const { name, email, password, confirmPassword, role, storeName, businessAddress, phoneNumber } =
      registerData;

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setAuthError('Please fill in all required fields.');
      return;
    }
    if (name.trim().length < 2) {
      setAuthError('Full name must be at least 2 characters long.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    if (password.length < 5) {
      setAuthError('Password must be at least 5 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    if (role === 'vendor') {
      if (!storeName.trim() || !businessAddress.trim() || !phoneNumber) {
        setAuthError('Please fill in all vendor store details.');
        return;
      }
      if (storeName.trim().length < 2) {
        setAuthError('Store name must be at least 2 characters long.');
        return;
      }
      if (!/^\d{10}$/.test(phoneNumber)) {
        setAuthError('Business phone number must be exactly 10 digits.');
        return;
      }
    }

    const payload = {
      name: name.trim(),
      email: email.trim(),
      password,
      role,
    };
    if (role === 'vendor') {
      payload.storeName = storeName.trim();
      payload.businessAddress = businessAddress.trim();
      payload.phoneNumber = phoneNumber;
    }

    setAuthLoading(true);
    setAuthError('');
    setAuthSuccess('');

    try {
      await registerUser(payload);
      setServerStatus('ready');
      // Auto-switch to Sign In with email pre-filled
      setLoginData({ email: email.trim(), password: '' });
      setRegisterData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'customer',
        storeName: '',
        businessAddress: '',
        phoneNumber: '',
      });
      setMode('login');
      setAuthSuccess('Account created! Sign in with your new credentials below.');
      navigate('/login', { replace: true });
    } catch (err) {
      console.error('Registration error:', err);
      setAuthError(formatApiError(err, 'Registration failed. Please check your details.'));
    } finally {
      setAuthLoading(false);
    }
  };

  const quickViewImages = quickViewProduct ? getProductImages(quickViewProduct) : [];

  return (
    <div className="al-page">
      {/* Decorative background mesh */}
      <div className="al-bg-mesh" aria-hidden="true" />

      {/* ── Sticky Minimal Navbar ─────────────────────────────────────────── */}
      <header className="al-navbar">
        <div className="al-navbar-inner">
          <button
            type="button"
            className="al-brand-btn"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="ApexMarket home"
          >
            <LogoMark />
            <span className="al-brand-text">ApexMarket</span>
          </button>

          <nav className="al-nav-links" aria-label="Landing sections">
            <button type="button" onClick={() => scrollToSection('products')}>
              Products
            </button>
            <button type="button" onClick={() => scrollToSection('benefits')}>
              For Buyers &amp; Sellers
            </button>
            <button type="button" onClick={() => scrollToSection('how-it-works')}>
              How It Works
            </button>
          </nav>

          <div className="al-nav-actions">
            <span
              className={`al-status-pill ${serverStatus}`}
              title={
                serverStatus === 'ready'
                  ? 'Backend is awake and responding.'
                  : 'Render free-tier backend may take 20-30 seconds to wake up.'
              }
            >
              <span className="al-status-dot" />
              <span className="al-status-label">
                {serverStatus === 'ready'
                  ? 'Server ready'
                  : serverStatus === 'error'
                  ? 'Server sleeping'
                  : `Waking ${wakeElapsed}s`}
              </span>
            </span>

            <button
              type="button"
              className="al-icon-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>

            <button
              type="button"
              className="al-nav-signin"
              onClick={() => scrollToAuth('login')}
            >
              Sign In
            </button>
            <button
              type="button"
              className="btn btn-primary al-nav-signup"
              onClick={() => scrollToAuth('register')}
            >
              Sign Up
            </button>
          </div>
        </div>
      </header>

      {/* ── Render Free-Tier Cold-Start Notice ────────────────────────────── */}
      {serverStatus !== 'ready' && (
        <div className="al-coldstart-wrap">
          <div className={`al-coldstart-banner ${serverStatus}`} role="status">
            <span className="al-coldstart-dot" aria-hidden="true" />
            <p>
              <strong>Heads up for reviewers:</strong> The backend is hosted on{' '}
              <strong>Render&apos;s free tier</strong>, so it spins down when idle. The first
              load, sign-in, or sign-up can take <strong>20–30 seconds</strong> to wake up — please
              wait a moment before refreshing.
              {serverStatus === 'waking' && wakeElapsed > 0 && (
                <span className="al-elapsed"> ({wakeElapsed}s elapsed)</span>
              )}
            </p>
            {serverStatus === 'error' && (
              <button
                type="button"
                className="al-retry-chip"
                onClick={() => loadProducts(selectedCategory, true)}
              >
                Retry
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── Main Content ──────────────────────────────────────────────────── */}
      <main className="al-main">
        {/* ── Split-Screen Hero + Unified Auth Card ───────────────────────── */}
        <section className="al-hero">
          <div className="al-hero-left">
            <div className="al-eyebrow">
              <span className="al-eyebrow-dot" aria-hidden="true" />
              Multi-Vendor Marketplace &middot; Portfolio Demo
            </div>

            <h1 className="al-hero-title">
              Discover products you love.
              <span className="al-gradient-text"> Or launch your own store.</span>
            </h1>

            <p className="al-hero-subtitle">
              Shop electronics, fashion, and home essentials with Stripe-secured checkout — or
              register as a vendor to list inventory, track orders, and grow sales from one
              platform.
            </p>

            <div className="al-hero-ctas">
              <button
                type="button"
                className="btn btn-primary al-hero-btn"
                onClick={() => scrollToSection('products')}
              >
                Explore Live Products
                <ArrowRightIcon />
              </button>
              <button
                type="button"
                className="btn btn-secondary al-hero-btn"
                onClick={() => scrollToAuth('register', 'vendor')}
              >
                Start Selling
              </button>
            </div>

            {/* Subtle Hero Live Preview Chips */}
            <div className="al-hero-chips" aria-label="Featured live products">
              {productsLoading && heroProducts.length === 0 ? (
                <>
                  <div className="al-hero-chip al-skeleton-chip">
                    <div className="al-skeleton al-chip-thumb-skel" />
                    <div className="al-chip-text-skel">
                      <div className="al-skeleton al-line-md" />
                      <div className="al-skeleton al-line-sm" />
                    </div>
                  </div>
                  <div className="al-hero-chip al-skeleton-chip">
                    <div className="al-skeleton al-chip-thumb-skel" />
                    <div className="al-chip-text-skel">
                      <div className="al-skeleton al-line-md" />
                      <div className="al-skeleton al-line-sm" />
                    </div>
                  </div>
                </>
              ) : (
                heroProducts.map((product, idx) => (
                  <button
                    key={product.id}
                    type="button"
                    className={`al-hero-chip ${idx === 1 ? 'al-chip-offset' : ''}`}
                    onClick={() => openQuickView(product)}
                  >
                    <img
                      src={getProductImages(product)[0]}
                      alt={product.name}
                      className="al-hero-chip-img"
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                    />
                    <div className="al-hero-chip-body">
                      <span className="al-hero-chip-cat">
                        {getCategoryLabel(product.categoryId)}
                      </span>
                      <span className="al-hero-chip-name">{product.name}</span>
                      <span className="al-hero-chip-price">{formatPrice(product.price)}</span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* ── Right Column: Unified Auth Glass Card ─────────────────────── */}
          <div className="al-hero-right" ref={authCardRef}>
            <div className="al-auth-card glass-panel">
              {/* Sliding Segmented Tabs */}
              <div className="al-tabs" role="tablist" aria-label="Authentication mode">
                <div
                  className={`al-tab-indicator ${mode === 'register' ? 'is-register' : ''}`}
                  aria-hidden="true"
                />
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  className={`al-tab-btn ${mode === 'login' ? 'active' : ''}`}
                  onClick={() => handleTabSwitch('login')}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  className={`al-tab-btn ${mode === 'register' ? 'active' : ''}`}
                  onClick={() => handleTabSwitch('register')}
                >
                  Sign Up
                </button>
              </div>

              <div className="al-auth-heading">
                <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
                <p>
                  {mode === 'login'
                    ? 'Sign in to shop, track orders, or manage your store.'
                    : 'Join as a customer, vendor, or both with one email.'}
                </p>
              </div>

              {infoMessage && (
                <div className="alert alert-info" role="status">
                  {infoMessage}
                </div>
              )}
              {authSuccess && (
                <div className="alert alert-success" role="status">
                  {authSuccess}
                </div>
              )}
              {authError && (
                <div className="alert alert-error" role="alert">
                  {authError}
                </div>
              )}

              {mode === 'login' ? (
                <form onSubmit={handleLoginSubmit} noValidate className="al-form">
                  <div className="form-group">
                    <label className="form-label" htmlFor="al-login-email">
                      Email Address
                    </label>
                    <input
                      ref={loginEmailRef}
                      id="al-login-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={loginData.email}
                      onChange={handleLoginChange}
                      disabled={authLoading}
                      className="form-input"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="al-login-password">
                      Password
                    </label>
                    <div className="al-password-wrap">
                      <input
                        id="al-login-password"
                        name="password"
                        type={showLoginPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        placeholder="••••••••"
                        value={loginData.password}
                        onChange={handleLoginChange}
                        disabled={authLoading}
                        className="form-input al-password-input"
                        required
                      />
                      <button
                        type="button"
                        className="al-eye-btn"
                        onClick={() => setShowLoginPassword((prev) => !prev)}
                        aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                        tabIndex={-1}
                      >
                        {showLoginPassword ? <EyeOffIcon /> : <EyeIcon />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary btn-block al-submit-btn"
                    disabled={authLoading}
                  >
                    {authLoading ? <span className="spinner" /> : 'Sign In'}
                  </button>

                  {authLoading && (serverStatus !== 'ready' || authElapsed >= 3) && (
                    <p className="al-waking-hint">
                      Waking Render free-tier server… please wait 20–30s ({authElapsed}s)
                    </p>
                  )}

                  <p className="al-switch-copy">
                    New to ApexMarket?{' '}
                    <button
                      type="button"
                      className="al-inline-link"
                      onClick={() => handleTabSwitch('register')}
                    >
                      Create an account
                    </button>
                  </p>
                </form>
              ) : (
                <form onSubmit={handleRegisterSubmit} noValidate className="al-form">
                  <div className="form-group">
                    <label className="form-label" htmlFor="al-reg-name">
                      Full Name
                    </label>
                    <input
                      ref={nameInputRef}
                      id="al-reg-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Alex Rivera"
                      value={registerData.name}
                      onChange={handleRegisterChange}
                      disabled={authLoading}
                      className="form-input"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="al-reg-email">
                      Email Address
                    </label>
                    <input
                      id="al-reg-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="alex@example.com"
                      value={registerData.email}
                      onChange={handleRegisterChange}
                      disabled={authLoading}
                      className="form-input"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">I want to join as a:</label>
                    <div className="al-role-grid">
                      <button
                        type="button"
                        className={`al-role-card ${registerData.role === 'customer' ? 'selected' : ''}`}
                        onClick={() =>
                          !authLoading &&
                          setRegisterData((prev) => ({ ...prev, role: 'customer' }))
                        }
                      >
                        <span className="al-role-icon">
                          <BagIcon />
                        </span>
                        <span className="al-role-title">Customer</span>
                        <span className="al-role-desc">Browse &amp; buy items</span>
                      </button>
                      <button
                        type="button"
                        className={`al-role-card ${registerData.role === 'vendor' ? 'selected' : ''}`}
                        onClick={() =>
                          !authLoading &&
                          setRegisterData((prev) => ({ ...prev, role: 'vendor' }))
                        }
                      >
                        <span className="al-role-icon">
                          <StoreIcon />
                        </span>
                        <span className="al-role-title">Vendor</span>
                        <span className="al-role-desc">List &amp; sell products</span>
                      </button>
                    </div>
                  </div>

                  {registerData.role === 'vendor' && (
                    <div className="al-vendor-fields">
                      <div className="form-group">
                        <label className="form-label" htmlFor="al-reg-store">
                          Store Name
                        </label>
                        <input
                          id="al-reg-store"
                          name="storeName"
                          type="text"
                          placeholder="Rivera Tech Goods"
                          value={registerData.storeName}
                          onChange={handleRegisterChange}
                          disabled={authLoading}
                          className="form-input"
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label" htmlFor="al-reg-address">
                          Business Address
                        </label>
                        <input
                          id="al-reg-address"
                          name="businessAddress"
                          type="text"
                          placeholder="123 Market St, Mumbai"
                          value={registerData.businessAddress}
                          onChange={handleRegisterChange}
                          disabled={authLoading}
                          className="form-input"
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label" htmlFor="al-reg-phone">
                          Business Phone <span className="al-label-hint">(10 digits)</span>
                        </label>
                        <input
                          id="al-reg-phone"
                          name="phoneNumber"
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          placeholder="9876543210"
                          value={registerData.phoneNumber}
                          onChange={handleRegisterChange}
                          disabled={authLoading}
                          className="form-input"
                          required
                        />
                      </div>
                    </div>
                  )}

                  <div className="al-form-row">
                    <div className="form-group">
                      <label className="form-label" htmlFor="al-reg-password">
                        Password
                      </label>
                      <div className="al-password-wrap">
                        <input
                          id="al-reg-password"
                          name="password"
                          type={showRegPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          placeholder="Min 5 chars"
                          value={registerData.password}
                          onChange={handleRegisterChange}
                          disabled={authLoading}
                          className="form-input al-password-input"
                          required
                        />
                        <button
                          type="button"
                          className="al-eye-btn"
                          onClick={() => setShowRegPassword((prev) => !prev)}
                          aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                          tabIndex={-1}
                        >
                          {showRegPassword ? <EyeOffIcon /> : <EyeIcon />}
                        </button>
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="al-reg-confirm">
                        Confirm Password
                      </label>
                      <div className="al-password-wrap">
                        <input
                          id="al-reg-confirm"
                          name="confirmPassword"
                          type={showRegConfirmPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          placeholder="Repeat"
                          value={registerData.confirmPassword}
                          onChange={handleRegisterChange}
                          disabled={authLoading}
                          className="form-input al-password-input"
                          required
                        />
                        <button
                          type="button"
                          className="al-eye-btn"
                          onClick={() => setShowRegConfirmPassword((prev) => !prev)}
                          aria-label={showRegConfirmPassword ? 'Hide password' : 'Show password'}
                          tabIndex={-1}
                        >
                          {showRegConfirmPassword ? <EyeOffIcon /> : <EyeIcon />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary btn-block al-submit-btn"
                    disabled={authLoading}
                  >
                    {authLoading ? (
                      <span className="spinner" />
                    ) : registerData.role === 'vendor' ? (
                      'Create Vendor Account'
                    ) : (
                      'Create Account'
                    )}
                  </button>

                  {authLoading && (serverStatus !== 'ready' || authElapsed >= 3) && (
                    <p className="al-waking-hint">
                      Waking Render free-tier server… please wait 20–30s ({authElapsed}s)
                    </p>
                  )}

                  <p className="al-switch-copy">
                    Already have an account?{' '}
                    <button
                      type="button"
                      className="al-inline-link"
                      onClick={() => handleTabSwitch('login')}
                    >
                      Sign in
                    </button>
                  </p>
                </form>
              )}

              <p className="al-card-coldstart-note">
                Free-tier Render backend: initial request may take ~20–30s to respond.
              </p>
            </div>
          </div>
        </section>

        {/* ── Trust / Stats Strip ─────────────────────────────────────────── */}
        <section className="al-stats-section" aria-label="Platform highlights">
          <div className="al-stats-grid glass-panel">
            <div className="al-stat-item">
              <span className="al-stat-value">
                {totalProductsCount !== null ? totalProductsCount : '—'}
              </span>
              <span className="al-stat-label">Active Live Products</span>
            </div>
            <div className="al-stat-item">
              <span className="al-stat-value">3</span>
              <span className="al-stat-label">Curated Categories</span>
            </div>
            <div className="al-stat-item">
              <span className="al-stat-value">Dual-Role</span>
              <span className="al-stat-label">Buy &amp; Sell on One Account</span>
            </div>
            <div className="al-stat-item">
              <span className="al-stat-value">Stripe</span>
              <span className="al-stat-label">Secured Card Checkout</span>
            </div>
          </div>
        </section>

        {/* ── Live Products Showcase ──────────────────────────────────────── */}
        <section className="al-section" id="products" ref={productsSectionRef}>
          <div className="al-section-header">
            <span className="al-section-tag">Live Catalog</span>
            <h2 className="al-section-title">Fresh from the marketplace</h2>
            <p className="al-section-subtitle">
              Real products streamed straight from our backend API. Click any item for a quick
              preview.
            </p>

            <div className="al-category-pills" role="tablist" aria-label="Filter by category">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id || 'all'}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat.id}
                  className={`al-pill-btn ${selectedCategory === cat.id ? 'active' : ''}`}
                  onClick={() => handleCategorySelect(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {productsLoading && serverStatus === 'waking' && (
            <div className="al-grid-notice">
              <span className="al-coldstart-dot" aria-hidden="true" />
              Loading live products from Render free tier — first response typically takes 20–30
              seconds ({wakeElapsed}s elapsed)…
            </div>
          )}

          {productsLoading ? (
            <div className="al-products-grid">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div key={idx} className="al-product-card glass-panel al-card-skel">
                  <div className="al-skeleton al-prod-img-skel" />
                  <div className="al-prod-body-skel">
                    <div className="al-skeleton al-line-sm" />
                    <div className="al-skeleton al-line-lg" />
                    <div className="al-skeleton al-line-md" />
                    <div className="al-skeleton al-line-btn" />
                  </div>
                </div>
              ))}
            </div>
          ) : productsError ? (
            <div className="al-state-box glass-panel">
              <h3>Could not load live products yet</h3>
              <p>{productsError}</p>
              <p className="al-state-hint">
                Render&apos;s free tier may still be waking up (takes ~20–30 seconds on cold start).
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => loadProducts(selectedCategory, serverStatus !== 'ready')}
              >
                Retry Loading Products
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="al-state-box glass-panel">
              <h3>No products in this category yet</h3>
              <p>Try browsing all categories or create a vendor account to list the first item.</p>
              <div className="al-state-actions">
                {selectedCategory && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleCategorySelect('')}
                  >
                    Show All Products
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => scrollToAuth('register', 'vendor')}
                >
                  List a Product
                </button>
              </div>
            </div>
          ) : (
            <div className="al-products-grid">
              {products.map((product) => {
                const img = getProductImages(product)[0];
                const stock = Number(product.stock ?? 0);
                const stockClass =
                  stock <= 0 ? 'out' : stock <= 5 ? 'low' : 'in';
                const stockLabel =
                  stock <= 0 ? 'Out of stock' : stock <= 5 ? `Only ${stock} left` : 'In stock';

                return (
                  <article
                    key={product.id}
                    className="al-product-card glass-panel"
                    onClick={() => openQuickView(product)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openQuickView(product);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`Preview ${product.name}`}
                  >
                    <div className="al-product-media">
                      <img
                        src={img}
                        alt={product.name}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_IMAGE;
                        }}
                      />
                      <span className={`al-stock-badge ${stockClass}`}>{stockLabel}</span>
                    </div>

                    <div className="al-product-body">
                      <span className="al-product-cat">
                        {getCategoryLabel(product.categoryId)}
                      </span>
                      <h3 className="al-product-title">{product.name}</h3>
                      <p className="al-product-desc">{product.description}</p>
                      <div className="al-product-footer">
                        <span className="al-product-price">{formatPrice(product.price)}</span>
                        <span className="al-quickview-label">Quick View &rarr;</span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* ── Dual Benefits Section (Customers vs Vendors) ────────────────── */}
        <section className="al-section" id="benefits">
          <div className="al-section-header">
            <span className="al-section-tag">Built for Both Sides</span>
            <h2 className="al-section-title">One platform, two seamless experiences</h2>
            <p className="al-section-subtitle">
              Whether you&apos;re hunting for your next purchase or scaling a storefront, everything
              lives in one account.
            </p>
          </div>

          <div className="al-benefits-grid">
            <div className="al-benefit-card glass-panel al-benefit-customer">
              <div className="al-benefit-icon-wrap customer">
                <BagIcon />
              </div>
              <h3>For Customers</h3>
              <p className="al-benefit-lead">
                Fast discovery, trusted checkout, and full visibility from cart to doorstep.
              </p>
              <ul className="al-benefit-list">
                <li>
                  <CheckIcon /> Search, filter, and sort across 3 curated categories
                </li>
                <li>
                  <CheckIcon /> Save favorites to your wishlist and leave verified reviews
                </li>
                <li>
                  <CheckIcon /> Apply coupon codes before paying via Stripe checkout
                </li>
                <li>
                  <CheckIcon /> Track order history, statuses, and delivery details
                </li>
              </ul>
              <button
                type="button"
                className="btn btn-primary al-benefit-btn"
                onClick={() => scrollToAuth('register', 'customer')}
              >
                Shop as Customer
                <ArrowRightIcon />
              </button>
            </div>

            <div className="al-benefit-card glass-panel al-benefit-vendor">
              <div className="al-benefit-icon-wrap vendor">
                <StoreIcon />
              </div>
              <h3>For Vendors</h3>
              <p className="al-benefit-lead">
                Clean inventory controls and order fulfillment built right into your dashboard.
              </p>
              <ul className="al-benefit-list">
                <li>
                  <CheckIcon /> Add, edit, remove, and restore products with image uploads
                </li>
                <li>
                  <CheckIcon /> Monitor live stock levels with low-inventory visibility
                </li>
                <li>
                  <CheckIcon /> View incoming orders and update shipment status
                </li>
                <li>
                  <CheckIcon /> Check courier serviceability and weight slabs directly
                </li>
              </ul>
              <button
                type="button"
                className="btn btn-secondary al-benefit-btn"
                onClick={() => scrollToAuth('register', 'vendor')}
              >
                Sell as Vendor
                <ArrowRightIcon />
              </button>
            </div>
          </div>
        </section>

        {/* ── How It Works ────────────────────────────────────────────────── */}
        <section className="al-section" id="how-it-works">
          <div className="al-section-header">
            <span className="al-section-tag">How It Works</span>
            <h2 className="al-section-title">Get started in under a minute</h2>
          </div>

          <div className="al-steps-grid">
            <div className="al-step-card glass-panel">
              <span className="al-step-num">01</span>
              <h3>Create your account</h3>
              <p>
                Pick Customer or Vendor when signing up — or register the second role later using
                the same email.
              </p>
            </div>
            <div className="al-step-card glass-panel">
              <span className="al-step-num">02</span>
              <h3>Explore or list items</h3>
              <p>
                Customers browse, search, and wishlist products. Vendors upload listings with
                pricing, stock, and images.
              </p>
            </div>
            <div className="al-step-card glass-panel">
              <span className="al-step-num">03</span>
              <h3>Checkout &amp; fulfill</h3>
              <p>
                Complete payments securely through Stripe while vendors manage incoming orders and
                shipments.
              </p>
            </div>
          </div>
        </section>

        {/* ── Bottom CTA Banner ───────────────────────────────────────────── */}
        <section className="al-cta-section">
          <div className="al-cta-banner">
            <div className="al-cta-copy">
              <h2>Ready to explore ApexMarket?</h2>
              <p>
                Create a free customer or vendor account and try the full end-to-end marketplace.
              </p>
            </div>
            <div className="al-cta-actions">
              <button
                type="button"
                className="btn al-cta-light"
                onClick={() => scrollToAuth('register')}
              >
                Create Free Account
              </button>
              <button
                type="button"
                className="btn al-cta-ghost"
                onClick={() => scrollToAuth('login')}
              >
                Sign In
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ────────────────────────────────────────────────────────── */}
      <footer className="al-footer">
        <div className="al-footer-inner">
          <div className="al-footer-brand">
            <div className="al-footer-logo">
              <LogoMark />
              <span className="al-brand-text">ApexMarket</span>
            </div>
            <p>
              Full-stack multi-vendor marketplace built with React, Express, PostgreSQL, Sequelize,
              and Stripe. Backend runs on Render&apos;s free tier (~20–30s cold start).
            </p>
          </div>

          <div className="al-footer-links">
            <div>
              <h4>Explore</h4>
              <button type="button" onClick={() => scrollToSection('products')}>
                Live Products
              </button>
              <button type="button" onClick={() => scrollToSection('benefits')}>
                Benefits
              </button>
              <button type="button" onClick={() => scrollToSection('how-it-works')}>
                How It Works
              </button>
            </div>
            <div>
              <h4>Account</h4>
              <button type="button" onClick={() => scrollToAuth('login')}>
                Sign In
              </button>
              <button type="button" onClick={() => scrollToAuth('register', 'customer')}>
                Register as Customer
              </button>
              <button type="button" onClick={() => scrollToAuth('register', 'vendor')}>
                Register as Vendor
              </button>
            </div>
          </div>
        </div>

        <div className="al-footer-bottom">
          <span>&copy; {new Date().getFullYear()} ApexMarket. Portfolio project.</span>
        </div>
      </footer>

      {/* ── Quick-View Product Modal ──────────────────────────────────────── */}
      {quickViewProduct && (
        <div
          className="al-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="al-qv-title"
          onClick={() => setQuickViewProduct(null)}
        >
          <div className="al-modal glass-panel" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="al-modal-close"
              onClick={() => setQuickViewProduct(null)}
              aria-label="Close preview"
            >
              ✕
            </button>

            <div className="al-modal-grid">
              <div className="al-modal-media">
                <div className="al-modal-img-wrap">
                  <img
                    src={quickViewImages[activeImageIdx] || FALLBACK_IMAGE}
                    alt={quickViewProduct.name}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }}
                  />
                </div>
                {quickViewImages.length > 1 && (
                  <div className="al-modal-thumbs">
                    {quickViewImages.map((src, idx) => (
                      <button
                        key={`${src}-${idx}`}
                        type="button"
                        className={`al-thumb-btn ${idx === activeImageIdx ? 'active' : ''}`}
                        onClick={() => setActiveImageIdx(idx)}
                        aria-label={`View image ${idx + 1}`}
                      >
                        <img src={src} alt="" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="al-modal-details">
                <span className="al-product-cat">
                  {getCategoryLabel(quickViewProduct.categoryId)}
                </span>
                <h2 id="al-qv-title" className="al-modal-title">
                  {quickViewProduct.name}
                </h2>

                <div className="al-modal-price-row">
                  <span className="al-modal-price">{formatPrice(quickViewProduct.price)}</span>
                  <span
                    className={`al-stock-pill ${
                      Number(quickViewProduct.stock ?? 0) <= 0
                        ? 'out'
                        : Number(quickViewProduct.stock ?? 0) <= 5
                        ? 'low'
                        : 'in'
                    }`}
                  >
                    {Number(quickViewProduct.stock ?? 0) <= 0
                      ? 'Out of stock'
                      : `${quickViewProduct.stock} in stock`}
                  </span>
                </div>

                <p className="al-modal-desc">{quickViewProduct.description}</p>

                <div className="al-modal-note">
                  Sign in or create a free account to add this item to your cart, save it to your
                  wishlist, read reviews, and check out securely with Stripe.
                </div>

                <div className="al-modal-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      setQuickViewProduct(null);
                      scrollToAuth('login');
                    }}
                  >
                    Sign In to Buy
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setQuickViewProduct(null);
                      scrollToAuth('register', 'customer');
                    }}
                  >
                    Create Account
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
