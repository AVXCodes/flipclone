import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from './ProductCard';

export default function DealSection({
  title,
  subtitle,
  products,
  wishlistIds,
  onToggleWishlist,
  onOpenProduct,
  onViewAll,
}) {
  const scrollRef = useRef(null);

  const scrollByAmount = (dir) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir * 460, behavior: 'smooth' });
  };

  return (
    <section className="bg-white border border-[#E0E0E0] rounded-[2px] overflow-hidden">
      {/* Section Header */}
      <div className="px-4 py-3 border-b border-[#E0E0E0] flex items-center justify-between gap-4">
        <div>
          <h2 className="text-[18px] sm:text-[20px] font-semibold text-[#212121] leading-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="text-[12px] text-[#878787] mt-0.5">{subtitle}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="bg-[#2874F0] hover:bg-[#1a5dc9] text-white text-[12px] font-semibold uppercase tracking-wide px-4 py-2 rounded-[2px] shadow-xs shrink-0 cursor-pointer"
        >
          VIEW ALL
        </button>
      </div>

      {/* Horizontal Carousel */}
      <div className="relative p-3">
        <div
          ref={scrollRef}
          className="flex gap-3 overflow-x-auto no-scrollbar scroll-smooth"
        >
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              compact
              isWishlisted={wishlistIds.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onOpenProduct={onOpenProduct}
            />
          ))}
        </div>

        {/* Left / Right Scroll Arrows */}
        <button
          type="button"
          onClick={() => scrollByAmount(-1)}
          aria-label="Scroll left"
          className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 w-[34px] h-[72px] bg-white/95 hover:bg-white border border-[#E0E0E0] rounded-r-[3px] shadow-sm items-center justify-center text-[#212121] cursor-pointer z-10"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => scrollByAmount(1)}
          aria-label="Scroll right"
          className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 w-[34px] h-[72px] bg-white/95 hover:bg-white border border-[#E0E0E0] rounded-l-[3px] shadow-sm items-center justify-center text-[#212121] cursor-pointer z-10"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </section>
  );
}
