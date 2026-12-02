import React from 'react';
import { CreditCard, ShieldCheck, Percent } from 'lucide-react';

export default function BankOfferStrip() {
  return (
    <div className="bg-white border border-[#E0E0E0] rounded-[2px] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-[12px] sm:text-[13px]">
      <div className="flex items-center gap-2.5">
        <span className="bg-[#2874F0] text-white p-1.5 rounded-[2px]">
          <CreditCard className="w-4 h-4" />
        </span>
        <div>
          <span className="font-bold text-[#212121]">
            10% Instant Discount* on HDFC &amp; SBI Credit Cards
          </span>
          <span className="text-[#878787] ml-2 hidden sm:inline">
            Min. Txn ₹5,000 | Max Discount ₹1,750
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4 text-[12px] font-semibold text-[#388E3C]">
        <span className="flex items-center gap-1">
          <Percent className="w-3.5 h-3.5" /> No Cost EMI Available
        </span>
        <span className="hidden md:flex items-center gap-1 text-[#2874F0]">
          <ShieldCheck className="w-3.5 h-3.5" /> 100% Genuine Products
        </span>
      </div>
    </div>
  );
}
