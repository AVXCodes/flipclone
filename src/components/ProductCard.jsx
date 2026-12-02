import React from 'react';
import { Heart, Star } from 'lucide-react';
import { formatINR, calcDiscount, handleImgError } from '../utils/formatters';
import FlipkartAssuredBadge from './FlipkartAssuredBadge';

export default function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onOpenProduct,
  compact = false,
}) {
  const discount = calcDiscount(product.mrp, product.price);

  return (
    <div
      onClick={() => onOpenProduct(product)}
      className={`group relative bg-white border border-[#E0E0E0] rounded-[2px] hover:shadow-[0_3px_12px_rgba(0,0,0,0.12)] transition-shadow duration-150 cursor-pointer flex flex-col justify-between ${
        compact ? 'p-3 min-w-[190px] sm:min-w-[210px] max-w-[220px]' : 'p-3.5'
      }`}
    >
      {/* Wishlist Heart */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleWishlist(product.id);
        }}
        aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        className="absolute top-2.5 right-2.5 z-10 p-1.5 rounded-[2px] bg-white/80 hover:bg-white cursor-pointer"
      >
        <Heart
          className={`w-4 h-4 transition-colors ${
            isWishlisted
              ? 'fill-[#FF4343] text-[#FF4343]'
              : 'text-[#C2C2C2] hover:text-[#878787]'
          }`}
        />
      </button>

      {/* Product Image */}
      <div className="w-full h-[160px] sm:h-[180px] bg-white flex items-center justify-center p-2 overflow-hidden mb-2.5">
        <img
          src={product.image}
          alt={product.title}
          onError={handleImgError}
          className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-200"
        />
      </div>

      {/* Product Info */}
      <div className="flex flex-col flex-1 justify-between">
        <div>
          <h3 className="text-[13px] sm:text-[14px] font-medium text-[#212121] group-hover:text-[#2874F0] line-clamp-2 leading-[1.35] mb-1.5 min-h-[36px]">
            {product.title}
          </h3>

          {/* Rating + Assured */}
          <div className="flex items-center flex-wrap gap-1.5 mb-2">
            <span className="inline-flex items-center gap-0.5 bg-[#388E3C] text-white text-[11px] font-bold px-1.5 py-[1px] rounded-[2px] leading-tight">
              <span>{product.rating.toFixed(1)}</span>
              <Star className="w-2.5 h-2.5 fill-white text-white" />
            </span>
            <span className="text-[12px] text-[#878787] font-medium">
              ({product.reviewsCount.toLocaleString('en-IN')})
            </span>
            {product.assured && <FlipkartAssuredBadge compact />}
          </div>
        </div>

        <div>
          {/* Price Row */}
          <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0.5">
            <span className="text-[15px] sm:text-[16px] font-bold text-[#212121]">
              {formatINR(product.price)}
            </span>
            {product.mrp > product.price && (
              <span className="text-[12px] text-[#878787] line-through">
                {formatINR(product.mrp)}
              </span>
            )}
            {discount > 0 && (
              <span className="text-[12px] font-bold text-[#388E3C]">
                {discount}% off
              </span>
            )}
          </div>

          {/* Micro-copy */}
          <div className="mt-1 flex items-center gap-2 text-[11px] font-semibold">
            {product.freeDelivery && (
              <span className="text-[#212121] font-normal">Free delivery</span>
            )}
            {product.bankOffer && (
              <span className="text-[#388E3C]">{product.bankOffer}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
