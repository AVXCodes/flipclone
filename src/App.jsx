import React, { useState, useEffect, useCallback } from 'react';
import { api, getAuthToken, setAuthToken } from './services/api';
import Header from './components/Header';
import CategoryStrip from './components/CategoryStrip';
import HeroCarousel from './components/HeroCarousel';
import BankOfferStrip from './components/BankOfferStrip';
import DealSection from './components/DealSection';
import ProductListingPage from './components/ProductListingPage';
import ProductDetailPage from './components/ProductDetailPage';
import CartPage from './components/CartPage';
import CheckoutPage from './components/CheckoutPage';
import OrdersPage from './components/OrdersPage';
import LoginModal from './components/LoginModal';
import Footer from './components/Footer';
import LegalPage from './components/LegalPage';
import SellerPortal from './components/seller/SellerPortal';
import SellerDashboard from './components/seller/SellerDashboard';
import { DealStripSkeleton } from './components/SkeletonLoaders';

function resolveRouteFromPath(pathname) {
  if (
    pathname === '/about' ||
    pathname === '/contact' ||
    pathname.startsWith('/policies/')
  ) {
    return { view: 'legal', sellerTab: 'overview', legalPath: pathname };
  }
  if (pathname.startsWith('/seller/add-product')) {
    return { view: 'seller-dashboard', sellerTab: 'add-product', legalPath: '/about' };
  }
  if (pathname.startsWith('/seller/orders')) {
    return { view: 'seller-dashboard', sellerTab: 'orders', legalPath: '/about' };
  }
  if (pathname.startsWith('/seller/dashboard')) {
    return { view: 'seller-dashboard', sellerTab: 'overview', legalPath: '/about' };
  }
  if (pathname.startsWith('/seller')) {
    return { view: 'seller-portal', sellerTab: 'overview', legalPath: '/about' };
  }
  return { view: 'home', sellerTab: 'overview', legalPath: '/about' };
}

