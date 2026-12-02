import React, { useState } from 'react';
import { Store, Zap, ShieldCheck, TrendingUp, Truck, AlertCircle, ArrowLeft } from 'lucide-react';
import { api, setAuthToken } from '../../services/api';

export default function SellerPortal({ user, onSellerLoginSuccess, onGoToDashboard, onBackToStore }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('seller@flipkart.com');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('Seller@1234');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isSeller = user && (user.role === 'SELLER' || user.role === 'ADMIN');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await api.login(email, password)
          : await api.register({ name, email, phone, password, role: 'SELLER' });

      if (res.user.role !== 'SELLER' && res.user.role !== 'ADMIN') {
        setError('This account is a Buyer account. Please use Demo Seller or register a Seller account.');
        setLoading(false);
        return;
      }

      setAuthToken(res.token);
      await onSellerLoginSuccess(res.user);
    } catch (err) {
      setError(err.message || 'Seller authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSellerLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.login('seller@flipkart.com', 'Seller@1234');
      setAuthToken(res.token);
      await onSellerLoginSuccess(res.user);
    } catch (err) {
      setError(err.message || 'Demo seller login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F3F6] flex flex-col">
      {/* Seller Header */}
      <header className="bg-[#2874F0] text-white border-b border-[#1d5ec9]">
        <div className="max-w-[1280px] mx-auto px-4 h-[56px] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Store className="w-6 h-6 text-[#FFE500]" />
            <div className="leading-none">
              <span className="text-[19px] font-bold italic">Flipkart</span>{' '}
              <span className="text-[15px] font-semibold text-[#FFE500]">Seller Hub</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onBackToStore}
            className="text-[13px] font-semibold flex items-center gap-1.5 hover:text-[#FFE500] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Storefront
          </button>
        </div>
      </header>

      <div className="flex-1 max-w-[1100px] w-full mx-auto px-4 py-8 grid md:grid-cols-12 gap-6 items-center">
        {/* Left Value Proposition */}
        <div className="md:col-span-7 space-y-5">
          <span className="inline-block bg-[#FFE500] text-[#212121] text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-[2px]">
            Flipkart Seller Hub
          </span>
          <h1 className="text-[28px] sm:text-[34px] font-bold text-[#212121] leading-tight">
            Sell online to 50 Crore+ customers across India
          </h1>
          <p className="text-[14px] text-[#555] leading-relaxed max-w-xl">
            Manage product listings, track live inventory, pack &amp; ship customer orders, and monitor your payouts in real time from one unified dashboard.
          </p>

          <div className="grid sm:grid-cols-3 gap-3 pt-2">
            <div className="bg-white border border-[#E0E0E0] rounded-[2px] p-4">
              <TrendingUp className="w-6 h-6 text-[#2874F0] mb-2" />
              <p className="text-[14px] font-bold text-[#212121]">0% Commission*</p>
              <p className="text-[12px] text-[#878787] mt-0.5">Instant storefront publishing</p>
            </div>
            <div className="bg-white border border-[#E0E0E0] rounded-[2px] p-4">
              <Truck className="w-6 h-6 text-[#388E3C] mb-2" />
              <p className="text-[14px] font-bold text-[#212121]">19,000+ Pincodes</p>
              <p className="text-[12px] text-[#878787] mt-0.5">Ekart doorstep pickup</p>
            </div>
            <div className="bg-white border border-[#E0E0E0] rounded-[2px] p-4">
              <ShieldCheck className="w-6 h-6 text-[#FB641B] mb-2" />
              <p className="text-[14px] font-bold text-[#212121]">7-Day Payouts</p>
              <p className="text-[12px] text-[#878787] mt-0.5">Direct bank settlement</p>
            </div>
          </div>
        </div>

        {/* Right Login / Onboarding Card */}
        <div className="md:col-span-5 bg-white border border-[#E0E0E0] rounded-[2px] shadow-sm p-6">
          {isSeller ? (
            <div className="text-center py-4 space-y-4">
              <Store className="w-12 h-12 text-[#2874F0] mx-auto" />
              <div>
                <h2 className="text-[18px] font-bold text-[#212121]">
                  Signed in as {user.name}
                </h2>
                <p className="text-[13px] text-[#878787] mt-0.5">{user.email} ({user.role})</p>
              </div>
              <button
                type="button"
                onClick={onGoToDashboard}
                className="w-full bg-[#FB641B] hover:bg-[#ea5810] text-white font-bold text-[14px] py-3 rounded-[2px] uppercase tracking-wide cursor-pointer"
              >
                Open Seller Dashboard →
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="border-b border-[#F0F0F0] pb-3 flex items-center justify-between">
                <h2 className="text-[18px] font-bold text-[#212121]">
                  {mode === 'login' ? 'Seller Login' : 'Register Seller Account'}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setMode(mode === 'login' ? 'register' : 'login');
                  }}
                  className="text-[12px] font-semibold text-[#2874F0] hover:underline cursor-pointer"
                >
                  {mode === 'login' ? 'New Seller? Register' : 'Existing Seller? Login'}
                </button>
              </div>

              {error && (
                <div className="bg-[#FFF5F5] border border-[#FFCDD2] text-[#C62828] px-3 py-2 rounded-[2px] text-[12px] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {mode === 'register' && (
                <>
                  <div>
                    <label className="block text-[12px] text-[#878787] mb-1">
                      Store / Business Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., RetailNet India"
                      className="w-full border border-[#E0E0E0] focus:border-[#2874F0] px-3 py-2 text-[13px] rounded-[2px] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] text-[#878787] mb-1">
                      Mobile Number
                    </label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98111 22334"
                      className="w-full border border-[#E0E0E0] focus:border-[#2874F0] px-3 py-2 text-[13px] rounded-[2px] focus:outline-none"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-[12px] text-[#878787] mb-1">
                  Seller Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-[#E0E0E0] focus:border-[#2874F0] px-3 py-2 text-[13px] rounded-[2px] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[12px] text-[#878787] mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-[#E0E0E0] focus:border-[#2874F0] px-3 py-2 text-[13px] rounded-[2px] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#FB641B] hover:bg-[#ea5810] disabled:opacity-60 text-white font-bold text-[14px] py-3 rounded-[2px] uppercase tracking-wide cursor-pointer"
              >
                {loading
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Login to Seller Hub'
                  : 'Start Selling'}
              </button>

              <button
                type="button"
                onClick={handleDemoSellerLogin}
                disabled={loading}
                className="w-full bg-[#F0F5FF] hover:bg-[#e1ecff] border border-[#2874F0] text-[#2874F0] font-semibold text-[13px] py-2.5 rounded-[2px] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-4 h-4 fill-[#2874F0]" />
                1-Click Login as Demo Seller (seller@flipkart.com)
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
