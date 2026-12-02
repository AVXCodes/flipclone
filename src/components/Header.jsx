import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  ShoppingCart,
  ChevronDown,
  User,
  Heart,
  Package,
  Award,
  Sparkles,
  Bell,
  HelpCircle,
  TrendingUp,
  Download,
  LogIn,
  LogOut,
  X,
} from 'lucide-react';
import { TRENDING_SEARCHES } from '../data/products';
import { formatINR, handleImgError } from '../utils/formatters';

export default function Header({
  products = [],
  cartCount,
  wishlistCount,
  ordersCount = 0,
  searchQuery,
  onSearchSubmit,
  onNavigateHome,
  onOpenCart,
  onOpenProduct,
  onOpenWishlist,
  onOpenOrders,
  onOpenSeller,
  user,
  onOpenLoginModal,
  onLogout,
  onShowToast,
}) {
  const [inputVal, setInputVal] = useState(searchQuery || '');
  const [showSearchDrop, setShowSearchDrop] = useState(false);
  const [showLoginDrop, setShowLoginDrop] = useState(false);
  const [showMoreDrop, setShowMoreDrop] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    setInputVal(searchQuery || '');
  }, [searchQuery]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearchDrop(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const trimmed = inputVal.trim().toLowerCase();
  const matchingProducts = trimmed
    ? products
        .filter(
          (p) =>
            p.title.toLowerCase().includes(trimmed) ||
            p.brand.toLowerCase().includes(trimmed) ||
            p.category.toLowerCase().includes(trimmed)
        )
        .slice(0, 6)
    : [];

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setShowSearchDrop(false);
    onSearchSubmit(inputVal.trim());
  };

  return (
    <header className="sticky top-0 z-50 bg-[#2874F0] text-white shadow-[0_1px_2px_0_rgba(0,0,0,0.2)]">
      <div className="max-w-[1280px] mx-auto px-3 sm:px-4 h-[56px] flex items-center gap-3 sm:gap-5">
        {/* Logo */}
        <button
          onClick={onNavigateHome}
          className="flex flex-col items-start leading-none shrink-0 cursor-pointer group focus:outline-none"
          aria-label="Flipkart Home"
        >
          <span className="text-[20px] sm:text-[22px] font-bold italic tracking-tight text-white">
            Flipkart
          </span>
          <span className="text-[11px] italic font-medium flex items-center gap-0.5 text-[#F0F0F0] -mt-0.5">
            Explore <span className="text-[#FFE500] font-semibold">Plus</span>
            <Sparkles className="w-3 h-3 text-[#FFE500] fill-[#FFE500]" />
          </span>
        </button>

        {/* Search Bar with Autocomplete */}
        <div ref={searchRef} className="relative flex-1 max-w-[560px]">
          <form onSubmit={handleFormSubmit} className="flex items-center w-full">
            <div className="relative flex items-center w-full bg-[#F0F5FF] rounded-[2px] border border-transparent focus-within:border-[#FFE500]">
              <input
                type="text"
                value={inputVal}
                onFocus={() => setShowSearchDrop(true)}
                onChange={(e) => {
                  setInputVal(e.target.value);
                  setShowSearchDrop(true);
                }}
                placeholder="Search for products, brands and more"
                className="w-full bg-transparent text-[#212121] placeholder-[#878787] text-[13px] sm:text-[14px] px-3.5 py-2 pr-16 focus:outline-none"
              />
              {inputVal && (
                <button
                  type="button"
                  onClick={() => {
                    setInputVal('');
                    onSearchSubmit('');
                  }}
                  className="absolute right-9 text-[#878787] hover:text-[#212121] p-1 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="submit"
                className="absolute right-0 top-0 bottom-0 px-3 text-[#2874F0] hover:text-[#1a5dc9] flex items-center justify-center cursor-pointer"
                aria-label="Search"
              >
                <Search className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>
          </form>

          {/* Autocomplete Dropdown */}
          {showSearchDrop && (
            <div className="absolute left-0 right-0 top-full mt-0.5 bg-white text-[#212121] border border-[#E0E0E0] rounded-[2px] shadow-[0_4px_12px_rgba(0,0,0,0.18)] z-50 max-h-[420px] overflow-y-auto">
              {trimmed && matchingProducts.length > 0 && (
                <div>
                  <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#878787] bg-[#F9FAFB] border-b border-[#F0F0F0]">
                    Matching Products
                  </div>
                  {matchingProducts.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setShowSearchDrop(false);
                        onOpenProduct(p);
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2 hover:bg-[#F0F5FF] text-left border-b border-[#F5F5F5] cursor-pointer"
                    >
                      <img
                        src={p.image}
                        alt={p.title}
                        onError={handleImgError}
                        className="w-9 h-9 object-contain shrink-0 bg-white border border-[#E0E0E0] rounded-[2px] p-0.5"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-medium text-[#212121] truncate">{p.title}</p>
                        <p className="text-[11px] text-[#2874F0]">
                          in {p.category} · <span className="font-semibold text-[#212121]">{formatINR(p.price)}</span>
                        </p>
                      </div>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setShowSearchDrop(false);
                      onSearchSubmit(inputVal.trim());
                    }}
                    className="w-full px-3 py-2 text-[12px] font-semibold text-[#2874F0] hover:bg-[#F0F5FF] text-left cursor-pointer"
                  >
                    See all results for "{inputVal.trim()}" →
                  </button>
                </div>
              )}

              {trimmed && matchingProducts.length === 0 && (
                <div className="px-4 py-3 text-[13px] text-[#878787]">
                  No exact matches for "<span className="text-[#212121] font-medium">{inputVal}</span>". Try searching mobiles, laptops, shoes, or TV.
                </div>
              )}

              {!trimmed && (
                <div>
                  <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#878787] bg-[#F9FAFB] border-b border-[#F0F0F0] flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-[#2874F0]" />
                    Trending Searches
                  </div>
                  {TRENDING_SEARCHES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        setInputVal(term);
                        setShowSearchDrop(false);
                        onSearchSubmit(term);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-[#212121] hover:bg-[#F0F5FF] text-left cursor-pointer"
                    >
                      <Search className="w-3.5 h-3.5 text-[#878787]" />
                      <span>{term}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Nav Actions */}
        <div className="flex items-center gap-2 sm:gap-6 ml-auto shrink-0">
          {/* Login Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setShowLoginDrop(true)}
            onMouseLeave={() => setShowLoginDrop(false)}
          >
            <button
              type="button"
              onClick={() => {
                if (!user) onOpenLoginModal();
                else setShowLoginDrop((v) => !v);
              }}
              className={`px-3 sm:px-6 py-1.5 rounded-[2px] text-[13px] sm:text-[14px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                user
                  ? 'text-white hover:bg-[#1e63d6]'
                  : 'bg-white text-[#2874F0] hover:bg-[#F0F5FF]'
              }`}
            >
              {user ? (
                <>
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline">{user.name}</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  <span>Login</span>
                  <ChevronDown className="w-3.5 h-3.5 hidden sm:inline" />
                </>
              )}
            </button>

            {showLoginDrop && (
              <div className="absolute right-0 top-full pt-1 w-[230px] z-50">
                <div className="bg-white text-[#212121] border border-[#E0E0E0] rounded-[2px] shadow-[0_4px_12px_rgba(0,0,0,0.18)]">
                  {!user && (
                    <div className="px-4 py-2.5 border-b border-[#E0E0E0] flex items-center justify-between text-[13px]">
                      <span className="font-medium text-[#212121]">New customer?</span>
                      <button
                        type="button"
                        onClick={() => {
                          setShowLoginDrop(false);
                          onOpenLoginModal();
                        }}
                        className="text-[#2874F0] font-semibold hover:underline cursor-pointer"
                      >
                        Sign Up
                      </button>
                    </div>
                  )}
                  <ul className="py-1 text-[13px]">
                    <li>
                      <button
                        type="button"
                        onClick={() => {
                          setShowLoginDrop(false);
                          if (!user) onOpenLoginModal();
                          else onShowToast(`Signed in as ${user.name} (${user.phone})`);
                        }}
                        className="w-full px-4 py-2.5 hover:bg-[#F5F7FA] flex items-center gap-3 text-left cursor-pointer"
                      >
                        <User className="w-4 h-4 text-[#2874F0]" />
                        <span>My Profile</span>
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => {
                          setShowLoginDrop(false);
                          onShowToast('Flipkart Plus Zone: SuperCoins Balance — 240');
                        }}
                        className="w-full px-4 py-2.5 hover:bg-[#F5F7FA] flex items-center gap-3 text-left cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4 text-[#2874F0]" />
                        <span>Flipkart Plus Zone</span>
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => {
                          setShowLoginDrop(false);
                          onOpenOrders();
                        }}
                        className="w-full px-4 py-2.5 hover:bg-[#F5F7FA] flex items-center justify-between text-left cursor-pointer"
                      >
                        <span className="flex items-center gap-3">
                          <Package className="w-4 h-4 text-[#2874F0]" />
                          <span>Orders</span>
                        </span>
                        {ordersCount > 0 && (
                          <span className="bg-[#F0F5FF] text-[#2874F0] text-[11px] font-bold px-1.5 py-0.5 rounded-[2px]">
                            {ordersCount}
                          </span>
                        )}
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => {
                          setShowLoginDrop(false);
                          onOpenWishlist();
                        }}
                        className="w-full px-4 py-2.5 hover:bg-[#F5F7FA] flex items-center justify-between text-left cursor-pointer"
                      >
                        <span className="flex items-center gap-3">
                          <Heart className="w-4 h-4 text-[#2874F0]" />
                          <span>Wishlist</span>
                        </span>
                        {wishlistCount > 0 && (
                          <span className="bg-[#F0F5FF] text-[#2874F0] text-[11px] font-bold px-1.5 py-0.5 rounded-[2px]">
                            {wishlistCount}
                          </span>
                        )}
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => {
                          setShowLoginDrop(false);
                          onShowToast('Rewards: Unlock ₹500 off coupon on your next order');
                        }}
                        className="w-full px-4 py-2.5 hover:bg-[#F5F7FA] flex items-center gap-3 text-left cursor-pointer"
                      >
                        <Award className="w-4 h-4 text-[#2874F0]" />
                        <span>Rewards</span>
                      </button>
                    </li>
                    <li className="border-t border-[#F0F0F0]">
                      {user ? (
                        <button
                          type="button"
                          onClick={() => {
                            setShowLoginDrop(false);
                            onLogout();
                          }}
                          className="w-full px-4 py-2.5 hover:bg-[#F5F7FA] flex items-center gap-3 text-left text-[#D32F2F] cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Logout</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setShowLoginDrop(false);
                            onOpenLoginModal();
                          }}
                          className="w-full px-4 py-2.5 hover:bg-[#F5F7FA] flex items-center gap-3 text-left text-[#2874F0] font-medium cursor-pointer"
                        >
                          <LogIn className="w-4 h-4" />
                          <span>Sign In</span>
                        </button>
                      )}
                    </li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Become a Seller */}
          <button
            type="button"
            onClick={onOpenSeller}
            className="hidden sm:block text-[14px] font-semibold text-white hover:text-[#FFE500] cursor-pointer whitespace-nowrap"
          >
            Become a Seller
          </button>

          {/* More Dropdown */}
          <div
            className="relative hidden md:block"
            onMouseEnter={() => setShowMoreDrop(true)}
            onMouseLeave={() => setShowMoreDrop(false)}
          >
            <button
              type="button"
              className="text-[14px] font-semibold text-white flex items-center gap-1 cursor-pointer py-1"
            >
              <span>More</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showMoreDrop ? 'rotate-180' : ''}`} />
            </button>
            {showMoreDrop && (
              <div className="absolute right-0 top-full pt-1 w-[220px] z-50">
                <div className="bg-white text-[#212121] border border-[#E0E0E0] rounded-[2px] shadow-[0_4px_12px_rgba(0,0,0,0.18)] py-1 text-[13px]">
                  <button
                    type="button"
                    onClick={() => {
                      setShowMoreDrop(false);
                      onShowToast('Notifications enabled for Price Drops & Flash Sales');
                    }}
                    className="w-full px-4 py-2.5 hover:bg-[#F5F7FA] flex items-center gap-3 text-left cursor-pointer"
                  >
                    <Bell className="w-4 h-4 text-[#2874F0]" />
                    <span>Notification Preferences</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMoreDrop(false);
                      onShowToast('24x7 Customer Care: Call 1800-202-9898');
                    }}
                    className="w-full px-4 py-2.5 hover:bg-[#F5F7FA] flex items-center gap-3 text-left cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4 text-[#2874F0]" />
                    <span>24x7 Customer Care</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMoreDrop(false);
                      onShowToast('Flipkart Mobile App available on Android & iOS');
                    }}
                    className="w-full px-4 py-2.5 hover:bg-[#F5F7FA] flex items-center gap-3 text-left cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#2874F0]" />
                    <span>Download App</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Cart Button */}
          <button
            type="button"
            onClick={onOpenCart}
            className="flex items-center gap-2 text-[14px] font-semibold text-white hover:text-[#FFE500] cursor-pointer relative py-1"
            aria-label="Open Cart"
          >
            <div className="relative">
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-[#FF6161] text-white text-[10px] font-bold min-w-[17px] h-[17px] px-1 rounded-[2px] border border-white flex items-center justify-center leading-none">
                  {cartCount}
                </span>
              )}
            </div>
            <span className="hidden sm:inline">Cart</span>
          </button>
        </div>
      </div>
    </header>
  );
}
