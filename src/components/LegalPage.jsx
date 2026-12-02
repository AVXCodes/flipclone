import React from 'react';
import { ChevronRight, ShieldCheck, PhoneCall, Mail, MapPin } from 'lucide-react';

const LEGAL_CONTENT = {
  '/about': {
    title: 'About Flipkart India',
    updated: 'Effective Date: January 2026',
    sections: [
      {
        heading: 'Our Mission',
        body: 'Flipkart Internet Private Limited is India’s leading digital commerce marketplace, empowering 50 Crore+ registered shoppers and over 14 Lakh sellers across 19,000+ Indian pincodes with transparent pricing, Flipkart Assured quality checks, and fast doorstep delivery.',
      },
      {
        heading: 'Registered Office',
        body: 'Buildings Alyssa, Begonia & Clove Embassy Tech Village, Outer Ring Road, Devarabeesanahalli Village, Bengaluru, 560103, Karnataka, India. CIN: U51109KA2012PTC066107.',
      },
    ],
  },
  '/policies/privacy': {
    title: 'Privacy Policy',
    updated: 'Last Updated: December 2026',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'We collect personal details you provide during account registration, checkout, and order tracking—including your name, email address, mobile number, delivery pincode, and shipping address. Payment card/UPI details are processed securely via PCI-DSS compliant Razorpay gateways and are never stored in plain text.',
      },
      {
        heading: 'How We Use Your Data',
        body: 'Your information is used strictly to fulfill orders, assign courier shipments (Delhivery, BlueDart, Ekart), prevent fraud, and comply with applicable Indian laws including the Digital Personal Data Protection (DPDP) Act.',
      },
    ],
  },
  '/policies/terms': {
    title: 'Terms of Use',
    updated: 'Last Updated: December 2026',
    sections: [
      {
        heading: 'Platform Marketplace Terms',
        body: 'By accessing or purchasing on Flipkart, you agree to be bound by these Terms of Use. All prices are listed in Indian Rupees (INR) inclusive of applicable GST unless stated otherwise.',
      },
      {
        heading: 'Pricing & Order Acceptance',
        body: 'Sellers on Flipkart Hub maintain live inventory and pricing. An order is confirmed upon successful payment verification (Prepaid via Razorpay) or Cash on Delivery confirmation.',
      },
    ],
  },
  '/policies/returns': {
    title: 'Cancellation & Return Policy (7-Day Replacement)',
    updated: 'Consumer Protection E-Commerce Rules Compliant',
    sections: [
      {
        heading: '7-Day Service Center / Seller Replacement',
        body: 'Eligible Electronics, Mobiles, Fashion, and Home products carry a 7-Day Replacement Guarantee from the date of delivery for damaged, defective, or wrong items received. Products must be returned in original packaging with all accessories and tags intact.',
      },
      {
        heading: 'Order Cancellation & Refunds',
        body: 'Orders can be cancelled anytime before they are marked as SHIPPED. Prepaid refunds are initiated back to the original UPI, Card, or Bank source within 3–5 business days.',
      },
    ],
  },
  '/policies/shipping': {
    title: 'Shipping & Delivery Policy',
    updated: 'Pan-India Logistics Coverage',
    sections: [
      {
        heading: 'Delivery Timelines & Charges',
        body: 'Orders placed with Flipkart Assured sellers are dispatched within 24 hours via partner couriers (Delhivery, BlueDart, Xpressbees, Ekart). Standard delivery across metro cities takes 1–3 business days. Orders above ₹499 qualify for FREE delivery; a ₹59 Secured Packaging Fee applies to high-value electronics.',
      },
      {
        heading: 'Live AWB Tracking',
        body: 'Once your order is packed and shipped, a live Air Waybill (AWB) Tracking Number and Courier Partner name appear automatically in your "My Orders" section.',
      },
    ],
  },
  '/contact': {
    title: '24x7 Customer Care & Grievance Officer',
    updated: 'Consumer Protection (E-Commerce) Rules, 2020',
    sections: [
      {
        heading: '24x7 Customer Support',
        body: 'For order tracking, returns, or payment assistance, reach our 24x7 Help Center at 1800-202-9898 (Toll-Free) or email support@flipkart-clone.in.',
      },
      {
        heading: 'Statutory Grievance Officer',
        body: 'In accordance with Information Technology Act, 2000 and Consumer Protection (E-Commerce) Rules, 2020: Mr. Shantanu Deshmukh, Grievance Officer, Flipkart Internet Private Limited, Embassy Tech Village, Bengaluru - 560103. Email: grievance.officer@flipkart-clone.in | Working Hours: Mon–Sat (9:00 AM – 6:00 PM IST).',
      },
    ],
  },
};

