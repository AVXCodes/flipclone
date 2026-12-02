import React, { useState } from 'react';
import { X, ShieldCheck, Smartphone, CreditCard, Landmark, AlertTriangle } from 'lucide-react';
import { formatINR } from '../utils/formatters';

export default function RazorpayTestModal({
  amountINR,
  razorpayOrderId,
  user,
  address,
  onSuccess,
  onFailure,
  onDismiss,
}) {
  const [method, setMethod] = useState('upi'); // 'upi' | 'card' | 'netbanking'
  const [upiId, setUpiId] = useState('abhinav@okaxis');
  const [bank, setBank] = useState('HDFC Bank');
  const [processing, setProcessing] = useState(false);

  const handlePaySuccess = () => {
    setProcessing(true);
    setTimeout(() => {
      const paymentId = `pay_sim_${Date.now()}`;
      onSuccess({
        razorpay_order_id: razorpayOrderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: 'simulated_hmac_sha256',
        simulated: true,
        methodLabel: method.toUpperCase(),
      });
    }, 650);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-[400px] rounded-[4px] overflow-hidden shadow-2xl border border-[#E0E0E0]">
        {/* Razorpay Header with Flipkart Theme #2874F0 */}
        <div className="bg-[#2874F0] text-white px-5 py-4 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold italic text-[17px]">Flipkart</span>
              <span className="text-[10px] bg-[#FFE500] text-[#212121] font-bold px-1.5 py-0.5 rounded-[2px]">
                TEST MODE
              </span>
            </div>
            <p className="text-[12px] text-white/85 mt-0.5">
              Order: {razorpayOrderId}
            </p>
          </div>
          <div className="text-right flex items-center gap-3">
            <span className="text-[18px] font-bold">{formatINR(amountINR)}</span>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Close payment modal"
              className="text-white/80 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Prefilled Customer Bar */}
        <div className="px-5 py-2 bg-[#F5FAFF] border-b border-[#E0E0E0] text-[12px] text-[#555] flex items-center justify-between">
          <span className="truncate">
            {user?.name || address?.name} · {user?.email}
          </span>
          <span className="shrink-0 ml-2">{address?.mobile || user?.phone}</span>
        </div>

        {/* Payment Methods */}
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-3 gap-2 text-[12px] font-semibold">
            <button
              type="button"
              onClick={() => setMethod('upi')}
              className={`py-2 px-2 border rounded-[2px] flex flex-col items-center gap-1 cursor-pointer ${
                method === 'upi'
                  ? 'border-[#2874F0] bg-[#F0F5FF] text-[#2874F0]'
                  : 'border-[#E0E0E0] text-[#555]'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              UPI / QR
            </button>
            <button
              type="button"
              onClick={() => setMethod('card')}
              className={`py-2 px-2 border rounded-[2px] flex flex-col items-center gap-1 cursor-pointer ${
                method === 'card'
                  ? 'border-[#2874F0] bg-[#F0F5FF] text-[#2874F0]'
                  : 'border-[#E0E0E0] text-[#555]'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              Card
            </button>
            <button
              type="button"
              onClick={() => setMethod('netbanking')}
              className={`py-2 px-2 border rounded-[2px] flex flex-col items-center gap-1 cursor-pointer ${
                method === 'netbanking'
                  ? 'border-[#2874F0] bg-[#F0F5FF] text-[#2874F0]'
                  : 'border-[#E0E0E0] text-[#555]'
              }`}
            >
              <Landmark className="w-4 h-4" />
              NetBanking
            </button>
          </div>

          {method === 'upi' && (
            <div>
              <label className="block text-[12px] text-[#878787] mb-1">
                UPI ID / VPA (Google Pay, PhonePe, Paytm)
              </label>
              <input
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="w-full border border-[#E0E0E0] focus:border-[#2874F0] px-3 py-2 text-[13px] rounded-[2px] focus:outline-none"
              />
            </div>
          )}

          {method === 'card' && (
            <div className="space-y-2.5">
              <input
                defaultValue="4111 1111 1111 1111"
                className="w-full border border-[#E0E0E0] px-3 py-2 text-[13px] rounded-[2px]"
                placeholder="Card Number"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  defaultValue="12/28"
                  className="border border-[#E0E0E0] px-3 py-2 text-[13px] rounded-[2px]"
                  placeholder="MM/YY"
                />
                <input
                  defaultValue="123"
                  className="border border-[#E0E0E0] px-3 py-2 text-[13px] rounded-[2px]"
                  placeholder="CVV"
                />
              </div>
            </div>
          )}

          {method === 'netbanking' && (
            <div>
              <label className="block text-[12px] text-[#878787] mb-1">
                Select Indian Bank
              </label>
              <select
                value={bank}
                onChange={(e) => setBank(e.target.value)}
                className="w-full border border-[#E0E0E0] px-3 py-2 text-[13px] rounded-[2px] bg-white"
              >
                <option>HDFC Bank</option>
                <option>State Bank of India (SBI)</option>
                <option>ICICI Bank</option>
                <option>Axis Bank</option>
                <option>Kotak Mahindra Bank</option>
              </select>
            </div>
          )}

          <button
            type="button"
            disabled={processing}
            onClick={handlePaySuccess}
            className="w-full bg-[#2874F0] hover:bg-[#1a5dc9] disabled:opacity-60 text-white font-bold text-[14px] py-3 rounded-[2px] cursor-pointer"
          >
            {processing ? 'Verifying Payment...' : `Pay ${formatINR(amountINR)}`}
          </button>

          <button
            type="button"
            disabled={processing}
            onClick={() => onFailure('Simulated bank decline: Insufficient funds or OTP timeout.')}
            className="w-full text-[12px] text-[#D32F2F] hover:underline flex items-center justify-center gap-1 cursor-pointer"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Simulate Payment Failure
          </button>

          <div className="pt-2 border-t border-[#F0F0F0] flex items-center justify-center gap-1.5 text-[11px] text-[#878787]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#388E3C]" />
            <span>Secured by Razorpay · 256-bit Encryption</span>
          </div>
        </div>
      </div>
    </div>
  );
}
