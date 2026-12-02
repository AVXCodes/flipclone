import React, { useState } from 'react';
import { X, Zap, AlertCircle } from 'lucide-react';
import { api, setAuthToken } from '../services/api';

export default function LoginModal({ onClose, onLoginSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('demo@flipkart.com');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('Demo@1234');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await api.login(email, password)
          : await api.register({ name, email, phone, password });
      setAuthToken(res.token);
      await onLoginSuccess(res.user);
      onClose();
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.login('demo@flipkart.com', 'Demo@1234');
      setAuthToken(res.token);
      await onLoginSuccess(res.user);
      onClose();
    } catch (err) {
      setError(err.message || 'Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
      <div className="relative bg-white w-full max-w-[700px] rounded-[2px] overflow-hidden shadow-xl flex flex-col sm:flex-row">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close login modal"
          className="absolute top-3 right-3 text-[#878787] hover:text-[#212121] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Blue Panel */}
        <div className="bg-[#2874F0] text-white sm:w-[40%] p-7 flex flex-col justify-between">
          <div>
            <h2 className="text-[24px] font-bold">
              {mode === 'login' ? 'Login' : "Looks like you're new here!"}
            </h2>
            <p className="text-[15px] text-white/85 mt-3 leading-relaxed">
              {mode === 'login'
                ? 'Get access to your Orders, Wishlist and Recommendations'
                : 'Sign up with your email to get started with Flipkart'}
            </p>
          </div>
          <div className="mt-8 text-[12px] text-[#FFE500] font-semibold">
            Flipkart Plus ✨
          </div>
        </div>

        {/* Right Form Panel */}
        <form onSubmit={handleSubmit} className="sm:w-[60%] p-7 flex flex-col justify-between">
          <div className="space-y-3.5">
            {error && (
              <div className="bg-[#FFF5F5] border border-[#FFCDD2] text-[#C62828] px-3 py-2 rounded-[2px] text-[12px] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-[12px] text-[#878787] mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full border-b border-[#E0E0E0] focus:border-[#2874F0] py-1.5 text-[14px] text-[#212121] focus:outline-none"
                    placeholder="Abhinav Verma"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-[#878787] mb-1">Mobile Number</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full border-b border-[#E0E0E0] focus:border-[#2874F0] py-1.5 text-[14px] text-[#212121] focus:outline-none"
                    placeholder="+91 98765 43210"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-[12px] text-[#878787] mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border-b border-[#E0E0E0] focus:border-[#2874F0] py-1.5 text-[14px] text-[#212121] focus:outline-none"
                placeholder="demo@flipkart.com"
              />
            </div>

            <div>
              <label className="block text-[12px] text-[#878787] mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border-b border-[#E0E0E0] focus:border-[#2874F0] py-1.5 text-[14px] text-[#212121] focus:outline-none"
                placeholder="••••••••"
              />
            </div>

            <p className="text-[11px] text-[#878787]">
              By continuing, you agree to Flipkart&apos;s{' '}
              <span className="text-[#2874F0]">Terms of Use</span> and{' '}
              <span className="text-[#2874F0]">Privacy Policy</span>.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#FB641B] hover:bg-[#ea5810] disabled:opacity-60 text-white font-bold text-[14px] py-3 rounded-[2px] uppercase tracking-wide cursor-pointer"
            >
              {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create Account'}
            </button>

            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={loading}
              className="w-full bg-[#F0F5FF] hover:bg-[#e1ecff] border border-[#2874F0] text-[#2874F0] font-semibold text-[13px] py-2.5 rounded-[2px] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Zap className="w-4 h-4 fill-[#2874F0]" />
              1-Click Login as Demo User (demo@flipkart.com)
            </button>
          </div>

          <div className="mt-5 pt-3 border-t border-[#F0F0F0] text-center">
            {mode === 'login' ? (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setMode('register');
                }}
                className="text-[13px] font-semibold text-[#2874F0] hover:underline cursor-pointer"
              >
                New to Flipkart? Create an account
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setMode('login');
                }}
                className="text-[13px] font-semibold text-[#2874F0] hover:underline cursor-pointer"
              >
                Existing User? Log in
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
