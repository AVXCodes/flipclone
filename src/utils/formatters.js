export function formatINR(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return '₹0';
  return '₹' + Math.round(amount).toLocaleString('en-IN');
}

export function calcDiscount(mrp, price) {
  if (!mrp || mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

// Clean inline SVG fallback so no broken image icon ever appears
export const FALLBACK_PRODUCT_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
      <rect width="300" height="300" fill="#ffffff"/>
      <rect x="60" y="60" width="180" height="180" rx="4" fill="#F1F3F6" stroke="#E0E0E0" stroke-width="2"/>
      <text x="150" y="145" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#2874F0">Flipkart</text>
      <text x="150" y="168" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" fill="#878787">Product Preview</text>
    </svg>`
  );

export function handleImgError(e) {
  if (e.currentTarget.dataset.fallbackApplied) return;
  e.currentTarget.dataset.fallbackApplied = 'true';
  e.currentTarget.src = FALLBACK_PRODUCT_IMG;
}
