import React from 'react';

export function ProductCardSkeleton() {
  return (
    <div className="bg-white border border-[#E0E0E0] rounded-[2px] p-3.5 animate-pulse">
      <div className="w-full h-[170px] bg-[#F1F3F6] rounded-[2px] mb-3" />
      <div className="h-3.5 bg-[#E8EAED] rounded-[2px] w-4/5 mb-2" />
      <div className="h-3.5 bg-[#E8EAED] rounded-[2px] w-3/5 mb-3" />
      <div className="flex items-center gap-2 mb-2.5">
        <div className="h-4 w-10 bg-[#E8EAED] rounded-[2px]" />
        <div className="h-3.5 w-16 bg-[#F1F3F6] rounded-[2px]" />
      </div>
      <div className="h-4 w-24 bg-[#E8EAED] rounded-[2px]" />
    </div>
  );
}

export function DealStripSkeleton() {
  return (
    <div className="bg-white border border-[#E0E0E0] rounded-[2px] overflow-hidden">
      <div className="px-4 py-3 border-b border-[#E0E0E0] flex items-center justify-between">
        <div className="h-5 w-48 bg-[#E8EAED] rounded-[2px] animate-pulse" />
        <div className="h-8 w-24 bg-[#E8EAED] rounded-[2px] animate-pulse" />
      </div>
      <div className="p-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function ProductGridSkeleton() {
  return (
    <div className="p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
      {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
