import React, { useState, useEffect } from 'react';
import {
  ShoppingCart,
  Zap,
  Star,
  Tag,
  MapPin,
  Heart,
  ChevronRight,
  CheckCircle2,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';
import { formatINR, calcDiscount, handleImgError } from '../utils/formatters';
import { api } from '../services/api';
import FlipkartAssuredBadge from './FlipkartAssuredBadge';

export default function ProductDetailPage({
  product,
  user,
  inCart,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
  onGoToCart,
  onNavigateHome,
  onSelectCategory,
  onOpenLogin,
  onShowToast,
}) {
  const [liveProduct, setLiveProduct] = useState(product);
  const images =
    liveProduct.gallery && liveProduct.gallery.length > 0
      ? liveProduct.gallery
      : [liveProduct.image];
  const [selectedImg, setSelectedImg] = useState(images[0]);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50, active: false });
  const [pincode, setPincode] = useState('226010');
  const [deliveryStatus, setDeliveryStatus] = useState({
    checkedPin: '226010',
    city: 'Lucknow',
    text: 'Delivery by Tomorrow, 11 PM | Free',
    valid: true,
  });

  // Review form state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setLiveProduct(product);
    const imgs = product.gallery && product.gallery.length > 0 ? product.gallery : [product.image];
    setSelectedImg(imgs[0]);

    let cancelled = false;
    api
      .getProductById(product.id)
      .then((res) => {
        if (!cancelled && res.product) {
          setLiveProduct(res.product);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [product]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      onOpenLogin();
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await api.postReview(liveProduct.id, {
        rating: revRating,
        title: revTitle,
        comment: revComment,
        location: user.addresses?.[0]?.city || 'India',
      });
      setLiveProduct((prev) => ({
        ...prev,
        reviewsCount: (prev.reviewsCount || 0) + 1,
        reviews: [res.review, ...(prev.reviews || [])],
      }));
      setRevTitle('');
      setRevComment('');
      setShowReviewForm(false);
      onShowToast?.('Thank you! Your review has been published.');
    } catch (err) {
      onShowToast?.(err.message || 'Could not submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const discount = calcDiscount(product.mrp, product.price);
  const savings = Math.max(0, product.mrp - product.price);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y, active: true });
  };

  const handleCheckPincode = (e) => {
    e.preventDefault();
    const clean = pincode.trim();
    if (!/^\d{6}$/.test(clean)) {
      setDeliveryStatus({
        checkedPin: clean,
        city: '',
        text: 'Please enter a valid 6-digit Indian pincode',
        valid: false,
      });
      return;
    }
    const cityMap = {
      '226001': 'Lucknow',
      '226010': 'Lucknow',
      '110001': 'New Delhi',
      '400001': 'Mumbai',
      '560001': 'Bengaluru',
      '700001': 'Kolkata',
      '600001': 'Chennai',
      '500001': 'Hyderabad',
    };
    const city = cityMap[clean] || 'Your Area';
    setDeliveryStatus({
      checkedPin: clean,
      city,
      text: 'Delivery by Tomorrow, 11 PM | Free',
      valid: true,
    });
  };

  return (
    <div className="max-w-[1280px] mx-auto px-2 sm:px-4 py-3">
      <div className="bg-white border border-[#E0E0E0] rounded-[2px] p-3 sm:p-5">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* LEFT COLUMN (40% Sticky) */}
          <div className="w-full lg:w-[40%] lg:sticky lg:top-[72px] shrink-0">
            <div className="flex flex-col-reverse sm:flex-row gap-2.5">
              {/* Vertical Thumbnail Gallery */}
              <div className="flex sm:flex-col gap-2 overflow-x-auto no-scrollbar">
                {images.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onMouseEnter={() => setSelectedImg(imgUrl)}
                    onClick={() => setSelectedImg(imgUrl)}
                    className={`w-14 h-14 sm:w-16 sm:h-16 p-1 bg-white border rounded-[2px] shrink-0 cursor-pointer ${
                      selectedImg === imgUrl
                        ? 'border-2 border-[#2874F0]'
                        : 'border-[#E0E0E0] hover:border-[#2874F0]'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.title} view ${idx + 1}`}
                      onError={handleImgError}
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>

              {/* Main Image Preview with Hover Zoom */}
              <div
                onMouseMove={handleMouseMove}
                onMouseLeave={() => setZoomOrigin((z) => ({ ...z, active: false }))}
                className="relative flex-1 h-[320px] sm:h-[400px] bg-white border border-[#E0E0E0] rounded-[2px] flex items-center justify-center p-4 overflow-hidden cursor-crosshair"
              >
                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label="Toggle Wishlist"
                  className="absolute top-3 right-3 z-10 w-9 h-9 bg-white border border-[#E0E0E0] rounded-[2px] flex items-center justify-center shadow-xs cursor-pointer"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isWishlisted ? 'fill-[#FF4343] text-[#FF4343]' : 'text-[#C2C2C2]'
                    }`}
                  />
                </button>
                <img
                  src={selectedImg}
                  alt={product.title}
                  onError={handleImgError}
                  style={
                    zoomOrigin.active
                      ? {
                          transform: 'scale(1.65)',
                          transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                        }
                      : undefined
                  }
                  className="max-h-full max-w-full object-contain transition-transform duration-150 ease-out"
                />
              </div>
            </div>

            {/* Two Full-Width Sharp Action Buttons */}
            <div className="grid grid-cols-2 gap-2.5 mt-3">
              {inCart ? (
                <button
                  type="button"
                  onClick={onGoToCart}
                  className="w-full bg-[#FF9F00] hover:bg-[#f39700] text-white font-bold text-[14px] sm:text-[15px] py-3.5 rounded-[2px] shadow-xs flex items-center justify-center gap-2 uppercase tracking-wide cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4 fill-white" />
                  GO TO CART
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onAddToCart(product)}
                  className="w-full bg-[#FF9F00] hover:bg-[#f39700] text-white font-bold text-[14px] sm:text-[15px] py-3.5 rounded-[2px] shadow-xs flex items-center justify-center gap-2 uppercase tracking-wide cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4 fill-white" />
                  ADD TO CART
                </button>
              )}

              <button
                type="button"
                onClick={() => onBuyNow(product)}
                className="w-full bg-[#FB641B] hover:bg-[#ea5810] text-white font-bold text-[14px] sm:text-[15px] py-3.5 rounded-[2px] shadow-xs flex items-center justify-center gap-2 uppercase tracking-wide cursor-pointer"
              >
                <Zap className="w-4 h-4 fill-white" />
                BUY NOW
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN (60%) */}
          <div className="w-full lg:w-[60%] min-w-0">
            {/* Breadcrumbs */}
            <nav className="flex items-center flex-wrap gap-1 text-[12px] text-[#878787] mb-2">
              <button
                type="button"
                onClick={onNavigateHome}
                className="hover:text-[#2874F0] cursor-pointer"
              >
                Home
              </button>
              <ChevronRight className="w-3 h-3" />
              <button
                type="button"
                onClick={() => onSelectCategory(product.category)}
                className="hover:text-[#2874F0] cursor-pointer"
              >
                {product.category}
              </button>
              <ChevronRight className="w-3 h-3" />
              <span>{product.brand}</span>
              <ChevronRight className="w-3 h-3" />
              <span className="truncate max-w-[220px] text-[#212121]">{product.title}</span>
            </nav>

            {/* Title */}
            <h1 className="text-[18px] sm:text-[20px] font-medium text-[#212121] leading-snug">
              {product.title}
            </h1>

            {/* Rating Pill & Assured */}
            <div className="flex items-center flex-wrap gap-2.5 mt-2">
              <span className="inline-flex items-center gap-1 bg-[#388E3C] text-white text-[12px] font-bold px-2 py-0.5 rounded-[2px]">
                <span>{product.rating.toFixed(1)}</span>
                <Star className="w-3 h-3 fill-white text-white" />
              </span>
              <span className="text-[13px] font-medium text-[#878787]">
                {product.ratingsText}
              </span>
              {product.assured && <FlipkartAssuredBadge />}
            </div>

            {/* Special Price & Pricing Row */}
            <div className="mt-3">
              {savings > 0 && (
                <p className="text-[13px] font-bold text-[#388E3C] mb-0.5">
                  Special price: Extra {formatINR(savings)} off
                </p>
              )}
              <div className="flex items-baseline flex-wrap gap-3">
                <span className="text-[26px] sm:text-[28px] font-bold text-[#212121]">
                  {formatINR(product.price)}
                </span>
                {product.mrp > product.price && (
                  <span className="text-[15px] text-[#878787] line-through">
                    {formatINR(product.mrp)}
                  </span>
                )}
                {discount > 0 && (
                  <span className="text-[15px] font-bold text-[#388E3C]">
                    {discount}% off
                  </span>
                )}
              </div>
              <p className="text-[12px] text-[#878787] mt-0.5">
                + ₹49 Secured Packaging Fee · EMI starts at {formatINR(Math.round(product.price / 12))}/month
              </p>
            </div>

            {/* Available Bank Offers */}
            <div className="mt-4">
              <h3 className="text-[14px] font-bold text-[#212121] mb-2">
                Available offers
              </h3>
              <ul className="space-y-2 text-[13px] text-[#212121]">
                <li className="flex items-start gap-2">
                  <Tag className="w-4 h-4 text-[#388E3C] shrink-0 mt-0.5" />
                  <span>
                    <strong className="font-semibold">Bank Offer</strong> 5% Cashback on Flipkart Axis Bank Card{' '}
                    <span className="text-[#2874F0] font-medium">T&C</span>
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Tag className="w-4 h-4 text-[#388E3C] shrink-0 mt-0.5" />
                  <span>
                    <strong className="font-semibold">Bank Offer</strong> 10% Instant Discount up to ₹1,500 on HDFC Bank Credit Card EMI Txns{' '}
                    <span className="text-[#2874F0] font-medium">T&C</span>
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Tag className="w-4 h-4 text-[#388E3C] shrink-0 mt-0.5" />
                  <span>
                    <strong className="font-semibold">Special Price</strong> Get extra {discount}% off (price inclusive of cashback/coupon){' '}
                    <span className="text-[#2874F0] font-medium">T&C</span>
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Tag className="w-4 h-4 text-[#388E3C] shrink-0 mt-0.5" />
                  <span>
                    <strong className="font-semibold">No Cost EMI</strong> available on Bajaj Finserv & Major Credit Cards
                  </span>
                </li>
              </ul>
            </div>

            {/* Pincode Delivery Checker */}
            <div className="mt-5 pt-4 border-t border-[#F0F0F0] flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-10">
              <span className="text-[13px] font-semibold text-[#878787] w-24 shrink-0 pt-1">
                Delivery
              </span>
              <div className="flex-1">
                <form
                  onSubmit={handleCheckPincode}
                  className="inline-flex items-center border-b-2 border-[#2874F0] pb-1 gap-2"
                >
                  <MapPin className="w-4 h-4 text-[#2874F0]" />
                  <input
                    type="text"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter Delivery Pincode"
                    className="text-[13px] font-medium text-[#212121] focus:outline-none w-[140px]"
                  />
                  <button
                    type="submit"
                    className="text-[13px] font-semibold text-[#2874F0] hover:text-[#1a5dc9] cursor-pointer"
                  >
                    Check
                  </button>
                </form>

                <div className="mt-2 text-[13px]">
                  {deliveryStatus.valid ? (
                    <div className="flex items-center gap-1.5 font-semibold text-[#212121]">
                      <CheckCircle2 className="w-4 h-4 text-[#388E3C]" />
                      <span>{deliveryStatus.text}</span>
                      <span className="text-[#878787] font-normal">
                        ({deliveryStatus.city} - {deliveryStatus.checkedPin})
                      </span>
                    </div>
                  ) : (
                    <p className="text-[#D32F2F] font-medium">{deliveryStatus.text}</p>
                  )}
                  <p className="text-[12px] text-[#878787] mt-0.5">
                    If ordered within 4 hrs 20 mins · Cash on Delivery available
                  </p>
                </div>
              </div>
            </div>

            {/* Highlights */}
            <div className="mt-5 pt-4 border-t border-[#F0F0F0] flex flex-col sm:flex-row gap-3 sm:gap-10">
              <span className="text-[13px] font-semibold text-[#878787] w-24 shrink-0">
                Highlights
              </span>
              <ul className="list-disc pl-4 space-y-1.5 text-[13px] text-[#212121]">
                {product.highlights.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </div>

            {/* Seller & Warranty */}
            <div className="mt-5 pt-4 border-t border-[#F0F0F0] flex flex-col sm:flex-row gap-3 sm:gap-10 text-[13px]">
              <span className="text-[13px] font-semibold text-[#878787] w-24 shrink-0">
                Seller
              </span>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[#2874F0]">SuperComNet</span>
                  <span className="inline-flex items-center gap-0.5 bg-[#2874F0] text-white text-[11px] font-bold px-1.5 py-[1px] rounded-[2px]">
                    4.8 <Star className="w-2.5 h-2.5 fill-white text-white" />
                  </span>
                </div>
                <div className="flex flex-wrap gap-4 text-[#212121]">
                  <span className="flex items-center gap-1.5">
                    <RotateCcw className="w-4 h-4 text-[#2874F0]" />
                    7 Days Service Center Replacement
                  </span>
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#2874F0]" />
                    GST Invoice Available
                  </span>
                </div>
              </div>
            </div>

            {/* Specifications Table */}
            <div className="mt-6 border border-[#E0E0E0] rounded-[2px]">
              <div className="px-4 py-3 border-b border-[#E0E0E0] bg-[#FAFAFA]">
                <h2 className="text-[18px] font-semibold text-[#212121]">
                  Specifications
                </h2>
              </div>
              <div className="divide-y divide-[#F0F0F0]">
                {Object.entries(product.specs).map(([key, val]) => (
                  <div
                    key={key}
                    className="px-4 py-2.5 flex flex-col sm:flex-row gap-1 sm:gap-6 text-[13px]"
                  >
                    <span className="text-[#878787] sm:w-[180px] shrink-0">{key}</span>
                    <span className="text-[#212121] font-normal">{val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Ratings & Reviews Section */}
            <div className="mt-6 border border-[#E0E0E0] rounded-[2px]">
              <div className="px-4 py-3 border-b border-[#E0E0E0] bg-[#FAFAFA] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <h2 className="text-[18px] font-semibold text-[#212121]">
                    Ratings &amp; Reviews
                  </h2>
                  <span className="inline-flex items-center gap-1 bg-[#388E3C] text-white text-[12px] font-bold px-2 py-0.5 rounded-[2px]">
                    {liveProduct.rating.toFixed(1)} <Star className="w-3 h-3 fill-white text-white" />
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!user) onOpenLogin();
                    else setShowReviewForm((v) => !v);
                  }}
                  className="bg-white border border-[#E0E0E0] hover:border-[#2874F0] text-[#212121] text-[13px] font-semibold px-4 py-1.5 rounded-[2px] shadow-2xs cursor-pointer"
                >
                  Rate Product
                </button>
              </div>

              {showReviewForm && (
                <form
                  onSubmit={handleSubmitReview}
                  className="p-4 bg-[#F5FAFF] border-b border-[#E0E0E0] space-y-3"
                >
                  <div className="flex items-center gap-2 text-[13px]">
                    <span className="font-semibold text-[#212121]">Your Rating:</span>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRevRating(star)}
                        className="cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= revRating
                              ? 'fill-[#FF9F00] text-[#FF9F00]'
                              : 'text-[#C2C2C2]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <input
                    required
                    value={revTitle}
                    onChange={(e) => setRevTitle(e.target.value)}
                    placeholder="Review title (e.g., Value for money!)"
                    className="w-full bg-white border border-[#E0E0E0] px-3 py-2 text-[13px] rounded-[2px] focus:outline-none focus:border-[#2874F0]"
                  />
                  <textarea
                    required
                    rows={2}
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    placeholder="Write your experience with this product..."
                    className="w-full bg-white border border-[#E0E0E0] px-3 py-2 text-[13px] rounded-[2px] focus:outline-none focus:border-[#2874F0]"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="bg-[#FB641B] hover:bg-[#ea5810] text-white text-[13px] font-bold uppercase px-5 py-2 rounded-[2px] cursor-pointer"
                    >
                      {submittingReview ? 'Submitting...' : 'Submit Review'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowReviewForm(false)}
                      className="text-[13px] text-[#878787] px-3 py-2 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="divide-y divide-[#F0F0F0]">
                {(liveProduct.reviews || []).map((rev) => (
                  <div key={rev.id} className="p-4">
                    <div className="flex items-center gap-2.5 mb-1.5">
                      <span className="inline-flex items-center gap-0.5 bg-[#388E3C] text-white text-[11px] font-bold px-1.5 py-[1px] rounded-[2px]">
                        {rev.rating} <Star className="w-2.5 h-2.5 fill-white text-white" />
                      </span>
                      <span className="text-[14px] font-semibold text-[#212121]">
                        {rev.title}
                      </span>
                    </div>
                    <p className="text-[13px] text-[#212121] leading-relaxed mb-2">
                      {rev.comment}
                    </p>
                    <div className="flex items-center flex-wrap gap-2 text-[12px] text-[#878787]">
                      <span className="font-semibold text-[#878787]">{rev.author}</span>
                      <span className="inline-flex items-center gap-1 text-[#878787]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#878787]" />
                        Certified Buyer, {rev.location}
                      </span>
                      <span>· {rev.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
