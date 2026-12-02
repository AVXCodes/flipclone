import React, { useState, useEffect } from 'react';
import {
  Check,
  ShieldCheck,
  CheckCircle2,
  CreditCard,
  Banknote,
  Zap,
  AlertCircle,
} from 'lucide-react';
import { formatINR, handleImgError } from '../utils/formatters';
import { api, setAuthToken } from '../services/api';
import RazorpayTestModal from './RazorpayTestModal';

export default function CheckoutPage({
  cartItems,
  user,
  onLoginSuccess,
  onOpenLoginModal,
  onOrderConfirmed,
  onViewOrders,
  onContinueShopping,
}) {
  const [step, setStep] = useState(user ? 2 : 1);
  const [authLoading, setAuthLoading] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  const defaultAddr = user?.addresses?.[0] || {
    name: user?.name || 'Abhinav Verma',
    mobile: '9876543210',
    pincode: '226010',
    locality: 'Gomti Nagar',
    street: '4/128, Vibhuti Khand, Near Indira Gandhi Pratishthan',
    city: 'Lucknow',
    state: 'Uttar Pradesh',
    type: 'Home',
  };

  const [address, setAddress] = useState(defaultAddr);

  useEffect(() => {
    if (user) {
      setStep((s) => (s === 1 ? 2 : s));
      if (user.addresses && user.addresses.length > 0) {
        setAddress(user.addresses[0]);
      } else {
        setAddress((prev) => ({ ...prev, name: user.name }));
      }
    }
  }, [user]);

  const [paymentMethod, setPaymentMethod] = useState('razorpay'); // 'razorpay' | 'cod'
  const [simModalData, setSimModalData] = useState(null);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const totalItems = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const totalMrp = cartItems.reduce((sum, item) => sum + item.mrp * item.qty, 0);
  const totalPrice = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const packagingFee = cartItems.length > 0 ? 59 : 0;
  const finalTotal = totalPrice + packagingFee;
  const totalDiscount = Math.max(0, totalMrp - totalPrice);

  const handleDemoLoginStep = async () => {
    setAuthLoading(true);
    setPaymentError('');
    try {
      const res = await api.login('demo@flipkart.com', 'Demo@1234');
      setAuthToken(res.token);
      await onLoginSuccess(res.user);
      setStep(2);
    } catch (err) {
      setPaymentError(err.message || 'Demo login failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const verifyAndFinalizePayment = async (paymentResponse) => {
    setPlacingOrder(true);
    setPaymentError('');
    try {
      const res = await api.verifyPayment({
        ...paymentResponse,
        items: cartItems.map((i) => ({ id: i.id, qty: i.qty })),
        shippingAddress: address,
        paymentMethod: paymentResponse.methodLabel || 'RAZORPAY',
      });
      setSimModalData(null);
      setConfirmedOrder({
        ...res.order,
        transactionId: res.transactionId || res.order.paymentId,
      });
      onOrderConfirmed(res.order);
    } catch (err) {
      setSimModalData(null);
      setPaymentError(err.message || 'Payment signature verification failed');
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleRazorpayPayNow = async (e) => {
    e.preventDefault();
    if (!user) {
      setStep(1);
      return;
    }
    setPlacingOrder(true);
    setPaymentError('');

    try {
      const orderRes = await api.createPaymentOrder(finalTotal);

      // If .env keys are not yet configured, open simulated Razorpay Test Modal
      if (orderRes.simulated || !window.Razorpay) {
        setPlacingOrder(false);
        setSimModalData(orderRes);
        return;
      }

      // Open official Razorpay Checkout popup
      const options = {
        key: orderRes.keyId,
        amount: orderRes.amount,
        currency: orderRes.currency || 'INR',
        name: 'Flipkart India',
        description: `Order Payment (${totalItems} items)`,
        order_id: orderRes.razorpayOrderId,
        prefill: {
          name: user.name || address.name,
          email: user.email || 'customer@flipkart.com',
          contact: address.mobile || user.phone || '9876543210',
        },
        theme: {
          color: '#2874F0',
        },
        handler: async (response) => {
          await verifyAndFinalizePayment({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            simulated: false,
            methodLabel: 'RAZORPAY',
          });
        },
        modal: {
          ondismiss: () => {
            setPlacingOrder(false);
            setPaymentError('Payment window was closed before completion. Please try again.');
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        setPlacingOrder(false);
        setPaymentError(resp?.error?.description || 'Payment failed. Please try another method.');
      });
      rzp.open();
    } catch (err) {
      setPlacingOrder(false);
      setPaymentError(err.message || 'Unable to initiate Razorpay checkout');
    }
  };

  const handleCodOrder = async (e) => {
    e.preventDefault();
    if (!user) {
      setStep(1);
      return;
    }
    setPlacingOrder(true);
    setPaymentError('');
    try {
      const res = await api.createOrder({
        items: cartItems.map((i) => ({ id: i.id, qty: i.qty })),
        shippingAddress: address,
        paymentMethod: 'COD',
      });
      setConfirmedOrder(res.order);
      onOrderConfirmed(res.order);
    } catch (err) {
      setPaymentError(err.message || 'Failed to place COD order');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-[920px] mx-auto px-2 sm:px-4 py-6">
        <div className="bg-white border border-[#E0E0E0] rounded-[2px] p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E0E0E0]">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-9 h-9 text-[#388E3C] shrink-0" />
              <div>
                <h1 className="text-[20px] font-bold text-[#212121]">
                  Order placed for {formatINR(confirmedOrder.totalAmount || finalTotal)}!
                </h1>
                <p className="text-[13px] text-[#878787] mt-0.5">
                  Order ID:{' '}
                  <strong className="text-[#212121]">{confirmedOrder.orderNumber}</strong> ·
                  Delivery by Tomorrow
                </p>
                {(confirmedOrder.transactionId || confirmedOrder.paymentId) && (
                  <p className="text-[12px] text-[#388E3C] font-semibold mt-0.5">
                    Transaction ID:{' '}
                    <span className="font-mono">
                      {confirmedOrder.transactionId || confirmedOrder.paymentId}
                    </span>
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onViewOrders}
                className="border border-[#2874F0] text-[#2874F0] hover:bg-[#F0F5FF] text-[13px] font-semibold px-4 py-2.5 rounded-[2px] cursor-pointer"
              >
                View Orders
              </button>
              <button
                type="button"
                onClick={onContinueShopping}
                className="bg-[#2874F0] hover:bg-[#1a5dc9] text-white text-[13px] font-semibold px-6 py-2.5 rounded-[2px] cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>

          <div className="mt-5 grid sm:grid-cols-2 gap-6 text-[13px]">
            <div>
              <h3 className="font-bold text-[#212121] mb-1.5">Delivery Address</h3>
              <p className="font-semibold text-[#212121]">{address.name}</p>
              <p className="text-[#555] mt-0.5">
                {address.street}, {address.locality}, {address.city}, {address.state} -{' '}
                {address.pincode}
              </p>
              <p className="text-[#212121] mt-1">
                Phone number: <strong>{address.mobile}</strong>
              </p>
            </div>
            <div>
              <h3 className="font-bold text-[#212121] mb-1.5">Payment Details</h3>
              <p className="text-[#212121]">
                Method: <strong>{confirmedOrder.paymentMethod}</strong> (
                <span className="text-[#388E3C] font-semibold">
                  {confirmedOrder.paymentStatus}
                </span>
                )
              </p>
              <p className="text-[#388E3C] font-semibold mt-1">
                You saved {formatINR(totalDiscount)} on this order!
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-2 sm:px-4 py-3">
      <div className="flex flex-col lg:flex-row gap-4 items-start">
        {/* LEFT 4-STEP ACCORDION */}
        <div className="w-full lg:w-[68%] space-y-3">
          {/* STEP 1: LOGIN */}
          <div className="bg-white border border-[#E0E0E0] rounded-[2px] overflow-hidden">
            <div
              className={`px-4 py-3 flex items-center justify-between ${
                step === 1 ? 'bg-[#2874F0] text-white' : 'bg-white text-[#878787]'
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-5 h-5 text-[12px] font-bold flex items-center justify-center rounded-[2px] ${
                    step === 1 ? 'bg-white text-[#2874F0]' : 'bg-[#F0F0F0] text-[#2874F0]'
                  }`}
                >
                  1
                </span>
                <span className="text-[14px] font-bold uppercase tracking-wide flex items-center gap-1.5">
                  Login
                  {step > 1 && <Check className="w-4 h-4 text-[#2874F0]" />}
                </span>
              </div>
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-[12px] font-semibold text-[#2874F0] border border-[#E0E0E0] px-4 py-1 rounded-[2px] cursor-pointer"
                >
                  Change
                </button>
              )}
            </div>

            {step === 1 ? (
              <div className="p-4 sm:p-5">
                <div className="max-w-md space-y-3">
                  <p className="text-[13px] text-[#212121]">
                    Sign in to place your order and track it in <strong>My Orders</strong>.
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={handleDemoLoginStep}
                      disabled={authLoading}
                      className="bg-[#FB641B] hover:bg-[#ea5810] text-white text-[13px] font-bold uppercase px-6 py-2.5 rounded-[2px] flex items-center gap-1.5 cursor-pointer"
                    >
                      <Zap className="w-4 h-4 fill-white" />
                      {authLoading ? 'Signing in...' : '1-Click Demo Login'}
                    </button>
                    <button
                      type="button"
                      onClick={onOpenLoginModal}
                      className="border border-[#2874F0] text-[#2874F0] hover:bg-[#F0F5FF] text-[13px] font-semibold px-5 py-2.5 rounded-[2px] cursor-pointer"
                    >
                      Login / Register
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="px-12 pb-3 text-[13px] text-[#212121]">
                <strong>{user?.name || address.name}</strong>{' '}
                <span className="text-[#878787] ml-2">{user?.email || user?.phone}</span>
              </div>
            )}
          </div>

          {/* STEP 2: DELIVERY ADDRESS */}
          <div className="bg-white border border-[#E0E0E0] rounded-[2px] overflow-hidden">
            <div
              className={`px-4 py-3 flex items-center justify-between ${
                step === 2 ? 'bg-[#2874F0] text-white' : 'bg-white text-[#878787]'
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-5 h-5 text-[12px] font-bold flex items-center justify-center rounded-[2px] ${
                    step === 2 ? 'bg-white text-[#2874F0]' : 'bg-[#F0F0F0] text-[#2874F0]'
                  }`}
                >
                  2
                </span>
                <span className="text-[14px] font-bold uppercase tracking-wide flex items-center gap-1.5">
                  Delivery Address
                  {step > 2 && <Check className="w-4 h-4 text-[#2874F0]" />}
                </span>
              </div>
              {step > 2 && (
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-[12px] font-semibold text-[#2874F0] border border-[#E0E0E0] px-4 py-1 rounded-[2px] cursor-pointer"
                >
                  Change
                </button>
              )}
            </div>

            {step === 2 && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setStep(3);
                }}
                className="p-4 sm:p-5 bg-[#F5FAFF]"
              >
                <div className="grid sm:grid-cols-2 gap-3 max-w-2xl">
                  <input
                    required
                    value={address.name}
                    onChange={(e) => setAddress({ ...address, name: e.target.value })}
                    placeholder="Full Name"
                    className="bg-white border border-[#E0E0E0] focus:border-[#2874F0] px-3 py-2 text-[13px] rounded-[2px] focus:outline-none"
                  />
                  <input
                    required
                    value={address.mobile}
                    onChange={(e) => setAddress({ ...address, mobile: e.target.value })}
                    placeholder="10-digit mobile number"
                    className="bg-white border border-[#E0E0E0] focus:border-[#2874F0] px-3 py-2 text-[13px] rounded-[2px] focus:outline-none"
                  />
                  <input
                    required
                    value={address.pincode}
                    onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                    placeholder="Pincode"
                    className="bg-white border border-[#E0E0E0] focus:border-[#2874F0] px-3 py-2 text-[13px] rounded-[2px] focus:outline-none"
                  />
                  <input
                    required
                    value={address.locality}
                    onChange={(e) => setAddress({ ...address, locality: e.target.value })}
                    placeholder="Locality"
                    className="bg-white border border-[#E0E0E0] focus:border-[#2874F0] px-3 py-2 text-[13px] rounded-[2px] focus:outline-none"
                  />
                  <textarea
                    required
                    rows={2}
                    value={address.street}
                    onChange={(e) => setAddress({ ...address, street: e.target.value })}
                    placeholder="Address (Area and Street)"
                    className="sm:col-span-2 bg-white border border-[#E0E0E0] focus:border-[#2874F0] px-3 py-2 text-[13px] rounded-[2px] focus:outline-none"
                  />
                  <input
                    required
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    placeholder="City/District/Town"
                    className="bg-white border border-[#E0E0E0] focus:border-[#2874F0] px-3 py-2 text-[13px] rounded-[2px] focus:outline-none"
                  />
                  <input
                    required
                    value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                    placeholder="State"
                    className="bg-white border border-[#E0E0E0] focus:border-[#2874F0] px-3 py-2 text-[13px] rounded-[2px] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="mt-4 bg-[#FB641B] hover:bg-[#ea5810] text-white text-[14px] font-bold uppercase px-8 py-3 rounded-[2px] cursor-pointer"
                >
                  Save and Deliver Here
                </button>
              </form>
            )}

            {step > 2 && (
              <div className="px-12 pb-3 text-[13px] text-[#212121]">
                <strong>{address.name}</strong> — {address.street}, {address.locality},{' '}
                {address.city}, {address.state} - <strong>{address.pincode}</strong>
              </div>
            )}
          </div>

          {/* STEP 3: ORDER SUMMARY */}
          <div className="bg-white border border-[#E0E0E0] rounded-[2px] overflow-hidden">
            <div
              className={`px-4 py-3 flex items-center justify-between ${
                step === 3 ? 'bg-[#2874F0] text-white' : 'bg-white text-[#878787]'
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-5 h-5 text-[12px] font-bold flex items-center justify-center rounded-[2px] ${
                    step === 3 ? 'bg-white text-[#2874F0]' : 'bg-[#F0F0F0] text-[#2874F0]'
                  }`}
                >
                  3
                </span>
                <span className="text-[14px] font-bold uppercase tracking-wide flex items-center gap-1.5">
                  Order Summary
                  {step > 3 && <Check className="w-4 h-4 text-[#2874F0]" />}
                </span>
              </div>
              {step > 3 && (
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="text-[12px] font-semibold text-[#2874F0] border border-[#E0E0E0] px-4 py-1 rounded-[2px] cursor-pointer"
                >
                  Change
                </button>
              )}
            </div>

            {step === 3 && (
              <div>
                <div className="divide-y divide-[#F0F0F0]">
                  {cartItems.map((item) => (
                    <div key={item.id} className="p-4 flex items-center gap-4">
                      <img
                        src={item.image}
                        alt={item.title}
                        onError={handleImgError}
                        className="w-16 h-16 object-contain shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-medium text-[#212121] line-clamp-1">
                          {item.title}
                        </p>
                        <p className="text-[12px] text-[#878787]">Qty: {item.qty}</p>
                        <p className="text-[15px] font-bold text-[#212121] mt-1">
                          {formatINR(item.price * item.qty)}
                        </p>
                      </div>
                      <span className="text-[12px] text-[#388E3C] font-semibold shrink-0">
                        Delivery by Tomorrow
                      </span>
                    </div>
                  ))}
                </div>
                <div className="px-4 py-3 border-t border-[#F0F0F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-[13px] text-[#212121]">
                    Order confirmation email will be sent to{' '}
                    <strong>{user?.email || 'customer@flipkart.com'}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="bg-[#FB641B] hover:bg-[#ea5810] text-white text-[14px] font-bold uppercase px-10 py-3 rounded-[2px] cursor-pointer shrink-0"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}

            {step > 3 && (
              <div className="px-12 pb-3 text-[13px] text-[#212121]">
                {totalItems} {totalItems === 1 ? 'Item' : 'Items'} — Total{' '}
                <strong>{formatINR(finalTotal)}</strong>
              </div>
            )}
          </div>

          {/* STEP 4: PAYMENT OPTIONS */}
          <div className="bg-white border border-[#E0E0E0] rounded-[2px] overflow-hidden">
            <div
              className={`px-4 py-3 flex items-center gap-3 ${
                step === 4 ? 'bg-[#2874F0] text-white' : 'bg-white text-[#878787]'
              }`}
            >
              <span
                className={`w-5 h-5 text-[12px] font-bold flex items-center justify-center rounded-[2px] ${
                  step === 4 ? 'bg-white text-[#2874F0]' : 'bg-[#F0F0F0] text-[#2874F0]'
                }`}
              >
                4
              </span>
              <span className="text-[14px] font-bold uppercase tracking-wide">
                Payment Options
              </span>
            </div>

            {step === 4 && (
              <div className="divide-y divide-[#F0F0F0]">
                {paymentError && (
                  <div className="m-4 bg-[#FFF5F5] border border-[#FFCDD2] text-[#C62828] px-3.5 py-2.5 rounded-[2px] text-[13px] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{paymentError}</span>
                  </div>
                )}

                {/* Razorpay: UPI / Card / NetBanking */}
                <form
                  onSubmit={handleRazorpayPayNow}
                  className={`p-4 ${paymentMethod === 'razorpay' ? 'bg-[#F5FAFF]' : ''}`}
                >
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'razorpay'}
                      onChange={() => setPaymentMethod('razorpay')}
                      className="accent-[#2874F0]"
                    />
                    <CreditCard className="w-4 h-4 text-[#2874F0]" />
                    <span className="text-[14px] font-semibold text-[#212121]">
                      UPI / Card / NetBanking (Powered by Razorpay)
                    </span>
                  </label>
                  {paymentMethod === 'razorpay' && (
                    <div className="mt-3 pl-7 space-y-2.5">
                      <p className="text-[12px] text-[#555]">
                        Pay securely using Google Pay, PhonePe, Paytm UPI, Credit/Debit Cards, or Net Banking.
                      </p>
                      <button
                        type="submit"
                        disabled={placingOrder}
                        className="bg-[#FB641B] hover:bg-[#ea5810] disabled:opacity-60 text-white text-[14px] font-bold uppercase px-8 py-2.5 rounded-[2px] cursor-pointer"
                      >
                        {placingOrder ? 'Opening Razorpay...' : `PAY NOW (${formatINR(finalTotal)})`}
                      </button>
                    </div>
                  )}
                </form>

                {/* Cash on Delivery */}
                <form
                  onSubmit={handleCodOrder}
                  className={`p-4 ${paymentMethod === 'cod' ? 'bg-[#F5FAFF]' : ''}`}
                >
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="accent-[#2874F0]"
                    />
                    <Banknote className="w-4 h-4 text-[#388E3C]" />
                    <span className="text-[14px] font-semibold text-[#212121]">
                      Cash on Delivery
                    </span>
                  </label>
                  {paymentMethod === 'cod' && (
                    <div className="mt-3 pl-7">
                      <button
                        type="submit"
                        disabled={placingOrder}
                        className="bg-[#FB641B] hover:bg-[#ea5810] disabled:opacity-60 text-white text-[14px] font-bold uppercase px-8 py-2.5 rounded-[2px] cursor-pointer"
                      >
                        {placingOrder ? 'Confirming...' : 'Confirm Order'}
                      </button>
                    </div>
                  )}
                </form>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT STICKY PRICE DETAILS */}
        <aside className="w-full lg:w-[32%] lg:sticky lg:top-[72px] space-y-3">
          <div className="bg-white border border-[#E0E0E0] rounded-[2px]">
            <div className="px-4 py-3 border-b border-[#F0F0F0]">
              <h2 className="text-[14px] font-bold uppercase tracking-wide text-[#878787]">
                Price Details
              </h2>
            </div>
            <div className="p-4 space-y-3.5 text-[14px] text-[#212121]">
              <div className="flex justify-between">
                <span>
                  Price ({totalItems} {totalItems === 1 ? 'item' : 'items'})
                </span>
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
                <span className="text-[#388E3C] font-medium">FREE</span>
              </div>
              <div className="flex justify-between">
                <span>Secured Packaging Fee</span>
                <span>{formatINR(packagingFee)}</span>
              </div>
              <div className="pt-3 border-t border-dashed border-[#E0E0E0] flex justify-between text-[17px] font-bold">
                <span>Total Payable</span>
                <span>{formatINR(finalTotal)}</span>
              </div>
              <p className="pt-2 border-t border-[#F0F0F0] text-[13px] font-semibold text-[#388E3C]">
                Your Total Savings on this order {formatINR(totalDiscount)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-2 text-[12px] text-[#878787]">
            <ShieldCheck className="w-6 h-6 shrink-0" />
            <span>
              Safe and Secure Payments. Easy returns. 100% Authentic products.
            </span>
          </div>
        </aside>
      </div>

      {simModalData && (
        <RazorpayTestModal
          amountINR={finalTotal}
          razorpayOrderId={simModalData.razorpayOrderId}
          user={user}
          address={address}
          onSuccess={verifyAndFinalizePayment}
          onFailure={(msg) => {
            setSimModalData(null);
            setPaymentError(msg);
          }}
          onDismiss={() => {
            setSimModalData(null);
            setPaymentError('Payment was cancelled before completion.');
          }}
        />
      )}
    </div>
  );
}
