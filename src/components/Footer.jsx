import React from 'react';
import { Briefcase, Star, Gift, HelpCircle } from 'lucide-react';

export default function Footer({ onNavigateLegal, onOpenSeller }) {
  return (
    <footer className="bg-[#172337] text-white mt-8 border-t border-[#2d3b52]">
      <div className="max-w-[1280px] mx-auto px-4 py-10 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-6 text-[12px]">
        <div>
          <p className="text-[#878787] uppercase font-semibold mb-3">About</p>
          <ul className="space-y-1.5 font-medium">
            <li>
              <button
                type="button"
                onClick={() => onNavigateLegal?.('/contact')}
                className="hover:underline cursor-pointer"
              >
                Contact Us
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigateLegal?.('/about')}
                className="hover:underline cursor-pointer"
              >
                About Us
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigateLegal?.('/about')}
                className="hover:underline cursor-pointer"
              >
                Corporate Information
              </button>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-[#878787] uppercase font-semibold mb-3">Group Companies</p>
          <ul className="space-y-1.5 font-medium">
            <li className="text-[#E0E0E0]">Myntra</li>
            <li className="text-[#E0E0E0]">Cleartrip</li>
            <li className="text-[#E0E0E0]">Shopsy</li>
          </ul>
        </div>

        <div>
          <p className="text-[#878787] uppercase font-semibold mb-3">Help</p>
          <ul className="space-y-1.5 font-medium">
            <li>
              <button
                type="button"
                onClick={() => onNavigateLegal?.('/policies/shipping')}
                className="hover:underline cursor-pointer"
              >
                Shipping &amp; Delivery
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigateLegal?.('/policies/returns')}
                className="hover:underline cursor-pointer"
              >
                Cancellation &amp; Returns
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigateLegal?.('/contact')}
                className="hover:underline cursor-pointer"
              >
                24x7 Customer Care
              </button>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-[#878787] uppercase font-semibold mb-3">Consumer Policy</p>
          <ul className="space-y-1.5 font-medium">
            <li>
              <button
                type="button"
                onClick={() => onNavigateLegal?.('/policies/returns')}
                className="hover:underline cursor-pointer"
              >
                7-Day Replacement
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigateLegal?.('/policies/terms')}
                className="hover:underline cursor-pointer"
              >
                Terms Of Use
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigateLegal?.('/policies/privacy')}
                className="hover:underline cursor-pointer"
              >
                Privacy Policy
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigateLegal?.('/contact')}
                className="hover:underline cursor-pointer"
              >
                Grievance Officer
              </button>
            </li>
          </ul>
        </div>

        <div className="col-span-2 lg:border-l lg:border-[#454D5E] lg:pl-6 text-[12px]">
          <p className="text-[#878787] uppercase font-semibold mb-2">Mail Us:</p>
          <p className="text-[#E0E0E0] leading-relaxed">
            Flipkart Internet Private Limited, Buildings Alyssa, Begonia &amp; Clove Embassy Tech Village, Outer Ring Road, Devarabeesanahalli Village, Bengaluru, 560103, Karnataka, India
          </p>
        </div>
      </div>

      <div className="border-t border-[#454D5E]">
        <div className="max-w-[1280px] mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4 text-[12px]">
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={onOpenSeller}
              className="flex items-center gap-1.5 hover:text-[#FFE500] cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5 text-[#FFE500]" /> Become a Seller
            </button>
            <span className="flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-[#FFE500]" /> Advertise
            </span>
            <span className="flex items-center gap-1.5">
              <Gift className="w-3.5 h-3.5 text-[#FFE500]" /> Gift Cards
            </span>
            <button
              type="button"
              onClick={() => onNavigateLegal?.('/contact')}
              className="flex items-center gap-1.5 hover:text-[#FFE500] cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#FFE500]" /> Help Center
            </button>
          </div>
          <span className="text-[#E0E0E0]">© 2007-2026 Flipkart.com</span>
        </div>
      </div>
    </footer>
  );
}
