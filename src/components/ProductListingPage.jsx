import React, { useState, useEffect, useMemo } from 'react';
import { SlidersHorizontal, Star, ChevronRight, X } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { api } from '../services/api';
import { formatINR } from '../utils/formatters';
import ProductCard from './ProductCard';
import FlipkartAssuredBadge from './FlipkartAssuredBadge';
import { ProductGridSkeleton } from './SkeletonLoaders';

const SORT_OPTIONS = [
  { id: 'relevance', label: 'Relevance' },
  { id: 'popularity', label: 'Popularity' },
  { id: 'price_asc', label: 'Price -- Low to High' },
  { id: 'price_desc', label: 'Price -- High to Low' },
  { id: 'newest', label: 'Newest First' },
];

export default function ProductListingPage({
  allProducts = [],
  selectedCategory,
  searchQuery,
  wishlistOnly = false,
  wishlistIds,
  onToggleWishlist,
  onOpenProduct,
  onSelectCategory,
  onClearSearch,
}) {
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(150000);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [minRating, setMinRating] = useState(0);
  const [minDiscount, setMinDiscount] = useState(0);
  const [assuredOnly, setAssuredOnly] = useState(false);
  const [sortBy, setSortBy] = useState('relevance');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Available brands derived from allProducts in the active category/search
  const availableBrands = useMemo(() => {
    const pool = allProducts.filter((p) => {
      if (selectedCategory && selectedCategory !== 'ALL' && p.category !== selectedCategory) {
        return false;
      }
      return true;
    });
    return Array.from(new Set(pool.map((p) => p.brand))).sort();
  }, [allProducts, selectedCategory]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await api.getProducts({
          category: selectedCategory,
          search: searchQuery,
          brand: selectedBrands.join(','),
          minPrice: minPrice > 0 ? minPrice : undefined,
          maxPrice: maxPrice < 150000 ? maxPrice : undefined,
          minRating: minRating > 0 ? minRating : undefined,
          minDiscount: minDiscount > 0 ? minDiscount : undefined,
          assured: assuredOnly ? 'true' : undefined,
          sort: sortBy,
        });
        if (!cancelled) {
          const list = wishlistOnly
            ? res.products.filter((p) => wishlistIds.includes(p.id))
            : res.products;
          setProducts(list);
        }
      } catch (err) {
        console.error('Failed to fetch products:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [
    selectedCategory,
    searchQuery,
    selectedBrands,
    minPrice,
    maxPrice,
    minRating,
    minDiscount,
    assuredOnly,
    sortBy,
    wishlistOnly,
    wishlistIds,
  ]);

  const toggleBrand = (brand) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const clearAllFilters = () => {
    setMinPrice(0);
    setMaxPrice(150000);
    setSelectedBrands([]);
    setMinRating(0);
    setMinDiscount(0);
    setAssuredOnly(false);
  };

  const hasActiveFilters =
    minPrice > 0 ||
    maxPrice < 150000 ||
    selectedBrands.length > 0 ||
    minRating > 0 ||
    minDiscount > 0 ||
    assuredOnly;

  const filterSidebarContent = (
    <div className="bg-white border border-[#E0E0E0] rounded-[2px] divide-y divide-[#F0F0F0]">
      <div className="px-4 py-3 flex items-center justify-between">
        <h2 className="text-[16px] font-semibold text-[#212121]">Filters</h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-[12px] font-semibold text-[#2874F0] uppercase hover:underline cursor-pointer"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Categories */}
      <div className="px-4 py-3">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#212121] mb-2">
          Categories
        </p>
        <div className="space-y-1.5 text-[13px]">
          <button
            type="button"
            onClick={() => {
              setSelectedBrands([]);
              onSelectCategory('ALL');
            }}
            className={`block w-full text-left py-0.5 cursor-pointer ${
              !selectedCategory || selectedCategory === 'ALL'
                ? 'font-bold text-[#2874F0]'
                : 'text-[#212121] hover:text-[#2874F0]'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setSelectedBrands([]);
                onSelectCategory(c.id);
              }}
              className={`block w-full text-left py-0.5 cursor-pointer ${
                selectedCategory === c.id
                  ? 'font-bold text-[#2874F0]'
                  : 'text-[#212121] hover:text-[#2874F0]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range Slider + Min/Max Dropdowns */}
      <div className="px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#212121]">
            Price
          </p>
          <span className="text-[12px] font-semibold text-[#2874F0]">
            {formatINR(minPrice)} – {formatINR(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={500}
          max={150000}
          step={500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Math.max(minPrice, Number(e.target.value)))}
          className="w-full fk-range cursor-pointer"
        />
        <div className="flex items-center gap-2 mt-2">
          <select
            value={minPrice}
            onChange={(e) => setMinPrice(Number(e.target.value))}
            aria-label="Minimum price"
            className="flex-1 border border-[#E0E0E0] rounded-[2px] px-2 py-1 text-[12px] bg-white text-[#212121] focus:outline-none focus:border-[#2874F0]"
          >
            <option value={0}>Min</option>
            <option value={1000}>₹1,000</option>
            <option value={5000}>₹5,000</option>
            <option value={15000}>₹15,000</option>
            <option value={30000}>₹30,000</option>
          </select>
          <span className="text-[12px] text-[#878787]">to</span>
          <select
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            aria-label="Maximum price"
            className="flex-1 border border-[#E0E0E0] rounded-[2px] px-2 py-1 text-[12px] bg-white text-[#212121] focus:outline-none focus:border-[#2874F0]"
          >
            <option value={5000}>₹5,000</option>
            <option value={15000}>₹15,000</option>
            <option value={30000}>₹30,000</option>
            <option value={60000}>₹60,000</option>
            <option value={150000}>₹1,50,000+</option>
          </select>
        </div>
      </div>

      {/* Flipkart Assured Toggle */}
      <div className="px-4 py-3">
        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={assuredOnly}
            onChange={(e) => setAssuredOnly(e.target.checked)}
            className="w-4 h-4 accent-[#2874F0] rounded-[2px] cursor-pointer"
          />
          <FlipkartAssuredBadge />
        </label>
      </div>

      {/* Brand Checkboxes */}
      {availableBrands.length > 0 && (
        <div className="px-4 py-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#212121] mb-2">
            Brand
          </p>
          <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
            {availableBrands.map((brand) => (
              <label
                key={brand}
                className="flex items-center gap-2.5 text-[13px] text-[#212121] cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand)}
                  onChange={() => toggleBrand(brand)}
                  className="w-3.5 h-3.5 accent-[#2874F0] cursor-pointer"
                />
                <span>{brand}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Customer Ratings */}
      <div className="px-4 py-3">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#212121] mb-2">
          Customer Ratings
        </p>
        <div className="space-y-1.5 text-[13px]">
          {[
            { label: '4★ & above', val: 4 },
            { label: '3★ & above', val: 3 },
          ].map((opt) => (
            <label
              key={opt.val}
              className="flex items-center gap-2.5 cursor-pointer select-none"
            >
              <input
                type="checkbox"
                checked={minRating === opt.val}
                onChange={() => setMinRating(minRating === opt.val ? 0 : opt.val)}
                className="w-3.5 h-3.5 accent-[#2874F0] cursor-pointer"
              />
              <span className="flex items-center gap-1">
                {opt.label.split(' ')[0]}
                <Star className="w-3 h-3 fill-[#212121] text-[#212121] inline" />
                &amp; above
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Discount */}
      <div className="px-4 py-3">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#212121] mb-2">
          Discount
        </p>
        <div className="space-y-1.5 text-[13px]">
          {[50, 30, 20, 10].map((d) => (
            <label
              key={d}
              className="flex items-center gap-2.5 cursor-pointer select-none"
            >
              <input
                type="checkbox"
                checked={minDiscount === d}
                onChange={() => setMinDiscount(minDiscount === d ? 0 : d)}
                className="w-3.5 h-3.5 accent-[#2874F0] cursor-pointer"
              />
              <span>{d}% or more</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  const headingLabel = wishlistOnly
    ? 'My Wishlist'
    : searchQuery
    ? `Results for "${searchQuery}"`
    : selectedCategory && selectedCategory !== 'ALL'
    ? selectedCategory
    : 'All Products';

  return (
    <div className="max-w-[1280px] mx-auto px-2 sm:px-4 py-3">
      {/* Mobile Filter Trigger */}
      <div className="md:hidden mb-2 flex items-center justify-between bg-white border border-[#E0E0E0] px-3 py-2 rounded-[2px]">
        <span className="text-[13px] font-semibold text-[#212121]">
          {headingLabel} ({products.length})
        </span>
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((v) => !v)}
          className="flex items-center gap-1.5 text-[13px] font-semibold text-[#2874F0] cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
        </button>
      </div>

      {mobileFiltersOpen && <div className="md:hidden mb-3">{filterSidebarContent}</div>}

      <div className="flex flex-col md:flex-row gap-3 items-start">
        {/* Left Sidebar (25% sticky) */}
        <aside className="hidden md:block w-full md:w-[25%] md:sticky md:top-[72px] shrink-0">
          {filterSidebarContent}
        </aside>

        {/* Right Grid (75%) */}
        <main className="w-full md:w-[75%] bg-white border border-[#E0E0E0] rounded-[2px]">
          <div className="px-4 pt-3 pb-2 border-b border-[#F0F0F0]">
            <div className="flex items-center gap-1 text-[12px] text-[#878787] mb-1.5">
              <span>Home</span>
              <ChevronRight className="w-3 h-3" />
              <span className="text-[#212121] font-medium">{headingLabel}</span>
              {searchQuery && (
                <button
                  type="button"
                  onClick={onClearSearch}
                  className="ml-2 inline-flex items-center gap-1 bg-[#F0F5FF] text-[#2874F0] px-1.5 py-0.5 rounded-[2px] text-[11px] font-semibold cursor-pointer"
                >
                  Clear "{searchQuery}" <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-baseline gap-2">
              <h1 className="text-[16px] font-semibold text-[#212121]">{headingLabel}</h1>
              <span className="text-[12px] text-[#878787]">
                (Showing {products.length === 0 ? 0 : 1} – {products.length} products)
              </span>
            </div>

            <div className="flex items-center gap-4 sm:gap-6 mt-3 overflow-x-auto no-scrollbar text-[13px]">
              <span className="font-semibold text-[#212121] shrink-0">Sort By</span>
              {SORT_OPTIONS.map((opt) => {
                const active = sortBy === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSortBy(opt.id)}
                    className={`pb-2 shrink-0 border-b-2 transition-colors cursor-pointer ${
                      active
                        ? 'border-[#2874F0] text-[#2874F0] font-semibold'
                        : 'border-transparent text-[#212121] hover:text-[#2874F0]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {loading ? (
            <ProductGridSkeleton />
          ) : products.length > 0 ? (
            <div className="p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={onToggleWishlist}
                  onOpenProduct={onOpenProduct}
                />
              ))}
            </div>
          ) : (
            <div className="py-16 px-4 text-center">
              <p className="text-[18px] font-semibold text-[#212121] mb-1">
                Sorry, no results found!
              </p>
              <p className="text-[13px] text-[#878787] mb-4">
                Please check the spelling or try adjusting your filters.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="bg-[#2874F0] hover:bg-[#1a5dc9] text-white text-[13px] font-semibold px-5 py-2 rounded-[2px] cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