export default function App() {
  const initialRoute = resolveRouteFromPath(window.location.pathname);
  const [view, setView] = useState(initialRoute.view);
  const [sellerTab, setSellerTab] = useState(initialRoute.sellerTab);
  const [legalPath, setLegalPath] = useState(initialRoute.legalPath);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [allProducts, setAllProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [activeProduct, setActiveProduct] = useState(null);

  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('fk_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [savedForLater, setSavedForLater] = useState(() => {
    try {
      const saved = localStorage.getItem('fk_saved');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState(() => {
    try {
      const saved = localStorage.getItem('fk_wishlist');
      return saved ? JSON.parse(saved) : ['mob-iphone-16'];
    } catch {
      return ['mob-iphone-16'];
    }
  });

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [user, setUser] = useState(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2800);
  }, []);

  const navigateUrl = useCallback((path, nextView, nextSellerTab) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    if (nextSellerTab) setSellerTab(nextSellerTab);
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const r = resolveRouteFromPath(window.location.pathname);
      setView(r.view);
      setSellerTab(r.sellerTab);
      setLegalPath(r.legalPath);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleNavigateLegal = useCallback(
    (path) => {
      setLegalPath(path);
      navigateUrl(path, 'legal');
    },
    [navigateUrl]
  );

  const loadProducts = useCallback(async () => {
    setProductsLoading(true);
    try {
      const res = await api.getProducts();
      setAllProducts(res.products || []);
      if (res.products?.length > 0) {
        setActiveProduct((prev) => prev || res.products[0]);
      }
    } catch (err) {
      console.error('Failed to load products from API:', err);
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const loadAuthenticatedState = useCallback(async () => {
    try {
      const meRes = await api.getMe();
      setUser(meRes.user);
      const [cartRes, ordersRes] = await Promise.all([api.getCart(), api.getMyOrders()]);
      setCart(cartRes.cart || []);
      setSavedForLater(cartRes.savedForLater || []);
      setOrders(ordersRes.orders || []);
    } catch {
      setAuthToken(null);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    if (getAuthToken()) {
      loadAuthenticatedState();
    }
  }, [loadAuthenticatedState]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem('fk_cart', JSON.stringify(cart));
    }
  }, [cart, user]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem('fk_saved', JSON.stringify(savedForLater));
    }
  }, [savedForLater, user]);

  useEffect(() => {
    localStorage.setItem('fk_wishlist', JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSuccess = async (loggedInUser) => {
    setUser(loggedInUser);
    try {
      const guestCart = JSON.parse(localStorage.getItem('fk_cart') || '[]');
      const guestSaved = JSON.parse(localStorage.getItem('fk_saved') || '[]');
      const synced = await api.syncCart(guestCart, guestSaved);
      setCart(synced.cart || []);
      setSavedForLater(synced.savedForLater || []);
      localStorage.removeItem('fk_cart');
      localStorage.removeItem('fk_saved');

      setOrdersLoading(true);
      const ordersRes = await api.getMyOrders();
      setOrders(ordersRes.orders || []);
    } catch (err) {
      console.error('Post-login sync error:', err);
    } finally {
      setOrdersLoading(false);
    }
    showToast(`Welcome, ${loggedInUser.name}!`);
  };

  const handleSellerLoginSuccess = async (sellerUser) => {
    await handleLoginSuccess(sellerUser);
    navigateUrl('/seller/dashboard', 'seller-dashboard', 'overview');
  };

  const handleLogout = () => {
    setAuthToken(null);
    setUser(null);
    setCart([]);
    setSavedForLater([]);
    setOrders([]);
    localStorage.removeItem('fk_cart');
    localStorage.removeItem('fk_saved');
    if (view.startsWith('seller')) {
      navigateUrl('/seller', 'seller-portal', 'overview');
    }
    showToast('Logged out successfully');
  };

  const handleNavigateHome = () => {
    setSelectedCategory('ALL');
    setSearchQuery('');
    navigateUrl('/', 'home');
  };

  const handleSelectCategory = (catId) => {
    setSelectedCategory(catId);
    setSearchQuery('');
    navigateUrl('/', 'plp');
  };

  const handleSearchSubmit = (query) => {
    setSearchQuery(query);
    setSelectedCategory('ALL');
    navigateUrl('/', query ? 'plp' : 'home');
  };

  const handleOpenProduct = (product) => {
    setActiveProduct(product);
    navigateUrl('/', 'pdp');
  };

  const handleOpenSeller = () => {
    if (user && (user.role === 'SELLER' || user.role === 'ADMIN')) {
      navigateUrl('/seller/dashboard', 'seller-dashboard', 'overview');
    } else {
      navigateUrl('/seller', 'seller-portal', 'overview');
    }
  };

  const handleToggleWishlist = (productId) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      showToast(exists ? 'Removed from your Wishlist' : 'Added to your Wishlist');
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const handleAddToCart = async (product) => {
    if (user) {
      try {
        const res = await api.addToCart(product.id, 1, false);
        setCart(res.cart || []);
        setSavedForLater(res.savedForLater || []);
      } catch (err) {
        showToast(err.message);
        return;
      }
    } else {
      setCart((prev) => {
        const existing = prev.find((i) => i.id === product.id);
        if (existing) {
          return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i));
        }
        return [...prev, { ...product, qty: 1 }];
      });
    }
    showToast(`Added "${product.title.slice(0, 32)}..." to Cart`);
  };

  const handleBuyNow = async (product) => {
    const exists = cart.some((i) => i.id === product.id);
    if (!exists) {
      await handleAddToCart(product);
    }
    navigateUrl('/', 'checkout');
  };

  const handleUpdateQty = async (id, qty) => {
    if (qty < 1) return;
    if (user) {
      try {
        const res = await api.updateCartItem({ productId: id, quantity: qty });
        setCart(res.cart || []);
        setSavedForLater(res.savedForLater || []);
      } catch (err) {
        showToast(err.message);
      }
    } else {
      setCart((prev) => prev.map((i) => (i.id === id ? { ...i, qty } : i)));
    }
  };

  const handleRemoveFromCart = async (id) => {
    if (user) {
      try {
        const res = await api.removeCartItem(id, false);
        setCart(res.cart || []);
        setSavedForLater(res.savedForLater || []);
      } catch (err) {
        showToast(err.message);
        return;
      }
    } else {
      setCart((prev) => prev.filter((i) => i.id !== id));
    }
    showToast('Item removed from cart');
  };

  const handleSaveForLater = async (id) => {
    if (user) {
      try {
        const res = await api.updateCartItem({ productId: id, savedForLater: true });
        setCart(res.cart || []);
        setSavedForLater(res.savedForLater || []);
      } catch (err) {
        showToast(err.message);
        return;
      }
    } else {
      const item = cart.find((i) => i.id === id);
      if (!item) return;
      setCart((prev) => prev.filter((i) => i.id !== id));
      setSavedForLater((prev) => (prev.some((s) => s.id === id) ? prev : [...prev, item]));
    }
    showToast('Saved for later');
  };

  const handleMoveToCart = async (id) => {
    if (user) {
      try {
        const res = await api.updateCartItem({ productId: id, savedForLater: false });
        setCart(res.cart || []);
        setSavedForLater(res.savedForLater || []);
      } catch (err) {
        showToast(err.message);
        return;
      }
    } else {
      const item = savedForLater.find((i) => i.id === id);
      if (!item) return;
      setSavedForLater((prev) => prev.filter((i) => i.id !== id));
      setCart((prev) =>
        prev.some((c) => c.id === id) ? prev : [...prev, { ...item, qty: item.qty || 1 }]
      );
    }
    showToast('Moved to Cart');
  };

  const handleRemoveSaved = async (id) => {
    if (user) {
      try {
        const res = await api.removeCartItem(id, true);
        setCart(res.cart || []);
        setSavedForLater(res.savedForLater || []);
      } catch (err) {
        showToast(err.message);
      }
    } else {
      setSavedForLater((prev) => prev.filter((i) => i.id !== id));
    }
  };

  const isSellerAuthorized = user && (user.role === 'SELLER' || user.role === 'ADMIN');

  // Render Seller Portal or Seller Dashboard
  if (view === 'seller-portal' || (view === 'seller-dashboard' && !isSellerAuthorized)) {
    return (
      <>
        <SellerPortal
          user={user}
          onSellerLoginSuccess={handleSellerLoginSuccess}
          onGoToDashboard={() => navigateUrl('/seller/dashboard', 'seller-dashboard', 'overview')}
          onBackToStore={handleNavigateHome}
        />
        {toast && (
          <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-[#212121] text-white text-[13px] font-medium px-5 py-2.5 rounded-[2px] shadow-lg">
            {toast}
          </div>
        )}
      </>
    );
  }

  if (view === 'seller-dashboard' && isSellerAuthorized) {
    return (
      <>
        <SellerDashboard
          user={user}
          initialTab={sellerTab}
          onTabRouteChange={(nextTab) => {
            const pathMap = {
              overview: '/seller/dashboard',
              listings: '/seller/dashboard',
              'add-product': '/seller/add-product',
              orders: '/seller/orders',
              payouts: '/seller/dashboard',
            };
            const targetPath = pathMap[nextTab] || '/seller/dashboard';
            if (window.location.pathname !== targetPath) {
              window.history.pushState({}, '', targetPath);
            }
            setSellerTab(nextTab);
          }}
          onCatalogChanged={loadProducts}
          onBackToStore={handleNavigateHome}
          onLogout={handleLogout}
          onShowToast={showToast}
        />
        {toast && (
          <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-[#212121] text-white text-[13px] font-medium px-5 py-2.5 rounded-[2px] shadow-lg">
            {toast}
          </div>
        )}
      </>
    );
  }

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  const electronicsDeals = allProducts.filter((p) => p.category === 'Electronics');
  const fashionDeals = allProducts.filter((p) => p.category === 'Fashion');
  const mobileDeals = allProducts.filter((p) => p.category === 'Mobiles');

  return (
    <div className="min-h-screen flex flex-col bg-[#F1F3F6]">
      <Header
        products={allProducts}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        ordersCount={orders.length}
        searchQuery={searchQuery}
        onSearchSubmit={handleSearchSubmit}
        onNavigateHome={handleNavigateHome}
        onOpenCart={() => {
          setView('cart');
          scrollToTop();
        }}
        onOpenProduct={handleOpenProduct}
        onOpenWishlist={() => {
          setView('wishlist');
          scrollToTop();
        }}
        onOpenOrders={async () => {
          setView('orders');
          scrollToTop();
          if (user) {
            setOrdersLoading(true);
            try {
              const res = await api.getMyOrders();
              setOrders(res.orders || []);
            } finally {
              setOrdersLoading(false);
            }
          }
        }}
        onOpenSeller={handleOpenSeller}
        user={user}
        onOpenLoginModal={() => setLoginModalOpen(true)}
        onLogout={handleLogout}
        onShowToast={showToast}
      />

      {(view === 'home' || view === 'plp' || view === 'pdp' || view === 'wishlist') && (
        <CategoryStrip
          activeCategory={view === 'plp' ? selectedCategory : null}
          onSelectCategory={handleSelectCategory}
        />
      )}

      <main className="flex-1">
        {view === 'home' && (
          <div className="max-w-[1280px] mx-auto px-2 sm:px-4 py-3 space-y-3">
            <HeroCarousel onSelectCategory={handleSelectCategory} />
            <BankOfferStrip />

            {productsLoading ? (
              <>
                <DealStripSkeleton />
                <DealStripSkeleton />
              </>
            ) : (
              <>
                <DealSection
                  title="Best of Electronics"
                  subtitle="Laptops, Noise Cancelling Audio, Cameras & Smartwatches"
                  products={electronicsDeals}
                  wishlistIds={wishlistIds}
                  onToggleWishlist={handleToggleWishlist}
                  onOpenProduct={handleOpenProduct}
                  onViewAll={() => handleSelectCategory('Electronics')}
                />

                <DealSection
                  title="Top Deals on Fashion"
                  subtitle="Nike, Puma, Allen Solly, Manyavar & Titan"
                  products={fashionDeals}
                  wishlistIds={wishlistIds}
                  onToggleWishlist={handleToggleWishlist}
                  onOpenProduct={handleOpenProduct}
                  onViewAll={() => handleSelectCategory('Fashion')}
                />

                <DealSection
                  title="Trending Smartphones"
                  subtitle="Flagship 5G Phones with Instant Bank Discounts"
                  products={mobileDeals}
                  wishlistIds={wishlistIds}
                  onToggleWishlist={handleToggleWishlist}
                  onOpenProduct={handleOpenProduct}
                  onViewAll={() => handleSelectCategory('Mobiles')}
                />
              </>
            )}
          </div>
        )}

        {(view === 'plp' || view === 'wishlist') && (
          <ProductListingPage
            allProducts={allProducts}
            selectedCategory={selectedCategory}
            searchQuery={searchQuery}
            wishlistOnly={view === 'wishlist'}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onOpenProduct={handleOpenProduct}
            onSelectCategory={handleSelectCategory}
            onClearSearch={() => setSearchQuery('')}
          />
        )}

        {view === 'pdp' && activeProduct && (
          <ProductDetailPage
            product={activeProduct}
            user={user}
            inCart={cart.some((i) => i.id === activeProduct.id)}
            isWishlisted={wishlistIds.includes(activeProduct.id)}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onGoToCart={() => {
              setView('cart');
              scrollToTop();
            }}
            onNavigateHome={handleNavigateHome}
            onSelectCategory={handleSelectCategory}
            onOpenLogin={() => setLoginModalOpen(true)}
            onShowToast={showToast}
          />
        )}

        {view === 'cart' && (
          <CartPage
            cartItems={cart}
            savedItems={savedForLater}
            onUpdateQty={handleUpdateQty}
            onRemoveFromCart={handleRemoveFromCart}
            onSaveForLater={handleSaveForLater}
            onMoveToCart={handleMoveToCart}
            onRemoveSaved={handleRemoveSaved}
            onOpenProduct={handleOpenProduct}
            onPlaceOrder={() => {
              setView('checkout');
              scrollToTop();
            }}
            onContinueShopping={handleNavigateHome}
          />
        )}

        {view === 'checkout' && (
          <CheckoutPage
            cartItems={cart}
            user={user}
            onLoginSuccess={handleLoginSuccess}
            onOpenLoginModal={() => setLoginModalOpen(true)}
            onOrderConfirmed={(newOrder) => {
              if (newOrder) {
                setOrders((prev) => [newOrder, ...prev]);
              }
              setCart([]);
              showToast('Order confirmed! Thank you for shopping on Flipkart.');
            }}
            onViewOrders={() => {
              setView('orders');
              scrollToTop();
            }}
            onContinueShopping={handleNavigateHome}
          />
        )}

        {view === 'orders' && (
          <OrdersPage
            orders={orders}
            loading={ordersLoading}
            user={user}
            onOpenLogin={() => setLoginModalOpen(true)}
            onOpenProduct={handleOpenProduct}
            onContinueShopping={handleNavigateHome}
          />
        )}

        {view === 'legal' && (
          <LegalPage
            path={legalPath}
            onNavigateHome={handleNavigateHome}
            onNavigateLegal={handleNavigateLegal}
          />
        )}
      </main>

      <Footer
        onNavigateLegal={handleNavigateLegal}
        onOpenSeller={handleOpenSeller}
      />

      {loginModalOpen && (
        <LoginModal
          onClose={() => setLoginModalOpen(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      )}

      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-[#212121] text-white text-[13px] font-medium px-5 py-2.5 rounded-[2px] shadow-lg border border-[#3a3a3a]">
          {toast}
        </div>
      )}
    </div>
  );
}