export default function LegalPage({ path, onNavigateHome, onNavigateLegal }) {
  const doc = LEGAL_CONTENT[path] || LEGAL_CONTENT['/about'];
  const links = [
    { path: '/about', label: 'About Us' },
    { path: '/policies/privacy', label: 'Privacy Policy' },
    { path: '/policies/terms', label: 'Terms of Use' },
    { path: '/policies/returns', label: 'Cancellation & Returns' },
    { path: '/policies/shipping', label: 'Shipping & Delivery' },
    { path: '/contact', label: 'Customer Care & Grievance' },
  ];

  return (
    <div className="max-w-[1100px] mx-auto px-3 sm:px-4 py-4">
      <div className="flex flex-col md:flex-row gap-4 items-start">
        {/* Left Navigation */}
        <aside className="w-full md:w-[250px] bg-white border border-[#E0E0E0] rounded-[2px] shrink-0">
          <div className="px-4 py-3 border-b border-[#F0F0F0] text-[12px] font-bold uppercase text-[#878787]">
            Legal &amp; Help
          </div>
          <nav className="divide-y divide-[#F5F5F5]">
            {links.map((l) => (
              <button
                key={l.path}
                type="button"
                onClick={() => onNavigateLegal(l.path)}
                className={`w-full text-left px-4 py-2.5 text-[13px] font-medium cursor-pointer ${
                  path === l.path
                    ? 'bg-[#F0F5FF] text-[#2874F0] font-semibold border-l-[3px] border-[#2874F0]'
                    : 'text-[#212121] hover:bg-[#FAFAFA]'
                }`}
              >
                {l.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Legal Document */}
        <div className="flex-1 bg-white border border-[#E0E0E0] rounded-[2px] p-5 sm:p-7">
          <div className="flex items-center gap-1 text-[12px] text-[#878787] mb-3">
            <button
              type="button"
              onClick={onNavigateHome}
              className="hover:text-[#2874F0] cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3 h-3" />
            <span className="text-[#212121] font-medium">{doc.title}</span>
          </div>

          <h1 className="text-[22px] font-bold text-[#212121]">{doc.title}</h1>
          <p className="text-[12px] text-[#878787] mt-1 pb-4 border-b border-[#E0E0E0]">
            {doc.updated}
          </p>

          <div className="mt-5 space-y-5">
            {doc.sections.map((sec) => (
              <section key={sec.heading}>
                <h2 className="text-[15px] font-bold text-[#212121] mb-1.5">{sec.heading}</h2>
                <p className="text-[13.5px] text-[#444] leading-relaxed">{sec.body}</p>
              </section>
            ))}
          </div>

          {path === '/contact' && (
            <div className="mt-6 grid sm:grid-cols-3 gap-3 pt-5 border-t border-[#F0F0F0] text-[12px]">
              <div className="border border-[#E0E0E0] p-3 rounded-[2px] flex items-start gap-2.5">
                <PhoneCall className="w-4 h-4 text-[#2874F0] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#212121]">24x7 Helpline</p>
                  <p className="text-[#555]">1800-202-9898</p>
                </div>
              </div>
              <div className="border border-[#E0E0E0] p-3 rounded-[2px] flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#2874F0] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#212121]">Grievance Desk</p>
                  <p className="text-[#555]">grievance.officer@flipkart-clone.in</p>
                </div>
              </div>
              <div className="border border-[#E0E0E0] p-3 rounded-[2px] flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#2874F0] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#212121]">Headquarters</p>
                  <p className="text-[#555]">Bengaluru, Karnataka 560103</p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-[#F0F0F0] flex items-center gap-2 text-[12px] text-[#388E3C] font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>Compliant with Indian Consumer Protection (E-Commerce) Rules, 2020</span>
          </div>
        </div>
      </div>
    </div>
  );
}
