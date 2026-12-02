import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { handleImgError } from '../utils/formatters';

export default function CategoryStrip({ activeCategory, onSelectCategory }) {
  const [hoveredCat, setHoveredCat] = useState(null);

  return (
    <div className="bg-white border-b border-[#E0E0E0] relative z-30">
      <div className="max-w-[1280px] mx-auto px-2 sm:px-4">
        <div className="flex items-center justify-between overflow-x-auto no-scrollbar py-2.5 gap-4 sm:gap-2">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            const isHovered = hoveredCat === cat.id;
            return (
              <div
                key={cat.id}
                className="relative flex flex-col items-center min-w-[78px] sm:min-w-[96px] shrink-0"
                onMouseEnter={() => setHoveredCat(cat.id)}
                onMouseLeave={() => setHoveredCat(null)}
              >
                <button
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className="flex flex-col items-center gap-1 group cursor-pointer focus:outline-none"
                >
                  <div className="w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center">
                    <img
                      src={cat.icon}
                      alt={cat.label}
                      onError={handleImgError}
                      className="w-12 h-12 sm:w-14 sm:h-14 object-contain group-hover:scale-105 transition-transform duration-150"
                    />
                  </div>
                  <span
                    className={`text-[12px] sm:text-[13px] font-semibold flex items-center gap-0.5 whitespace-nowrap ${
                      isActive || isHovered ? 'text-[#2874F0]' : 'text-[#212121]'
                    }`}
                  >
                    {cat.label}
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-150 ${
                        isHovered ? 'rotate-180 text-[#2874F0]' : 'text-[#878787]'
                      }`}
                    />
                  </span>
                </button>

                {/* Mega Menu on Hover (Desktop) */}
                {isHovered && (
                  <div className="hidden md:block absolute top-full left-1/2 -translate-x-1/2 pt-2 z-50">
                    <div className="bg-white border border-[#E0E0E0] rounded-[2px] shadow-[0_6px_16px_rgba(0,0,0,0.16)] p-4 w-[420px] grid grid-cols-2 gap-4">
                      {cat.subcategories.map((sub) => (
                        <div key={sub.title}>
                          <div className="text-[12px] font-bold text-[#212121] pb-1.5 mb-1.5 border-b border-[#F0F0F0] flex items-center justify-between">
                            <span>{sub.title}</span>
                            <ChevronRight className="w-3.5 h-3.5 text-[#878787]" />
                          </div>
                          <ul className="space-y-1">
                            {sub.items.map((item) => (
                              <li key={item}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setHoveredCat(null);
                                    onSelectCategory(cat.id);
                                  }}
                                  className="text-[12px] text-[#555] hover:text-[#2874F0] hover:font-medium text-left w-full py-0.5 cursor-pointer"
                                >
                                  {item}
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
