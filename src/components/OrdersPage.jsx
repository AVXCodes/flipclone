import React from 'react';
import { Package, CheckCircle2, MapPin, Truck } from 'lucide-react';
import { formatINR, handleImgError } from '../utils/formatters';

const TRACKING_STEPS = ['Ordered', 'Shipped', 'Out for Delivery', 'Delivered'];

function getStepIndex(orderStatus) {
  switch ((orderStatus || '').toUpperCase()) {
    case 'DELIVERED':
      return 3;
    case 'OUT_FOR_DELIVERY':
      return 2;
    case 'SHIPPED':
    case 'PACKED':
      return 1;
    default:
      return 0;
  }
}

export default function OrdersPage({
  orders,
  loading = false,
  user,
  onOpenLogin,
  onOpenProduct,
  onContinueShopping,
}) {
  return (
    <div className="max-w-[1040px] mx-auto px-2 sm:px-4 py-4">
      <div className="bg-white border border-[#E0E0E0] rounded-[2px] mb-3 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5 text-[#2874F0]" />
          <h1 className="text-[18px] font-semibold text-[#212121]">
            My Orders ({orders.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={onContinueShopping}
          className="text-[13px] font-semibold text-[#2874F0] hover:underline cursor-pointer"
        >
          Continue Shopping
        </button>
      </div>

      {!user ? (
        <div className="bg-white border border-[#E0E0E0] rounded-[2px] py-14 px-4 text-center">
          <Package className="w-12 h-12 text-[#2874F0] mx-auto mb-3" />
          <h2 className="text-[17px] font-semibold text-[#212121]">
            Login to view your Orders
          </h2>
          <p className="text-[13px] text-[#878787] mt-1 mb-5">
            Sign in with your account or use 1-Click Demo Login to see past &amp; active orders.
          </p>
          <button
            type="button"
            onClick={onOpenLogin}
            className="bg-[#FB641B] hover:bg-[#ea5810] text-white text-[13px] font-bold uppercase px-8 py-2.5 rounded-[2px] cursor-pointer"
          >
            Login Now
          </button>
        </div>
      ) : loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="bg-white border border-[#E0E0E0] rounded-[2px] p-5 animate-pulse space-y-3"
            >
              <div className="h-4 w-48 bg-[#E8EAED] rounded-[2px]" />
              <div className="h-16 w-full bg-[#F1F3F6] rounded-[2px]" />
            </div>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-[#E0E0E0] rounded-[2px] py-16 px-4 text-center">
          <Package className="w-12 h-12 text-[#878787] mx-auto mb-3" />
          <h2 className="text-[17px] font-semibold text-[#212121]">No orders placed yet</h2>
          <p className="text-[13px] text-[#878787] mt-1 mb-5">
            Once you place an order, your order history and live tracking will appear here.
          </p>
          <button
            type="button"
            onClick={onContinueShopping}
            className="bg-[#2874F0] hover:bg-[#1a5dc9] text-white text-[13px] font-semibold px-8 py-2.5 rounded-[2px] cursor-pointer"
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const activeStep = getStepIndex(order.orderStatus);
            const addr = order.shippingAddress || order.address || {};
            return (
              <div
                key={order.id || order.orderNumber}
                className="bg-white border border-[#E0E0E0] rounded-[2px] overflow-hidden"
              >
                <div className="px-4 py-2.5 bg-[#FAFAFA] border-b border-[#E0E0E0] flex flex-wrap items-center justify-between gap-2 text-[12px]">
                  <div className="flex flex-wrap items-center gap-4">
                    <span>
                      <strong className="text-[#212121]">Order ID:</strong>{' '}
                      <span className="text-[#2874F0] font-semibold">
                        {order.orderNumber || order.id}
                      </span>
                    </span>
                    <span className="text-[#878787]">Placed on {order.date}</span>
                    <span className="bg-[#F0F5FF] text-[#2874F0] px-2 py-0.5 rounded-[2px] font-semibold">
                      {order.paymentMethod} · {order.paymentStatus || 'PAID'}
                    </span>
                    {order.courierName && (
                      <span className="bg-[#FFF8E1] text-[#E65100] border border-[#FFE082] px-2 py-0.5 rounded-[2px] font-semibold">
                        Courier: {order.courierName}
                      </span>
                    )}
                    {order.trackingId && (
                      <span className="bg-[#E8F5E9] text-[#388E3C] px-2 py-0.5 rounded-[2px] font-mono font-semibold">
                        AWB: {order.trackingId}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 text-[#388E3C] font-semibold">
                    {activeStep === 3 ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Delivered</span>
                      </>
                    ) : (
                      <>
                        <Truck className="w-4 h-4" />
                        <span>{order.orderStatus || 'CONFIRMED'}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Items */}
                <div className="divide-y divide-[#F0F0F0]">
                  {order.items.map((item) => (
                    <div
                      key={item.orderItemId || item.id}
                      onClick={() => onOpenProduct(item)}
                      className="p-4 flex items-center gap-4 hover:bg-[#F9FAFB] cursor-pointer"
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        onError={handleImgError}
                        className="w-16 h-16 object-contain shrink-0 bg-white border border-[#F0F0F0] p-1 rounded-[2px]"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-medium text-[#212121] line-clamp-1">
                          {item.title}
                        </p>
                        <p className="text-[12px] text-[#878787] mt-0.5">
                          Qty: {item.qty}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-[15px] font-bold text-[#212121]">
                          {formatINR(item.price * item.qty)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Tracking Progress Bar */}
                <div className="px-4 sm:px-6 py-4 border-t border-[#F0F0F0] bg-white">
                  <div className="flex items-center justify-between relative">
                    <div className="absolute left-0 right-0 top-2.5 h-[3px] bg-[#E0E0E0] z-0" />
                    <div
                      className="absolute left-0 top-2.5 h-[3px] bg-[#388E3C] z-0 transition-all duration-300"
                      style={{ width: `${(activeStep / (TRACKING_STEPS.length - 1)) * 100}%` }}
                    />
                    {TRACKING_STEPS.map((label, idx) => {
                      const done = idx <= activeStep;
                      return (
                        <div key={label} className="relative z-10 flex flex-col items-center">
                          <div
                            className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border-2 ${
                              done
                                ? 'bg-[#388E3C] border-[#388E3C] text-white'
                                : 'bg-white border-[#C2C2C2] text-[#878787]'
                            }`}
                          >
                            {done ? '✓' : idx + 1}
                          </div>
                          <span
                            className={`text-[11px] mt-1.5 font-medium ${
                              done ? 'text-[#212121]' : 'text-[#878787]'
                            }`}
                          >
                            {label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Footer Address & Total */}
                <div className="px-4 py-2.5 border-t border-[#F0F0F0] bg-[#FAFAFA] flex flex-wrap items-center justify-between gap-2 text-[12px]">
                  <span className="flex items-center gap-1.5 text-[#555]">
                    <MapPin className="w-3.5 h-3.5 text-[#2874F0]" />
                    {addr.name} — {addr.city}, {addr.pincode}
                  </span>
                  <span className="font-bold text-[#212121] text-[14px]">
                    Total Paid: {formatINR(order.totalAmount || order.total)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
