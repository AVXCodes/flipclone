import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { HERO_BANNERS } from '../data/banners';
import { handleImgError } from '../utils/formatters';

export default function HeroCarousel({ onSelectCategory }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % HERO_BANNERS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [paused]);

  const prevSlide = () => {
    setIndex((prev) => (prev - 1 + HERO_BANNERS.length) % HERO_BANNERS.length);
  };

  const nextSlide = () => {
    setIndex((prev) => (prev + 1) % HERO_BANNERS.length);
  };

  return (
    <div
      className="relative w-full overflow-hidden bg-white border border-[#E0E0E0] rounded-[2px] select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="flex transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {HERO_BANNERS.map((banner) => (
          <div
            key={banner.id}
            onClick={() => onSelectCategory(banner.category)}
            className="w-full shrink-0 relative h-[180px] sm:h-[240px] md:h-[280px] cursor-pointer group"
          >
            <img
              src={banner.image}
              alt={banner.title}
              onError={handleImgError}
              className="w-full h-full object-cover"
            />
            <div className={`absolute inset-0 bg-gradient-to-r ${banner.accentBg} flex items-center`}>
              <div className="px-10 sm:px-14 md:px-16 max-w-xl text-white">
                <span className="inline-block bg-[#FFE500] text-[#212121] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-[2px] mb-2">
                  {banner.tag}
                </span>
                <h2 className="text-[20px] sm:text-[28px] md:text-[34px] font-bold leading-tight">
                  {banner.title}
                </h2>
                <p className="text-[12px] sm:text-[15px] text-white/90 mt-1 mb-3">
                  {banner.subtitle}
                </p>
                <span className="inline-block bg-[#2874F0] group-hover:bg-[#1a5dc9] text-white text-[12px] sm:text-[13px] font-semibold px-4 py-2 rounded-[2px] shadow-sm">
                  {banner.cta} →
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Sharp Rectangular Navigation Arrows */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          prevSlide();
        }}
        aria-label="Previous banner"
        className="absolute left-0 top-1/2 -translate-y-1/2 w-[36px] sm:w-[44px] h-[72px] sm:h-[96px] bg-white/90 hover:bg-white text-[#212121] flex items-center justify-center border-r border-t border-b border-[#E0E0E0] rounded-r-[4px] shadow-sm cursor-pointer"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          nextSlide();
        }}
        aria-label="Next banner"
        className="absolute right-0 top-1/2 -translate-y-1/2 w-[36px] sm:w-[44px] h-[72px] sm:h-[96px] bg-white/90 hover:bg-white text-[#212121] flex items-center justify-center border-l border-t border-b border-[#E0E0E0] rounded-l-[4px] shadow-sm cursor-pointer"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Slide Dots */}
      <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/30 px-2 py-1 rounded-[2px]">
        {HERO_BANNERS.map((b, i) => (
          <button
            key={b.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIndex(i);
            }}
            aria-label={`Go to slide ${i + 1}`}
            className={`h-1.5 rounded-[1px] transition-all cursor-pointer ${
              i === index ? 'w-5 bg-white' : 'w-2 bg-white/50'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
