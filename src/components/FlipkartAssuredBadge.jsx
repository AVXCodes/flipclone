import React from 'react';
import { ShieldCheck } from 'lucide-react';

export default function FlipkartAssuredBadge({ compact = false }) {
  return (
    <span
      className={`inline-flex items-center gap-0.5 font-semibold tracking-tight select-none ${
        compact ? 'text-[10px]' : 'text-[11px]'
      }`}
      title="Flipkart Assured: Quality Checked & Fast Delivery"
    >
      <span className="inline-flex items-center justify-center bg-[#2874F0] text-white rounded-[2px] px-1 py-[1px] leading-none">
        <ShieldCheck className="w-3 h-3 mr-0.5 text-[#FFE500]" />
        <span className="italic font-bold">f</span>
      </span>
      <span className="text-[#2874F0] italic font-bold">Assured</span>
    </span>
  );
}
