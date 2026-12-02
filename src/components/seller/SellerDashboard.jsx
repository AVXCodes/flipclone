import React, { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  ClipboardList,
  IndianRupee,
  Store,
  ArrowLeft,
  LogOut,
  Edit3,
  Trash2,
  Upload,
  Plus,
  X,
  Truck,
  CheckCircle2,
  Box,
} from 'lucide-react';
import { CATEGORIES } from '../../data/categories';
import { api } from '../../services/api';
import { formatINR, handleImgError } from '../../utils/formatters';
import FlipkartAssuredBadge from '../FlipkartAssuredBadge';

const EMPTY_FORM = {
  title: '',
  brand: '',
  category: 'Electronics',
  subCategory: '',
  price: '',
  mrp: '',
  stock: '25',
  isAssured: true,
  highlights: [''],
  specRows: [{ key: 'Warranty', value: '1 Year Brand Warranty' }],
  images: [''],
};

export default function SellerDashboard({
  user,
  initialTab = 'overview',
  onTabRouteChange,
  onCatalogChanged,
  onBackToStore,
  onLogout,
  onShowToast,
}) {
  const [tab, setTab] = useState(initialTab); // 'overview' | 'listings' | 'add-product' | 'orders' | 'payouts'
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listingSearch, setListingSearch] = useState('');

  // Add / Edit Product State
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Order Shipping Tracking Input State
  const [shippingOrderId, setShippingOrderId] = useState(null);
  const [trackingInput, setTrackingInput] = useState('');
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const switchTab = (nextTab) => {
    setTab(nextTab);
    onTabRouteChange?.(nextTab);
  };

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, prodRes, ordRes] = await Promise.all([
        api.getSellerStats(),
        api.getSellerProducts(),
        api.getSellerOrders(),
      ]);
      setStats(statsRes.stats);
      setProducts(prodRes.products || []);
      setOrders(ordRes.orders || []);
    } catch (err) {
      onShowToast?.(err.message || 'Failed to load seller dashboard');
    } finally {
      setLoading(false);
    }
  }, [onShowToast]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleStartAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    switchTab('add-product');
  };

  const handleStartEdit = (prod) => {
    setEditingId(prod.id);
    const specEntries = Object.entries(prod.specs || {});
    setForm({
      title: prod.title || '',
      brand: prod.brand || '',
      category: prod.category || 'Electronics',
      subCategory: prod.subCategory || '',
      price: String(prod.price || ''),
      mrp: String(prod.mrp || ''),
      stock: String(prod.stock ?? 25),
      isAssured: Boolean(prod.assured),
      highlights: prod.highlights?.length ? prod.highlights : [''],
      specRows:
        specEntries.length > 0
          ? specEntries.map(([key, value]) => ({ key, value }))
          : [{ key: '', value: '' }],
      images: prod.gallery?.length ? prod.gallery : [prod.image || ''],
    });
    switchTab('add-product');
  };

  const uploadFiles = async (fileList) => {
    if (!fileList || fileList.length === 0) return;
    setUploadingImg(true);
    try {
      const res = await api.uploadSellerImages(fileList);
      const newUrls = res.urls || (res.url ? [res.url] : []);
      setForm((prev) => {
        const cleaned = prev.images.filter((u) => u.trim() !== '');
        return { ...prev, images: [...cleaned, ...newUrls] };
      });
      onShowToast?.(
        `Uploaded ${newUrls.length} image(s) via ${res.provider === 'cloudinary' ? 'Cloudinary CDN' : 'Storage'}`
      );
    } catch (err) {
      onShowToast?.(err.message || 'Upload failed');
    } finally {
      setUploadingImg(false);
    }
  };

  const handleFileUpload = async (e) => {
    await uploadFiles(e.target.files);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const specsObj = {};
      form.specRows.forEach((r) => {
        if (r.key.trim() && r.value.trim()) {
          specsObj[r.key.trim()] = r.value.trim();
        }
      });

      const payload = {
        title: form.title,
        brand: form.brand,
        category: form.category,
        subCategory: form.subCategory,
        price: Number(form.price),
        mrp: Number(form.mrp),
        stock: Number(form.stock),
        isAssured: form.isAssured,
        highlights: form.highlights.filter((h) => h.trim() !== ''),
        specifications: specsObj,
        images: form.images.filter((u) => u.trim() !== ''),
      };

      if (editingId) {
        await api.updateSellerProduct(editingId, payload);
        onShowToast?.('Product updated and synced to storefront!');
      } else {
        await api.createSellerProduct(payload);
        onShowToast?.('New product published live on Flipkart!');
      }

      setEditingId(null);
      setForm(EMPTY_FORM);
      await loadDashboardData();
      await onCatalogChanged?.();
      switchTab('listings');
    } catch (err) {
      onShowToast?.(err.message || 'Failed to save product');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await api.deleteSellerProduct(id);
      onShowToast?.('Product listing removed');
      await loadDashboardData();
      await onCatalogChanged?.();
    } catch (err) {
      onShowToast?.(err.message || 'Could not delete product');
    }
  };

  const handleUpdateOrderStatus = async (orderId, nextStatus, trackingId) => {
    setUpdatingOrderId(orderId);
    try {
      await api.updateSellerOrderStatus(orderId, {
        orderStatus: nextStatus,
        trackingId,
      });
      setShippingOrderId(null);
      setTrackingInput('');
      onShowToast?.(`Order updated to ${nextStatus}`);
      await loadDashboardData();
    } catch (err) {
      onShowToast?.(err.message || 'Failed to update order status');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const autoDiscount =
    Number(form.mrp) > Number(form.price) && Number(form.mrp) > 0
      ? Math.round(((Number(form.mrp) - Number(form.price)) / Number(form.mrp)) * 100)
      : 0;

  const filteredListings = products.filter((p) => {
    if (!listingSearch.trim()) return true;
    const q = listingSearch.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'listings', label: 'My Listings', icon: Package },
    { id: 'add-product', label: editingId ? 'Edit Product' : 'Add New Product', icon: PlusCircle },
    { id: 'orders', label: 'Orders Management', icon: ClipboardList },
    { id: 'payouts', label: 'Payments & Payouts', icon: IndianRupee },
  ];

  return (
    <div className="min-h-screen bg-[#F1F3F6] flex flex-col">
      {/* Top Seller Navbar */}
      <header className="sticky top-0 z-40 bg-[#2874F0] text-white border-b border-[#1d5ec9]">
        <div className="max-w-[1400px] mx-auto px-4 h-[56px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Store className="w-6 h-6 text-[#FFE500]" />
            <div className="leading-none">
              <span className="text-[19px] font-bold italic">Flipkart</span>{' '}
              <span className="text-[14px] font-semibold text-[#FFE500]">Seller Hub</span>
            </div>
            <span className="hidden sm:inline-block text-[12px] bg-white/15 px-2 py-0.5 rounded-[2px]">
              {user?.name}
            </span>
          </div>

          <div className="flex items-center gap-4 text-[13px] font-semibold">
            <button
              type="button"
              onClick={onBackToStore}
              className="flex items-center gap-1.5 hover:text-[#FFE500] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">View Storefront</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-[2px] cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-[1400px] w-full mx-auto flex flex-col md:flex-row gap-4 p-3 sm:p-4 items-start">
        {/* Left Sidebar */}
        <aside className="w-full md:w-[240px] bg-white border border-[#E0E0E0] rounded-[2px] shrink-0 md:sticky md:top-[72px]">
          <div className="px-4 py-3 border-b border-[#F0F0F0]">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#878787]">
              Seller Console
            </p>
          </div>
          <nav className="flex md:flex-col overflow-x-auto no-scrollbar">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'add-product' && tab !== 'add-product') {
                      handleStartAdd();
                    } else {
                      switchTab(item.id);
                    }
                  }}
                  className={`flex items-center gap-2.5 px-4 py-3 text-[13px] font-semibold whitespace-nowrap border-b-2 md:border-b-0 md:border-l-[3px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F0F5FF] text-[#2874F0] border-[#2874F0]'
                      : 'text-[#212121] border-transparent hover:bg-[#FAFAFA]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 w-full min-w-0 space-y-4">
          {/* Top KPI Cards (visible on Overview, Orders, Payouts) */}
          {(tab === 'overview' || tab === 'orders' || tab === 'payouts') && stats && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-white border border-[#E0E0E0] rounded-[2px] p-4">
                <p className="text-[11px] font-bold uppercase text-[#878787]">Total Revenue</p>
                <p className="text-[22px] font-bold text-[#212121] mt-1">
                  {formatINR(stats.totalRevenue)}
                </p>
                <p className="text-[11px] text-[#388E3C] font-semibold mt-1">
                  Gross Merchandise Value
                </p>
              </div>
              <div className="bg-white border border-[#E0E0E0] rounded-[2px] p-4">
                <p className="text-[11px] font-bold uppercase text-[#878787]">Active Listings</p>
                <p className="text-[22px] font-bold text-[#2874F0] mt-1">
                  {stats.activeListings}
                </p>
                <p className="text-[11px] text-[#878787] mt-1">
                  Out of {stats.totalListings} total SKUs
                </p>
              </div>
              <div className="bg-white border border-[#E0E0E0] rounded-[2px] p-4">
                <p className="text-[11px] font-bold uppercase text-[#878787]">
                  Pending Orders to Pack
                </p>
                <p className="text-[22px] font-bold text-[#FB641B] mt-1">
                  {stats.pendingToPack}
                </p>
                <p className="text-[11px] text-[#878787] mt-1">
                  {stats.packedOrShipped} packed / in transit
                </p>
              </div>
              <div className="bg-white border border-[#E0E0E0] rounded-[2px] p-4">
                <p className="text-[11px] font-bold uppercase text-[#878787]">
                  Delivered Orders
                </p>
                <p className="text-[22px] font-bold text-[#388E3C] mt-1">
                  {stats.deliveredOrders}
                </p>
                <p className="text-[11px] text-[#388E3C] font-semibold mt-1">
                  100% SLA Fulfilled
                </p>
              </div>
            </div>
          )}

          {/* TAB 1: OVERVIEW */}
          {tab === 'overview' && (
            <div className="bg-white border border-[#E0E0E0] rounded-[2px]">
              <div className="px-4 py-3 border-b border-[#E0E0E0] flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[16px] font-semibold text-[#212121]">
                  Recent Customer Orders
                </h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleStartAdd}
                    className="bg-[#2874F0] hover:bg-[#1a5dc9] text-white text-[12px] font-semibold px-4 py-1.5 rounded-[2px] cursor-pointer"
                  >
                    + Add New Product
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTab('orders')}
                    className="border border-[#2874F0] text-[#2874F0] hover:bg-[#F0F5FF] text-[12px] font-semibold px-4 py-1.5 rounded-[2px] cursor-pointer"
                  >
                    Manage All Orders
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="p-6 text-[13px] text-[#878787]">Loading analytics...</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px]">
                    <thead className="bg-[#FAFAFA] border-b border-[#E0E0E0] text-[11px] uppercase text-[#878787]">
                      <tr>
                        <th className="px-4 py-2.5">Order ID</th>
                        <th className="px-4 py-2.5">Customer</th>
                        <th className="px-4 py-2.5">Items</th>
                        <th className="px-4 py-2.5">Amount</th>
                        <th className="px-4 py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0F0F0]">
                      {orders.slice(0, 6).map((o) => (
                        <tr key={o.id} className="hover:bg-[#F9FAFB]">
                          <td className="px-4 py-3 font-semibold text-[#2874F0]">
                            {o.orderNumber}
                          </td>
                          <td className="px-4 py-3">{o.customerName}</td>
                          <td className="px-4 py-3">{o.items.length} item(s)</td>
                          <td className="px-4 py-3 font-bold">{formatINR(o.totalAmount)}</td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-0.5 text-[11px] font-bold rounded-[2px] bg-[#F0F5FF] text-[#2874F0]">
                              {o.orderStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: MY LISTINGS */}
          {tab === 'listings' && (
            <div className="bg-white border border-[#E0E0E0] rounded-[2px]">
              <div className="px-4 py-3 border-b border-[#E0E0E0] flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[16px] font-semibold text-[#212121]">
                  My Listings ({filteredListings.length})
                </h2>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={listingSearch}
                    onChange={(e) => setListingSearch(e.target.value)}
                    placeholder="Filter by title, brand, category..."
                    className="border border-[#E0E0E0] focus:border-[#2874F0] px-3 py-1.5 text-[13px] rounded-[2px] focus:outline-none w-56"
                  />
                  <button
                    type="button"
                    onClick={handleStartAdd}
                    className="bg-[#FB641B] hover:bg-[#ea5810] text-white text-[12px] font-bold uppercase px-4 py-2 rounded-[2px] cursor-pointer"
                  >
                    + Add Listing
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13px]">
                  <thead className="bg-[#FAFAFA] border-b border-[#E0E0E0] text-[11px] uppercase text-[#878787]">
                    <tr>
                      <th className="px-4 py-2.5">Product</th>
                      <th className="px-4 py-2.5">Category</th>
                      <th className="px-4 py-2.5">Price / MRP</th>
                      <th className="px-4 py-2.5">Stock</th>
                      <th className="px-4 py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F0F0]">
                    {filteredListings.map((p) => (
                      <tr key={p.id} className="hover:bg-[#F9FAFB]">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3 max-w-md">
                            <img
                              src={p.image}
                              alt={p.title}
                              onError={handleImgError}
                              className="w-11 h-11 object-contain bg-white border border-[#E0E0E0] p-0.5 rounded-[2px] shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-medium text-[#212121] line-clamp-1">{p.title}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[11px] text-[#878787]">{p.brand}</span>
                                {p.assured && <FlipkartAssuredBadge compact />}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-[#555]">{p.category}</td>
                        <td className="px-4 py-3">
                          <span className="font-bold text-[#212121]">{formatINR(p.price)}</span>
                          <span className="text-[11px] text-[#878787] line-through ml-1.5">
                            {formatINR(p.mrp)}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 text-[11px] font-bold rounded-[2px] ${
                              p.stock > 5
                                ? 'bg-[#E8F5E9] text-[#388E3C]'
                                : 'bg-[#FFF3E0] text-[#E65100]'
                            }`}
                          >
                            {p.stock} in stock
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(p)}
                            className="inline-flex items-center gap-1 text-[#2874F0] hover:underline font-semibold mr-3 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p.id)}
                            className="inline-flex items-center gap-1 text-[#D32F2F] hover:underline font-semibold cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: ADD / EDIT PRODUCT */}
          {tab === 'add-product' && (
            <form
              onSubmit={handleSaveProduct}
              className="bg-white border border-[#E0E0E0] rounded-[2px] divide-y divide-[#F0F0F0]"
            >
              <div className="px-5 py-3.5 flex items-center justify-between bg-[#FAFAFA]">
                <h2 className="text-[16px] font-semibold text-[#212121]">
                  {editingId ? 'Edit Product Listing' : 'Add New Product Listing'}
                </h2>
                <button
                  type="button"
                  onClick={() => switchTab('listings')}
                  className="text-[12px] font-semibold text-[#878787] hover:text-[#212121] cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              {/* Basic Info */}
              <div className="p-5 grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-semibold text-[#212121] mb-1">
                    Product Title *
                  </label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g., Samsung Galaxy Buds3 Pro AI True Wireless Earbuds"
                    className="w-full border border-[#E0E0E0] focus:border-[#2874F0] px-3 py-2 text-[13px] rounded-[2px] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#212121] mb-1">
                    Brand *
                  </label>
                  <input
                    required
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    placeholder="e.g., Samsung, Apple, Nike"
                    className="w-full border border-[#E0E0E0] focus:border-[#2874F0] px-3 py-2 text-[13px] rounded-[2px] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#212121] mb-1">
                    Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full border border-[#E0E0E0] focus:border-[#2874F0] px-3 py-2 text-[13px] rounded-[2px] bg-white focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#212121] mb-1">
                    Selling Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="14999"
                    className="w-full border border-[#E0E0E0] focus:border-[#2874F0] px-3 py-2 text-[13px] rounded-[2px] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#212121] mb-1">
                    MRP (₹) *{' '}
                    {autoDiscount > 0 && (
                      <span className="text-[#388E3C] ml-2">({autoDiscount}% off)</span>
                    )}
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={form.mrp}
                    onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                    placeholder="19999"
                    className="w-full border border-[#E0E0E0] focus:border-[#2874F0] px-3 py-2 text-[13px] rounded-[2px] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#212121] mb-1">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full border border-[#E0E0E0] focus:border-[#2874F0] px-3 py-2 text-[13px] rounded-[2px] focus:outline-none"
                  />
                </div>

                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={form.isAssured}
                      onChange={(e) => setForm({ ...form, isAssured: e.target.checked })}
                      className="w-4 h-4 accent-[#2874F0]"
                    />
                    <FlipkartAssuredBadge />
                  </label>
                </div>
              </div>

              {/* Images & Drag-and-Drop Multi-Image Cloudinary Upload */}
              <div className="p-5 space-y-3">
                <label className="block text-[13px] font-semibold text-[#212121]">
                  Product Photos (Drag &amp; Drop Multiple Files or Paste URLs)
                </label>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={async (e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    await uploadFiles(e.dataTransfer.files);
                  }}
                  className={`border-2 border-dashed rounded-[2px] p-5 text-center transition-colors ${
                    isDragging
                      ? 'border-[#2874F0] bg-[#F0F5FF]'
                      : 'border-[#C2C2C2] bg-[#FAFAFA]'
                  }`}
                >
                  <Upload className="w-6 h-6 text-[#2874F0] mx-auto mb-1.5" />
                  <p className="text-[13px] font-medium text-[#212121]">
                    {uploadingImg
                      ? 'Optimizing & uploading images...'
                      : 'Drag & drop multiple product photos here, or'}
                  </p>
                  <label className="inline-block mt-2 bg-[#2874F0] hover:bg-[#1a5dc9] text-white text-[12px] font-semibold px-4 py-1.5 rounded-[2px] cursor-pointer">
                    Browse Files
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {form.images.map((url, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      value={url}
                      onChange={(e) => {
                        const next = [...form.images];
                        next[idx] = e.target.value;
                        setForm({ ...form, images: next });
                      }}
                      placeholder="https://images.unsplash.com/..."
                      className="flex-1 border border-[#E0E0E0] focus:border-[#2874F0] px-3 py-2 text-[13px] rounded-[2px] focus:outline-none"
                    />
                    {form.images.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            images: form.images.filter((_, i) => i !== idx),
                          })
                        }
                        className="p-2 text-[#878787] hover:text-[#D32F2F] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setForm({ ...form, images: [...form.images, ''] })}
                  className="text-[12px] font-semibold text-[#2874F0] flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add another image URL
                </button>
              </div>

              {/* Highlights Dynamic List */}
              <div className="p-5 space-y-2.5">
                <label className="block text-[13px] font-semibold text-[#212121]">
                  Product Highlights
                </label>
                {form.highlights.map((hl, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      value={hl}
                      onChange={(e) => {
                        const next = [...form.highlights];
                        next[idx] = e.target.value;
                        setForm({ ...form, highlights: next });
                      }}
                      placeholder="e.g., Active Noise Cancellation up to 48dB"
                      className="flex-1 border border-[#E0E0E0] focus:border-[#2874F0] px-3 py-2 text-[13px] rounded-[2px] focus:outline-none"
                    />
                    {form.highlights.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            highlights: form.highlights.filter((_, i) => i !== idx),
                          })
                        }
                        className="p-2 text-[#878787] hover:text-[#D32F2F] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setForm({ ...form, highlights: [...form.highlights, ''] })}
                  className="text-[12px] font-semibold text-[#2874F0] flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Highlight
                </button>
              </div>

              {/* Specifications Key-Value Builder */}
              <div className="p-5 space-y-2.5">
                <label className="block text-[13px] font-semibold text-[#212121]">
                  Specifications (Key / Value)
                </label>
                {form.specRows.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      value={row.key}
                      onChange={(e) => {
                        const next = [...form.specRows];
                        next[idx] = { ...next[idx], key: e.target.value };
                        setForm({ ...form, specRows: next });
                      }}
                      placeholder="Spec Name (e.g., Battery)"
                      className="col-span-5 border border-[#E0E0E0] px-3 py-2 text-[13px] rounded-[2px] focus:outline-none focus:border-[#2874F0]"
                    />
                    <input
                      value={row.value}
                      onChange={(e) => {
                        const next = [...form.specRows];
                        next[idx] = { ...next[idx], value: e.target.value };
                        setForm({ ...form, specRows: next });
                      }}
                      placeholder="Value (e.g., 30 Hours)"
                      className="col-span-6 border border-[#E0E0E0] px-3 py-2 text-[13px] rounded-[2px] focus:outline-none focus:border-[#2874F0]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          specRows: form.specRows.filter((_, i) => i !== idx),
                        })
                      }
                      className="col-span-1 p-2 text-[#878787] hover:text-[#D32F2F] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setForm({ ...form, specRows: [...form.specRows, { key: '', value: '' }] })
                  }
                  className="text-[12px] font-semibold text-[#2874F0] flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Specification Row
                </button>
              </div>

              <div className="px-5 py-4 bg-[#FAFAFA] flex justify-end gap-3">
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="bg-[#FB641B] hover:bg-[#ea5810] disabled:opacity-60 text-white text-[14px] font-bold uppercase px-8 py-2.5 rounded-[2px] cursor-pointer"
                >
                  {savingProduct
                    ? 'Publishing...'
                    : editingId
                    ? 'Update Product Listing'
                    : 'Publish Product Live'}
                </button>
              </div>
            </form>
          )}

          {/* TAB 4: ORDERS MANAGEMENT */}
          {tab === 'orders' && (
            <div className="bg-white border border-[#E0E0E0] rounded-[2px]">
              <div className="px-4 py-3 border-b border-[#E0E0E0] flex items-center justify-between">
                <h2 className="text-[16px] font-semibold text-[#212121]">
                  Order Fulfillment ({orders.length})
                </h2>
                <span className="text-[12px] text-[#878787]">
                  Step-by-step: CONFIRMED → PACKED → SHIPPED → DELIVERED
                </span>
              </div>

              <div className="divide-y divide-[#F0F0F0]">
                {orders.map((order) => {
                  const status = (order.orderStatus || 'CONFIRMED').toUpperCase();
                  const isBusy = updatingOrderId === order.id;

                  return (
                    <div key={order.id} className="p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-[14px] font-bold text-[#2874F0]">
                            {order.orderNumber}
                          </span>
                          <span className="text-[12px] text-[#878787] ml-3">
                            {order.date} · {order.customerName}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {order.courierName && (
                            <span className="text-[11px] bg-[#F0F5FF] text-[#2874F0] border border-[#D0E2FF] px-2 py-0.5 rounded-[2px] font-semibold">
                              {order.courierName}
                            </span>
                          )}
                          {order.trackingId && (
                            <span className="text-[11px] bg-[#F5F5F5] border border-[#E0E0E0] px-2 py-0.5 rounded-[2px] font-mono">
                              AWB: {order.trackingId}
                            </span>
                          )}
                          <span
                            className={`px-2.5 py-0.5 text-[11px] font-bold rounded-[2px] ${
                              status === 'DELIVERED'
                                ? 'bg-[#E8F5E9] text-[#388E3C]'
                                : status === 'SHIPPED'
                                ? 'bg-[#E3F2FD] text-[#1565C0]'
                                : status === 'PACKED'
                                ? 'bg-[#FFF3E0] text-[#E65100]'
                                : 'bg-[#F0F5FF] text-[#2874F0]'
                            }`}
                          >
                            {status}
                          </span>
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-3 text-[13px]">
                        <div className="space-y-1.5">
                          {order.items.map((item) => (
                            <div key={item.orderItemId || item.id} className="flex items-center gap-2.5">
                              <img
                                src={item.image}
                                alt={item.title}
                                onError={handleImgError}
                                className="w-10 h-10 object-contain border border-[#E0E0E0] rounded-[2px] p-0.5"
                              />
                              <div className="min-w-0">
                                <p className="text-[#212121] font-medium line-clamp-1">
                                  {item.title}
                                </p>
                                <p className="text-[11px] text-[#878787]">
                                  Qty: {item.qty} · {formatINR(item.price)}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="flex flex-col sm:items-end justify-between gap-2">
                          <div className="text-[12px] text-[#555] sm:text-right">
                            <strong>Ship To:</strong> {order.shippingAddress?.name},{' '}
                            {order.shippingAddress?.city} - {order.shippingAddress?.pincode}
                            <div className="font-bold text-[#212121] text-[14px] mt-0.5">
                              {formatINR(order.totalAmount)} ({order.paymentMethod})
                            </div>
                          </div>

                          {/* Step-by-Step Fulfillment Actions */}
                          <div className="flex flex-wrap items-center gap-2">
                            {status === 'CONFIRMED' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleUpdateOrderStatus(order.id, 'PACKED')}
                                className="bg-[#2874F0] hover:bg-[#1a5dc9] text-white text-[12px] font-semibold px-4 py-1.5 rounded-[2px] flex items-center gap-1.5 cursor-pointer"
                              >
                                <Box className="w-3.5 h-3.5" />
                                Pack Order
                              </button>
                            )}

                            {status === 'PACKED' && shippingOrderId !== order.id && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => {
                                  setShippingOrderId(order.id);
                                  setTrackingInput(
                                    'EKART' + Math.floor(10000000 + Math.random() * 90000000)
                                  );
                                }}
                                className="bg-[#FB641B] hover:bg-[#ea5810] text-white text-[12px] font-semibold px-4 py-1.5 rounded-[2px] flex items-center gap-1.5 cursor-pointer"
                              >
                                <Truck className="w-3.5 h-3.5" />
                                Ship Order
                              </button>
                            )}

                            {status === 'PACKED' && shippingOrderId === order.id && (
                              <div className="flex items-center gap-1.5">
                                <input
                                  value={trackingInput}
                                  onChange={(e) => setTrackingInput(e.target.value)}
                                  placeholder="Tracking ID"
                                  className="border border-[#2874F0] px-2.5 py-1 text-[12px] rounded-[2px] w-36 focus:outline-none"
                                />
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    handleUpdateOrderStatus(order.id, 'SHIPPED', trackingInput)
                                  }
                                  className="bg-[#FB641B] text-white text-[12px] font-bold px-3 py-1 rounded-[2px] cursor-pointer"
                                >
                                  Confirm Ship
                                </button>
                              </div>
                            )}

                            {status === 'SHIPPED' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleUpdateOrderStatus(order.id, 'DELIVERED')}
                                className="bg-[#388E3C] hover:bg-[#2e7d32] text-white text-[12px] font-semibold px-4 py-1.5 rounded-[2px] flex items-center gap-1.5 cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Mark Delivered
                              </button>
                            )}

                            {status === 'DELIVERED' && (
                              <span className="text-[12px] font-semibold text-[#388E3C] flex items-center gap-1">
                                <CheckCircle2 className="w-4 h-4" /> Completed
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 5: PAYMENTS & PAYOUTS */}
          {tab === 'payouts' && stats && (
            <div className="bg-white border border-[#E0E0E0] rounded-[2px]">
              <div className="px-4 py-3 border-b border-[#E0E0E0] flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-[16px] font-semibold text-[#212121]">
                  Payments &amp; Bank Settlements
                </h2>
                <div className="flex items-center gap-6 text-[13px]">
                  <span>
                    Settled:{' '}
                    <strong className="text-[#388E3C]">{formatINR(stats.settledPayout)}</strong>
                  </span>
                  <span>
                    Upcoming:{' '}
                    <strong className="text-[#2874F0]">{formatINR(stats.upcomingPayout)}</strong>
                  </span>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13px]">
                  <thead className="bg-[#FAFAFA] border-b border-[#E0E0E0] text-[11px] uppercase text-[#878787]">
                    <tr>
                      <th className="px-4 py-2.5">Order ID</th>
                      <th className="px-4 py-2.5">Date</th>
                      <th className="px-4 py-2.5">Gross Amount</th>
                      <th className="px-4 py-2.5">Net Payout (94%)</th>
                      <th className="px-4 py-2.5">Settlement Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F0F0]">
                    {orders.map((o) => {
                      const net = Math.round(o.totalAmount * 0.94);
                      const settled = o.orderStatus === 'DELIVERED';
                      return (
                        <tr key={o.id}>
                          <td className="px-4 py-3 font-semibold text-[#2874F0]">
                            {o.orderNumber}
                          </td>
                          <td className="px-4 py-3 text-[#555]">{o.date}</td>
                          <td className="px-4 py-3">{formatINR(o.totalAmount)}</td>
                          <td className="px-4 py-3 font-bold text-[#212121]">{formatINR(net)}</td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2 py-0.5 text-[11px] font-bold rounded-[2px] ${
                                settled
                                  ? 'bg-[#E8F5E9] text-[#388E3C]'
                                  : 'bg-[#FFF3E0] text-[#E65100]'
                              }`}
                            >
                              {settled ? 'SETTLED TO BANK' : 'IN ESCROW'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
