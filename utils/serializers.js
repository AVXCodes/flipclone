function safeJsonParse(str, fallback) {
  try {
    return typeof str === 'string' ? JSON.parse(str) : str ?? fallback;
  } catch {
    return fallback;
  }
}

function serializeProduct(p) {
  if (!p) return null;
  const gallery = safeJsonParse(p.images, [p.thumbnail]);
  const highlights = safeJsonParse(p.highlights, []);
  const specs = safeJsonParse(p.specifications, {});

  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    description: p.description,
    category: p.category,
    subCategory: p.subCategory,
    brand: p.brand,
    price: p.price,
    mrp: p.mrp,
    discountPercent: p.discountPercent,
    rating: p.rating,
    reviewsCount: p.reviewCount,
    ratingsText: p.ratingsText || `${p.reviewCount.toLocaleString('en-IN')} Ratings`,
    assured: p.isAssured,
    isTrending: p.isTrending,
    isNew: p.isNew,
    freeDelivery: p.freeDelivery,
    bankOffer: p.bankOffer,
    stock: p.stock,
    image: p.thumbnail,
    gallery,
    highlights,
    specs,
    sellerName: p.sellerName,
    sellerRating: p.sellerRating,
    sellerId: p.sellerId,
    reviews: (p.reviews || []).map((r) => ({
      id: r.id,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      author: r.authorName,
      location: r.location,
      isCertifiedBuyer: r.isCertifiedBuyer,
      date: new Date(r.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    })),
  };
}

function serializeUser(u) {
  if (!u) return null;
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    role: u.role,
    addresses: safeJsonParse(u.addresses, []),
  };
}

function serializeOrder(o) {
  return {
    id: o.id,
    orderNumber: o.orderNumber,
    totalAmount: o.totalAmount,
    totalDiscount: o.totalDiscount,
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    paymentId: o.paymentId || null,
    orderStatus: o.orderStatus,
    trackingId: o.trackingId || null,
    courierName: o.courierName || null,
    shippingAddress: safeJsonParse(o.shippingAddress, {}),
    createdAt: o.createdAt,
    date: new Date(o.createdAt).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
    items: (o.items || []).map((item) => ({
      id: item.productId,
      orderItemId: item.id,
      title: item.title,
      image: item.thumbnail,
      price: item.price,
      mrp: item.mrp,
      qty: item.quantity,
    })),
  };
}

module.exports = {
  safeJsonParse,
  serializeProduct,
  serializeUser,
  serializeOrder,
};
