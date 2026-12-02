import React from 'react';
import { ShieldCheck, Minus, Plus, MapPin } from 'lucide-react';
import { formatINR, calcDiscount, handleImgError } from '../utils/formatters';
import FlipkartAssuredBadge from './FlipkartAssuredBadge';

export default function CartPage({
  cartItems,
  savedItems,
  onUpdateQty,
  onRemoveFromCart,
  onSaveForLater,
  onMoveToCart,
  onRemoveSaved,
  onOpenProduct,
  onPlaceOrder,
  onContinueShopping,
}) {
  const totalItems = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const totalMrp = cartItems.reduce((sum, item) => sum + item.mrp * item.qty, 0);
  const totalPrice = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const packagingFee = cartItems.length > 0 ? 59 : 0;
  const finalTotal = totalPrice + packagingFee;
  const totalDiscount = Math.max(0, totalMrp - totalPrice);

  if (cartItems.length === 0 && savedItems.length === 0) {
    return (
      <div className="max-w-[1280px] mx-auto px-2 sm:px-4 py-4">
        <div className="bg-white border border-[#E0E0E0] rounded-[2px] py-16 px-4 text-center">
          <div className="w-40 h-28 mx-auto mb-4 bg-[#F1F3F6] border border-[#E0E0E0] rounded-[2px] flex items-center justify-center">
            <span className="text-[14px] font-bold text-[#2874F0] italic">Flipkart Cart</span>
          </div>
          <h2 className="text-[18px] font-semibold text-[#212121]">Your cart is empty!</h2>
          <p className="text-[13px] text-[#878787] mt-1 mb-5">
            Add items to it now.
          </p>
          <button
            type="button"
            onClick={onContinueShopping}
            className="bg-[#2874F0] hover:bg-[#1a5dc9] text-white text-[14px] font-semibold px-10 py-2.5 rounded-[2px] shadow-xs cursor-pointer"
          >
            Shop now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-2 sm:px-4 py-3">
      <div className="flex flex-col lg:flex-row gap-4 items-start">
        {/* LEFT COLUMN (68%) */}
        <div className="w-full lg:w-[68%] space-y-3">
          {/* Deliver To Bar */}
          <div className="bg-white border border-[#E0E0E0] rounded-[2px] px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[13px]">
              <MapPin className="w-4 h-4 text-[#2874F0]" />
              <span className="text-[#212121]">
                Deliver to: <strong>Lucknow - 226001</strong>
              </span>
              <span className="bg-[#F0F0F0] text-[#878787] text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-[2px]">
                Home
              </span>
            </div>
            <button
              type="button"
              onClick={onPlaceOrder}
              disabled={cartItems.length === 0}
              className="text-[12px] font-semibold text-[#2874F0] border border-[#E0E0E0] px-3 py-1.5 rounded-[2px] hover:border-[#2874F0] disabled:opacity-50 cursor-pointer"
            >
              Change
            </button>
          </div>

          {/* Cart Items */}
          {cartItems.length > 0 && (
            <div className="bg-white border border-[#E0E0E0] rounded-[2px]">
              <div className="px-4 py-3 border-b border-[#F0F0F0] flex items-center justify-between">
                <h1 className="text-[16px] font-semibold text-[#212121]">
                  My Cart ({totalItems})
                </h1>
              </div>

              <div className="divide-y divide-[#F0F0F0]">
                {cartItems.map((item) => {
                  const discount = calcDiscount(item.mrp, item.price);
                  return (
                    <div key={item.id} className="p-4 flex flex-col sm:flex-row gap-4">
                      {/* Image + Stepper */}
                      <div className="flex flex-col items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => onOpenProduct(item)}
                          className="w-24 h-24 sm:w-28 sm:h-28 bg-white flex items-center justify-center p-1 cursor-pointer"
                        >
                          <img
                            src={item.image}
                            alt={item.title}
                            onError={handleImgError}
                            className="max-h-full max-w-full object-contain"
                          />
                        </button>

                        {/* - / + Quantity Stepper */}
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, item.qty - 1)}
                            disabled={item.qty <= 1}
                            aria-label="Decrease quantity"
                            className="w-7 h-7 border border-[#C2C2C2] rounded-full flex items-center justify-center text-[#212121] disabled:opacity-40 hover:border-[#212121] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-10 text-center border border-[#E0E0E0] py-0.5 text-[13px] font-semibold text-[#212121] rounded-[2px]">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, item.qty + 1)}
                            aria-label="Increase quantity"
                            className="w-7 h-7 border border-[#C2C2C2] rounded-full flex items-center justify-center text-[#212121] hover:border-[#212121] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Details */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1">
                            <button
                              type="button"
                              onClick={() => onOpenProduct(item)}
                              className="text-[15px] font-medium text-[#212121] hover:text-[#2874F0] text-left line-clamp-2 cursor-pointer"
                            >
                              {item.title}
                            </button>
                            <span className="text-[12px] text-[#212121] shrink-0">
                              Delivery by Tomorrow |{' '}
                              <span className="text-[#388E3C] font-semibold">Free</span>
                            </span>
                          </div>

                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[12px] text-[#878787]">
                              Seller: SuperComNet
                            </span>
                            {item.assured && <FlipkartAssuredBadge compact />}
                          </div>

                          <div className="flex items-baseline gap-2.5 mt-3">
                            {item.mrp > item.price && (
                              <span className="text-[13px] text-[#878787] line-through">
                                {formatINR(item.mrp * item.qty)}
                              </span>
                            )}
                            <span className="text-[18px] font-bold text-[#212121]">
                              {formatINR(item.price * item.qty)}
                            </span>
                            {discount > 0 && (
                              <span className="text-[13px] font-bold text-[#388E3C]">
                                {discount}% Off
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-5 mt-4">
                          <button
                            type="button"
                            onClick={() => onSaveForLater(item.id)}
                            className="text-[13px] font-bold uppercase text-[#212121] hover:text-[#2874F0] cursor-pointer"
                          >
                            Save for later
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveFromCart(item.id)}
                            className="text-[13px] font-bold uppercase text-[#212121] hover:text-[#D32F2F] cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Sticky Place Order Bar */}
              <div className="sticky bottom-0 bg-white border-t border-[#E0E0E0] px-4 py-3 flex justify-end shadow-[0_-2px_10px_rgba(0,0,0,0.08)]">
                <button
                  type="button"
                  onClick={onPlaceOrder}
                  className="bg-[#FB641B] hover:bg-[#ea5810] text-white text-[15px] font-bold uppercase tracking-wide px-12 py-3 rounded-[2px] shadow-xs cursor-pointer"
                >
                  Place Order
                </button>
              </div>
            </div>
          )}

          {/* Saved For Later */}
          {savedItems.length > 0 && (
            <div className="bg-white border border-[#E0E0E0] rounded-[2px]">
              <div className="px-4 py-3 border-b border-[#F0F0F0]">
                <h2 className="text-[16px] font-semibold text-[#212121]">
                  Saved For Later ({savedItems.length})
                </h2>
              </div>
              <div className="divide-y divide-[#F0F0F0]">
                {savedItems.map((item) => (
                  <div key={item.id} className="p-4 flex gap-4">
                    <img
                      src={item.image}
                      alt={item.title}
                      onError={handleImgError}
                      className="w-20 h-20 object-contain shrink-0 bg-white"
                    />
                    <div className="flex-1 min-w-0">
                      <button
                        type="button"
                        onClick={() => onOpenProduct(item)}
                        className="text-[14px] font-medium text-[#212121] hover:text-[#2874F0] text-left line-clamp-1 cursor-pointer"
                      >
                        {item.title}
                      </button>
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="text-[16px] font-bold text-[#212121]">
                          {formatINR(item.price)}
                        </span>
                        <span className="text-[12px] text-[#878787] line-through">
                          {formatINR(item.mrp)}
                        </span>
                      </div>
                      <div className="flex items-center gap-5 mt-3">
                        <button
                          type="button"
                          onClick={() => onMoveToCart(item.id)}
                          className="text-[13px] font-bold uppercase text-[#212121] hover:text-[#2874F0] cursor-pointer"
                        >
                          Move to Cart
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveSaved(item.id)}
                          className="text-[13px] font-bold uppercase text-[#212121] hover:text-[#D32F2F] cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN (32% Sticky Price Details) */}
        {cartItems.length > 0 && (
          <aside className="w-full lg:w-[32%] lg:sticky lg:top-[72px] space-y-3">
            <div className="bg-white border border-[#E0E0E0] rounded-[2px]">
              <div className="px-4 py-3 border-b border-[#F0F0F0]">
                <h2 className="text-[14px] font-bold uppercase tracking-wide text-[#878787]">
                  Price Details
                </h2>
              </div>

              <div className="p-4 space-y-3.5 text-[14px] text-[#212121]">
                <div className="flex justify-between">
                  <span>Price ({totalItems} {totalItems === 1 ? 'item' : 'items'})</span>
                  <span>{formatINR(totalMrp)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Discount</span>
                  <span className="text-[#388E3C] font-medium">
                    − {formatINR(totalDiscount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Charges</span>
                  <span className="text-[#388E3C] font-medium">
                    <span className="line-through text-[#878787] mr-1">₹40</span>
                    FREE
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Secured Packaging Fee</span>
                  <span>{formatINR(packagingFee)}</span>
                </div>

                <div className="pt-3 border-t border-dashed border-[#E0E0E0] flex justify-between text-[17px] font-bold text-[#212121]">
                  <span>Total Amount</span>
                  <span>{formatINR(finalTotal)}</span>
                </div>

                <p className="pt-2 border-t border-[#F0F0F0] text-[13px] font-semibold text-[#388E3C]">
                  You will save {formatINR(totalDiscount)} on this order
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 px-2 text-[12px] text-[#878787] font-medium">
              <ShieldCheck className="w-6 h-6 text-[#878787] shrink-0" />
              <span>
                Safe and Secure Payments. Easy returns. 100% Authentic products.
              </span>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
