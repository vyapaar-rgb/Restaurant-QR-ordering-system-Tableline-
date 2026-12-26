import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import {
  RestaurantTable,
  Order,
  TableBill,
  Product,
  Category,
  Coupon,
  AdminAnalytics,
  OrderStatus
} from '../../types';
import { api } from '../../services/api';
import { buildTableOrderUrl, buildUpiPaymentUri, generateQrDataUrl } from '../../utils/qr';
import { BrandMark } from '../landing/BrandMark';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Receipt,
  QrCode,
  ClipboardList,
  Tag,
  BarChart3,
  LogOut,
  Plus,
  RefreshCw,
  Printer,
  Download,
  CheckCircle2,
  AlertTriangle,
  X,
  CreditCard,
  Banknote,
  QrCode as QrIcon,
  Search,
  ExternalLink,
  ShieldCheck,
  Edit,
  Trash2,
  FileSpreadsheet
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const {
    adminToken,
    isAdminLoggedIn,
    loginAdmin,
    logoutAdmin,
    showToast,
    settings
  } = useApp();

  // Login form state
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('password123');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Active Admin Tab: floor | billing | qr | orders | menu | coupons | analytics
  const [activeTab, setActiveTab] = useState<'floor' | 'billing' | 'qr' | 'orders' | 'menu' | 'coupons' | 'analytics'>('floor');

  // Data states
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Billing & Checkout state
  const [selectedTableForBilling, setSelectedTableForBilling] = useState<string>('01');
  const [activeBill, setActiveBill] = useState<TableBill | null>(null);
  const [billOrders, setBillOrders] = useState<Order[]>([]);
  const [paymentMode, setPaymentMode] = useState<'Cash' | 'UPI' | 'Card'>('UPI');
  const [paymentRef, setPaymentRef] = useState('');
  const [isProcessingCheckout, setIsProcessingCheckout] = useState(false);
  const [upiQrDataUrl, setUpiQrDataUrl] = useState<string>('');
  const [printableReceiptBill, setPrintableReceiptBill] = useState<TableBill | null>(null);

  // QR Studio states
  const [selectedQrTable, setSelectedQrTable] = useState<RestaurantTable | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [isBulkPrintMode, setIsBulkPrintMode] = useState(false);
  const [allTableQrs, setAllTableQrs] = useState<{ table: RestaurantTable; qrUrl: string }[]>([]);

  // Menu Modal state
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [isMenuModalOpen, setIsMenuModalOpen] = useState(false);

  // Table Edit/Add Modal state
  const [editingTable, setEditingTable] = useState<Partial<RestaurantTable> | null>(null);
  const [isTableModalOpen, setIsTableModalOpen] = useState(false);

  // Coupon Modal state
  const [editingCoupon, setEditingCoupon] = useState<Partial<Coupon> | null>(null);
  const [isCouponModalOpen, setIsCouponModalOpen] = useState(false);

  // Fetch all admin data
  const loadAdminData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [tList, oList, pList, cList, coupList, stats] = await Promise.all([
        api.getTables(),
        api.getOrders(),
        api.getProducts(),
        api.getCategories(),
        api.getCoupons(),
        api.getAdminAnalytics()
      ]);

      setTables(tList);
      setOrders(oList);
      setProducts(pList);
      setCategories(cList);
      setCoupons(coupList);
      setAnalytics(stats);

      if (!selectedQrTable && tList.length > 0) {
        setSelectedQrTable(tList[0]);
      }
    } catch (err: any) {
      console.error('Failed to load admin data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [selectedQrTable]);

  useEffect(() => {
    if (isAdminLoggedIn) {
      loadAdminData();
    }
  }, [isAdminLoggedIn, loadAdminData]);

  // Load single QR preview when selected table changes
  useEffect(() => {
    if (selectedQrTable) {
      const targetUrl = buildTableOrderUrl(selectedQrTable.tableNumber, selectedQrTable.securityToken);
      generateQrDataUrl(targetUrl, { width: 320 }).then(setQrDataUrl);
    }
  }, [selectedQrTable]);

  // Load all QRs for bulk printable sheet
  useEffect(() => {
    if (isBulkPrintMode && tables.length > 0) {
      Promise.all(
        tables.map(async t => {
          const url = buildTableOrderUrl(t.tableNumber, t.securityToken);
          const qrUrl = await generateQrDataUrl(url, { width: 220 });
          return { table: t, qrUrl };
        })
      ).then(setAllTableQrs);
    }
  }, [isBulkPrintMode, tables]);

  // Load Billing details for selected table
  const fetchTableBill = useCallback(async (tableNum: string) => {
    try {
      const data = await api.getTableSession(tableNum);
      if (data.hasActiveSession && data.bill) {
        setActiveBill(data.bill);
        setBillOrders(data.orders || []);

        // generate UPI QR for exact amount
        if (data.bill.grandTotal > 0) {
          const upiUri = buildUpiPaymentUri({
            vpa: settings?.upiId || 'demomomos@upi',
            name: settings?.brandName || 'Demo Momos',
            amount: data.bill.grandTotal,
            transactionRef: `T${tableNum}-${Date.now().toString().slice(-4)}`
          });
          generateQrDataUrl(upiUri, { width: 220 }).then(setUpiQrDataUrl);
        }
      } else {
        setActiveBill(null);
        setBillOrders([]);
        setUpiQrDataUrl('');
      }
    } catch (e) {
      console.error('Error fetching table bill:', e);
    }
  }, [settings]);

  useEffect(() => {
    if (activeTab === 'billing' && selectedTableForBilling) {
      fetchTableBill(selectedTableForBilling);
    }
  }, [activeTab, selectedTableForBilling, fetchTableBill]);

  // Handle Login
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);
    const ok = await loginAdmin(username, password);
    setIsLoggingIn(false);
    if (!ok) {
      setLoginError('Invalid username or password. (Default: admin / password123)');
    }
  };

  // Handle Checkout / Mark Paid
  const handleProcessCheckout = async () => {
    if (!activeBill) return;
    if (paymentMode === 'UPI' && !paymentRef.trim()) {
      alert('Please enter UPI Transaction UTR / Ref Number before confirming.');
      return;
    }

    setIsProcessingCheckout(true);
    try {
      const res = await api.checkoutTable(activeBill.tableNumber, {
        paymentMethod: paymentMode,
        paymentReference: paymentRef.trim() || (paymentMode === 'Cash' ? 'CASH-COLLECTED' : 'CARD-SWIPED'),
        paidAmount: activeBill.grandTotal
      });

      showToast('success', `Table ${activeBill.tableNumber} Billed!`, `Invoice #${res.invoiceNumber} recorded.`);
      setPrintableReceiptBill({ ...activeBill, paymentMethod: paymentMode, sessionId: res.invoiceNumber });

      // Refresh
      await loadAdminData();
      await fetchTableBill(activeBill.tableNumber);
      setPaymentRef('');
    } catch (err: any) {
      alert(`Checkout failed: ${err.message}`);
    } finally {
      setIsProcessingCheckout(false);
    }
  };

  // Toggle dish stock
  const handleToggleProductStock = async (prodId: string) => {
    try {
      const res = await api.toggleProductAvailability(prodId);
      setProducts(prev => prev.map(p => p.id === prodId ? res.product : p));
      showToast('info', 'Stock Updated', `${res.product.name} is now ${res.isAvailable ? 'In Stock' : 'Out of Stock'}`);
    } catch (err: any) {
      alert(`Could not toggle stock: ${err.message}`);
    }
  };

  // Save product (Add/Edit)
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?.name || !editingProduct?.price) {
      alert('Dish name and price are required');
      return;
    }

    try {
      if (editingProduct.id) {
        await api.updateProduct(editingProduct.id, editingProduct);
        showToast('success', 'Product Updated');
      } else {
        await api.createProduct(editingProduct);
        showToast('success', 'New Dish Added to Menu');
      }
      setIsMenuModalOpen(false);
      setEditingProduct(null);
      await loadAdminData();
    } catch (err: any) {
      alert(`Error saving product: ${err.message}`);
    }
  };

  // Delete product
  const handleDeleteProduct = async (prodId: string) => {
    if (!confirm('Are you sure you want to remove this dish from the menu?')) return;
    try {
      await api.deleteProduct(prodId);
      showToast('info', 'Dish Removed');
      await loadAdminData();
    } catch (err: any) {
      alert(`Error deleting product: ${err.message}`);
    }
  };

  // Save Table
  const handleSaveTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTable?.tableNumber) return;

    try {
      if (editingTable.id) {
        await api.updateTable(editingTable.id, editingTable);
        showToast('success', 'Table Updated');
      } else {
        await api.createTable(editingTable);
        showToast('success', 'New Table Added');
      }
      setIsTableModalOpen(false);
      setEditingTable(null);
      await loadAdminData();
    } catch (err: any) {
      alert(`Error saving table: ${err.message}`);
    }
  };

  // Reset table directly
  const handleResetTable = async (tableNum: string) => {
    if (!confirm(`Are you sure you want to reset Table ${tableNum}? This will close any active dining session.`)) return;
    try {
      await api.resetTable(tableNum);
      showToast('info', `Table ${tableNum} Reset`, 'Table is now available for new guests.');
      await loadAdminData();
      if (selectedTableForBilling === tableNum) {
        await fetchTableBill(tableNum);
      }
    } catch (err: any) {
      alert(`Error resetting table: ${err.message}`);
    }
  };

  // Save Coupon
  const handleSaveCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCoupon?.code || !editingCoupon?.value) return;

    try {
      await api.createCoupon(editingCoupon);
      showToast('success', 'Coupon Created / Updated');
      setIsCouponModalOpen(false);
      setEditingCoupon(null);
      await loadAdminData();
    } catch (err: any) {
      alert(`Error saving coupon: ${err.message}`);
    }
  };

  // CSV export
  const exportOrdersCsv = () => {
    if (orders.length === 0) {
      alert('No orders to export');
      return;
    }
    const headers = ['Order ID', 'Table Number', 'Customer Name', 'Round', 'Total Amount', 'Status', 'Date', 'Time'];
    const rows = orders.map(o => [
      o.id,
      o.tableNumber,
      `"${o.customerName || 'Dine-In'}"`,
      o.roundNumber || 1,
      o.grandTotal,
      o.status,
      new Date(o.createdAt).toLocaleDateString(),
      new Date(o.createdAt).toLocaleTimeString()
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Demo_Momos_Orders_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // If NOT logged in, show protected Admin Login screen
  if (!isAdminLoggedIn) {
    return (
      <div className="min-h-screen bg-[#F8F6F0] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl p-7 sm:p-9 max-w-md w-full shadow-card border border-[#E3DFD4] animate-slide-up">
          <div className="text-center space-y-2.5 mb-7">
            <div className="flex justify-center">
              <BrandMark showWordmark={false} />
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#173D32] tracking-[-0.025em]">
              Restaurant Admin Portal
            </h2>
            <p className="text-xs text-[#777D77]">
              Sign in to manage tables, billing, menu stock, and QR cards
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-black uppercase tracking-wider text-stone-700 block mb-1">
                Admin Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-brand-red text-sm font-semibold"
                placeholder="admin"
                required
              />
            </div>

            <div>
              <label className="text-xs font-black uppercase tracking-wider text-stone-700 block mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-brand-red text-sm font-semibold"
                placeholder="password123"
                required
              />
            </div>

            {loginError && (
              <div className="p-2.5 rounded-xl bg-[#FDF2F0] border border-[#E0B8B2] text-[#A44234] text-xs font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full bg-brand-red hover:bg-[#102A22] text-white py-3 rounded-xl font-black text-sm shadow-md transition active:scale-95 disabled:opacity-50"
            >
              {isLoggingIn ? 'Verifying...' : 'LOGIN TO ADMIN DASHBOARD'}
            </button>

            <div className="text-center text-[11px] text-stone-400 pt-2 border-t border-stone-100">
              Default Credentials: <strong className="text-stone-700">admin / password123</strong>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F6F0] text-[#202722] flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="bg-white border-b border-[#E3DFD4] px-4 py-3 sticky top-[49px] z-30">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BrandMark showWordmark={false} />
              <div>
                <h1 className="font-display font-semibold text-[17px] text-[#173D32] leading-tight">
                  Demo Momos <span className="text-[#3B7657] font-medium text-xs ml-1">Admin Portal</span>
                </h1>
                <p className="text-[11px] text-[#777D77]">
                  QR Table Ordering, Floor Control &amp; Billing
                </p>
              </div>
            </div>

            {/* Logout on mobile */}
            <button
              onClick={logoutAdmin}
              className="md:hidden p-2 rounded-lg text-stone-500 hover:text-red-600 hover:bg-stone-100"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Metrics Bar & Action */}
          <div className="flex items-center gap-2 flex-wrap justify-between md:justify-end">
            {analytics && (
              <div className="flex items-center gap-2 bg-stone-50 border border-stone-200 px-3 py-1.5 rounded-xl text-xs font-bold text-stone-700">
                <span>Revenue: <strong className="text-emerald-700 font-black">₹{analytics.totalRevenue}</strong></span>
                <span className="text-stone-300">|</span>
                <span>Active Tables: <strong className="text-amber-700 font-black">{analytics.activeTables}</strong></span>
                <span className="text-stone-300">|</span>
                <span>Orders: <strong className="text-brand-red font-black">{analytics.totalOrders}</strong></span>
              </div>
            )}

            <button
              onClick={loadAdminData}
              className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 transition"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>

            <button
              onClick={logoutAdmin}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-[#EAF1EC] text-stone-700 hover:text-red-700 text-xs font-bold transition border border-stone-200"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation Menu */}
        <div className="max-w-7xl mx-auto mt-3 pt-2 border-t border-stone-200 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'floor', label: 'Live Floor & Tables', icon: LayoutDashboard },
            { id: 'billing', label: 'Table Billing (POS)', icon: Receipt },
            { id: 'qr', label: 'QR Generator & Print', icon: QrCode },
            { id: 'orders', label: 'All Orders', icon: ClipboardList },
            { id: 'menu', label: 'Menu & Stock Toggle', icon: UtensilsCrossed },
            { id: 'coupons', label: 'Coupons & Offers', icon: Tag },
            { id: 'analytics', label: 'Reports & Analytics', icon: BarChart3 }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-shrink-0 flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-black transition ${
                  isActive
                    ? 'bg-brand-red text-white shadow-sm'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Tab Workspace */}
      <main className="max-w-7xl mx-auto px-4 py-6 w-full flex-1">
        {/* ======================================================== */}
        {/* TAB 1: LIVE FLOOR & TABLES */}
        {/* ======================================================== */}
        {activeTab === 'floor' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-black text-stone-900 tracking-tight">
                  Restaurant Floor Plan & Table Sessions
                </h2>
                <p className="text-xs text-stone-500">
                  Live occupancy, active session tabs, and one-tap table reset
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setEditingTable({
                      tableNumber: String(tables.length + 1).padStart(2, '0'),
                      label: `Table ${String(tables.length + 1).padStart(2, '0')}`,
                      capacity: 4,
                      section: 'Main Dine-In Area'
                    });
                    setIsTableModalOpen(true);
                  }}
                  className="bg-brand-red hover:bg-[#102A22] text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow flex items-center gap-1.5 transition active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Table</span>
                </button>
              </div>
            </div>

            {/* Tables Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {tables.map(t => {
                const isOccupied = t.status === 'occupied' || (t.status as string) === 'active';
                const isBilling = t.status === 'billing';

                return (
                  <div
                    key={t.id}
                    className={`rounded-2xl border p-4 bg-white shadow-sm hover:shadow-md transition flex flex-col justify-between gap-3 relative ${
                      isOccupied
                        ? 'border-orange-300 ring-2 ring-orange-200 bg-orange-50/20'
                        : isBilling
                        ? 'border-blue-300 ring-2 ring-blue-200 bg-blue-50/20'
                        : 'border-stone-200'
                    }`}
                  >
                    <div>
                      {/* Table Status Pill */}
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-black text-lg text-stone-900">
                          {t.label}
                        </span>
                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                          isOccupied
                            ? 'bg-orange-100 text-orange-800'
                            : isBilling
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {t.status}
                        </span>
                      </div>

                      <div className="text-xs text-stone-500 space-y-1">
                        <div>Section: <strong className="text-stone-800">{t.section || 'General'}</strong></div>
                        <div>Capacity: <strong className="text-stone-800">{t.capacity} Seats</strong></div>
                        {isOccupied && (
                          <div className="mt-2 pt-2 border-t border-stone-100 flex items-center justify-between">
                            <span className="text-stone-600">Running Tab:</span>
                            <span className="text-sm font-black text-brand-red">
                              ₹{t.currentTotal || 0}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Table Actions */}
                    <div className="pt-2 border-t border-stone-100 flex items-center gap-1.5 flex-wrap">
                      {isOccupied && (
                        <button
                          onClick={() => {
                            setSelectedTableForBilling(t.tableNumber);
                            setActiveTab('billing');
                          }}
                          className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs py-1.5 px-2 rounded-lg transition"
                        >
                          Settle Bill →
                        </button>
                      )}

                      <button
                        onClick={() => {
                          setSelectedQrTable(t);
                          setActiveTab('qr');
                        }}
                        className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 transition"
                        title="View & Print QR"
                      >
                        <QrCode className="w-4 h-4" />
                      </button>

                      {isOccupied && (
                        <button
                          onClick={() => handleResetTable(t.tableNumber)}
                          className="p-1.5 rounded-lg bg-[#EAF1EC] hover:bg-red-100 text-red-600 transition text-[11px] font-bold"
                          title="Reset Table"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: TABLE BILLING & POS CHECKOUT */}
        {/* ======================================================== */}
        {activeTab === 'billing' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-black text-stone-900 tracking-tight">
                  Table Billing & POS Cashier Terminal
                </h2>
                <p className="text-xs text-stone-500">
                  Consolidated multi-round bills, verified UPI & Cash payment processing, and receipt generation
                </p>
              </div>

              {/* Table Selector Dropdown */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-stone-600">Active Table:</span>
                <select
                  value={selectedTableForBilling}
                  onChange={(e) => setSelectedTableForBilling(e.target.value)}
                  className="bg-white border border-stone-300 rounded-xl px-3 py-1.5 text-xs font-bold text-stone-800 focus:outline-none focus:ring-2 focus:ring-brand-red"
                >
                  {tables.map(t => (
                    <option key={t.id} value={t.tableNumber}>
                      Table {t.tableNumber} ({t.status.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Bill Details */}
            {activeBill ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left 2 Cols: Master Itemized Bill */}
                <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-stone-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                    <div>
                      <h3 className="font-black text-base text-stone-900">
                        Table {activeBill.tableNumber} Master Bill
                      </h3>
                      <p className="text-xs text-stone-500">
                        Guest: {activeBill.customerName} • Session started {new Date(activeBill.startTime).toLocaleTimeString()}
                      </p>
                    </div>
                    <span className="text-xs font-extrabold bg-amber-100 text-amber-900 px-2.5 py-1 rounded-full">
                      {activeBill.roundCount} {activeBill.roundCount === 1 ? 'Round' : 'Rounds'} Total
                    </span>
                  </div>

                  {/* Itemized Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-stone-50 text-stone-600 uppercase font-bold text-[10px] border-b border-stone-200">
                        <tr>
                          <th className="py-2.5 px-3">Item / Customization</th>
                          <th className="py-2.5 px-2 text-center">Portion</th>
                          <th className="py-2.5 px-2 text-center">Qty</th>
                          <th className="py-2.5 px-2 text-right">Price</th>
                          <th className="py-2.5 px-3 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {activeBill.items.map((it, idx) => (
                          <tr key={idx} className="hover:bg-stone-50/60">
                            <td className="py-2.5 px-3">
                              <span className="font-bold text-stone-900 block">{it.name}</span>
                              {it.spiceLevel && (
                                <span className="text-[10px] text-stone-500">Spice: {it.spiceLevel} </span>
                              )}
                              {it.addons?.length > 0 && (
                                <span className="text-[10px] text-amber-800">
                                  (+{it.addons.map(a => a.name).join(', ')})
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-2 text-center font-semibold text-stone-600">
                              {it.portion}
                            </td>
                            <td className="py-2.5 px-2 text-center font-bold text-stone-900">
                              {it.quantity}
                            </td>
                            <td className="py-2.5 px-2 text-right text-stone-600">
                              ₹{it.unitPrice}
                            </td>
                            <td className="py-2.5 px-3 text-right font-black text-stone-900">
                              ₹{it.totalPrice}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Calculations */}
                  <div className="bg-stone-50 p-4 rounded-xl space-y-2 text-xs border border-stone-200">
                    <div className="flex justify-between text-stone-600">
                      <span>Subtotal</span>
                      <span className="font-bold text-stone-800">₹{activeBill.subtotal}</span>
                    </div>
                    {activeBill.discount > 0 && (
                      <div className="flex justify-between text-emerald-700 font-bold">
                        <span>Discount ({activeBill.couponCode})</span>
                        <span>-₹{activeBill.discount}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-stone-600">
                      <span>GST ({activeBill.taxRate}%)</span>
                      <span className="font-bold text-stone-800">₹{activeBill.tax}</span>
                    </div>
                    <div className="flex justify-between text-base font-black text-stone-900 pt-2 border-t border-stone-200">
                      <span>Final Payable Amount</span>
                      <span className="text-brand-red text-lg">₹{activeBill.grandTotal}</span>
                    </div>
                  </div>
                </div>

                {/* Right 1 Col: Payment Collection & Checkout */}
                <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-sm space-y-4">
                  <h3 className="font-black text-sm uppercase tracking-wider text-stone-900 border-b border-stone-200 pb-2">
                    Payment Collection
                  </h3>

                  {/* Payment Mode Selector */}
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMode('UPI')}
                      className={`p-2.5 rounded-xl border text-center text-xs font-bold transition flex flex-col items-center gap-1 ${
                        paymentMode === 'UPI'
                          ? 'border-brand-red bg-[#EAF1EC] text-brand-red ring-2 ring-brand-red/20'
                          : 'border-stone-200 bg-stone-50 text-stone-700'
                      }`}
                    >
                      <QrIcon className="w-4 h-4" />
                      <span>UPI QR</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMode('Cash')}
                      className={`p-2.5 rounded-xl border text-center text-xs font-bold transition flex flex-col items-center gap-1 ${
                        paymentMode === 'Cash'
                          ? 'border-brand-red bg-[#EAF1EC] text-brand-red ring-2 ring-brand-red/20'
                          : 'border-stone-200 bg-stone-50 text-stone-700'
                      }`}
                    >
                      <Banknote className="w-4 h-4" />
                      <span>Cash</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMode('Card')}
                      className={`p-2.5 rounded-xl border text-center text-xs font-bold transition flex flex-col items-center gap-1 ${
                        paymentMode === 'Card'
                          ? 'border-brand-red bg-[#EAF1EC] text-brand-red ring-2 ring-brand-red/20'
                          : 'border-stone-200 bg-stone-50 text-stone-700'
                      }`}
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>Card POS</span>
                    </button>
                  </div>

                  {/* Dynamic UPI QR Code */}
                  {paymentMode === 'UPI' && (
                    <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 text-center space-y-2">
                      <span className="text-[11px] font-bold text-stone-600 block">
                        Scan with Google Pay, PhonePe, Paytm
                      </span>
                      {upiQrDataUrl ? (
                        <img
                          src={upiQrDataUrl}
                          alt="Dynamic UPI QR"
                          className="w-44 h-44 mx-auto rounded-lg border border-stone-300 shadow-sm p-1 bg-white"
                        />
                      ) : (
                        <div className="w-44 h-44 mx-auto bg-stone-200 flex items-center justify-center text-xs text-stone-400">
                          Generating QR...
                        </div>
                      )}
                      <div className="text-xs font-mono font-bold text-stone-800">
                        {settings?.upiId || 'demomomos@upi'} • ₹{activeBill.grandTotal}
                      </div>

                      {/* UTR Verification Input */}
                      <div className="text-left pt-2">
                        <label className="text-[10px] font-bold text-stone-700 block mb-1">
                          UPI Ref / UTR # (Confirmation Required)
                        </label>
                        <input
                          type="text"
                          value={paymentRef}
                          onChange={(e) => setPaymentRef(e.target.value)}
                          placeholder="e.g. 439812908761"
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-brand-red"
                        />
                      </div>
                    </div>
                  )}

                  {paymentMode === 'Cash' && (
                    <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl text-xs space-y-2">
                      <div className="font-bold text-emerald-900">
                        Collect Cash Amount: ₹{activeBill.grandTotal}
                      </div>
                      <p className="text-[11px] text-emerald-800">
                        Confirm that cash has been physically received at the cashier or table before completing checkout.
                      </p>
                    </div>
                  )}

                  {/* Mark Paid & Close Session */}
                  <button
                    onClick={handleProcessCheckout}
                    disabled={isProcessingCheckout}
                    className="w-full bg-[#173D32] hover:bg-[#102A22] text-[#F8F6F0] py-3 rounded-xl font-semibold text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isProcessingCheckout ? 'Verifying...' : 'MARK PAID & CLOSE SESSION'}</span>
                  </button>

                  <button
                    onClick={() => setPrintableReceiptBill(activeBill)}
                    className="w-full bg-stone-100 hover:bg-stone-200 text-stone-800 py-2 rounded-xl font-bold text-xs border border-stone-200 transition flex items-center justify-center gap-1.5"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print Bill Receipt</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-12 text-center border border-stone-200 text-stone-500">
                <Receipt className="w-12 h-12 text-stone-300 mx-auto mb-2" />
                <h3 className="font-black text-stone-800 text-base">
                  No Active Orders for Table {selectedTableForBilling}
                </h3>
                <p className="text-xs text-stone-400 mt-1">
                  This table is currently available. Select another table with active orders from the dropdown above.
                </p>
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: QR CODE GENERATION & PRINT STUDIO */}
        {/* ======================================================== */}
        {activeTab === 'qr' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-black text-stone-900 tracking-tight">
                  Table QR Code Studio & Printing
                </h2>
                <p className="text-xs text-stone-500">
                  Generate secure table QR stand cards with Demo Momos branding, individual print, or bulk sheet
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsBulkPrintMode(!isBulkPrintMode)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                    isBulkPrintMode
                      ? 'bg-brand-red text-white border-brand-red shadow'
                      : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-50'
                  }`}
                >
                  {isBulkPrintMode ? 'Switch to Single Card' : 'Print All Tables (Bulk Sheet)'}
                </button>
              </div>
            </div>

            {isBulkPrintMode ? (
              // Bulk Print All Tables View
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-white p-3 rounded-xl border border-stone-200">
                  <span className="text-xs font-bold text-stone-700">
                    Showing all {tables.length} tables formatted for printing acrylic stand inserts
                  </span>
                  <button
                    onClick={() => window.print()}
                    className="bg-brand-red hover:bg-[#102A22] text-white px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print All QR Cards</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {allTableQrs.map(({ table, qrUrl }) => (
                    <div
                      key={table.id}
                      className="bg-white border border-[#173D32]/30 rounded-2xl p-6 text-center shadow-subtle space-y-3 relative overflow-hidden"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <BrandMark size="sm" showWordmark={false} />
                        <span className="font-display font-semibold text-lg tracking-tight text-[#173D32]">
                          DEMO MOMOS
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-500 font-bold uppercase tracking-wider">
                        Scan • Tap • Feast
                      </p>

                      {/* QR Box */}
                      <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200 w-fit mx-auto shadow-inner">
                        <img src={qrUrl} alt={`QR for Table ${table.tableNumber}`} className="w-40 h-40" />
                      </div>

                      {/* Table Label */}
                      <div className="bg-brand-red text-white py-1 px-4 rounded-full font-black text-base inline-block shadow">
                        TABLE {table.tableNumber}
                      </div>

                      <div className="text-[11px] text-stone-600 font-medium space-y-0.5">
                        <p className="font-bold text-stone-800">SCAN WITH YOUR PHONE CAMERA</p>
                        <p>No app install needed • Fast Table Service</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              // Single Table QR Card View
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                {/* Table Picker */}
                <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-sm space-y-3">
                  <h3 className="font-black text-sm uppercase tracking-wider text-stone-900">
                    Select Table
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {tables.map(t => (
                      <button
                        key={t.id}
                        onClick={() => setSelectedQrTable(t)}
                        className={`p-3 rounded-xl border text-center transition ${
                          selectedQrTable?.id === t.id
                            ? 'border-brand-red bg-[#EAF1EC] text-brand-red font-black ring-2 ring-brand-red/20'
                            : 'border-stone-200 bg-stone-50 text-stone-700 font-bold hover:bg-stone-100'
                        }`}
                      >
                        <span className="block text-sm">{t.label}</span>
                        <span className="text-[10px] text-stone-500 font-normal">{t.section}</span>
                      </button>
                    ))}
                  </div>

                  {selectedQrTable && (
                    <div className="pt-3 border-t border-stone-100 space-y-2 text-xs">
                      <div className="text-stone-600">
                        Target Order URL:{' '}
                        <code className="text-[11px] bg-stone-100 p-1 rounded font-mono text-stone-800 break-all">
                          {buildTableOrderUrl(selectedQrTable.tableNumber, selectedQrTable.securityToken)}
                        </code>
                      </div>
                      <div className="text-stone-600">
                        Security Token:{' '}
                        <span className="font-mono font-bold text-emerald-700">
                          {selectedQrTable.securityToken}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Printable Tent Card Preview */}
                {selectedQrTable && (
                  <div className="space-y-4">
                    <div
                      id="printable-tent-card"
                      className="bg-white border-2 border-[#173D32] rounded-2xl p-8 text-center shadow-soft space-y-4 max-w-sm mx-auto"
                    >
                      {/* Logo & Headline */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-center gap-2.5">
                          <BrandMark showWordmark={false} />
                          <span className="font-display font-semibold text-2xl text-[#173D32] tracking-tight">
                            DEMO MOMOS
                          </span>
                        </div>
                        <p className="text-xs text-[#3B7657] font-semibold uppercase tracking-[0.08em]">
                          Scan to Order · Dine-In
                        </p>
                      </div>

                      {/* Big Table Badge */}
                      <div className="bg-[#173D32] text-[#F8F6F0] py-1.5 px-6 rounded-lg font-display font-semibold text-lg inline-block">
                        TABLE {selectedQrTable.tableNumber}
                      </div>

                      {/* High-Res QR Code */}
                      <div className="p-3 bg-white rounded-2xl border-2 border-stone-200 w-fit mx-auto shadow-inner">
                        {qrDataUrl ? (
                          <img
                            src={qrDataUrl}
                            alt={`Table ${selectedQrTable.tableNumber} QR`}
                            className="w-56 h-56"
                          />
                        ) : (
                          <div className="w-56 h-56 bg-stone-100 flex items-center justify-center text-xs text-stone-400">
                            Rendering QR...
                          </div>
                        )}
                      </div>

                      {/* Instructions */}
                      <div className="space-y-1">
                        <p className="text-sm font-black text-stone-900">
                          SCAN WITH YOUR PHONE CAMERA
                        </p>
                        <p className="text-xs text-stone-600">
                          Browse Menu • Customize • Order Steaming Hot Momos!
                        </p>
                      </div>

                      <div className="pt-2 border-t border-stone-200 text-[10px] text-stone-500 font-medium space-y-0.5">
                        <div>WhatsApp: <strong>+91 {(settings?.whatsapp || '7838956429').replace(/\D/g, '').slice(-10)}</strong></div>
                        <div>Wi-Fi: <strong>{settings?.wifiSsid || 'Demo_Momos_Guest'}</strong> | Pass: <strong>{settings?.wifiPass || 'hotmomos'}</strong></div>
                      </div>
                    </div>

                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => window.print()}
                        className="bg-brand-red hover:bg-[#102A22] text-white px-4 py-2 rounded-xl text-xs font-bold shadow flex items-center gap-1.5"
                      >
                        <Printer className="w-4 h-4" />
                        <span>Print Table Card</span>
                      </button>

                      {qrDataUrl && (
                        <a
                          href={qrDataUrl}
                          download={`DemoMomos_Table_${selectedQrTable.tableNumber}_QR.png`}
                          className="bg-stone-100 hover:bg-stone-200 text-stone-800 px-4 py-2 rounded-xl text-xs font-bold border border-stone-200 flex items-center gap-1.5"
                        >
                          <Download className="w-4 h-4" />
                          <span>Download PNG</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 4: ORDER MANAGEMENT */}
        {/* ======================================================== */}
        {activeTab === 'orders' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-black text-stone-900 tracking-tight">
                  Orders Management & Audit Log
                </h2>
                <p className="text-xs text-stone-500">
                  Complete history of table orders, preparation status, and items
                </p>
              </div>

              <button
                onClick={exportOrdersCsv}
                className="bg-stone-800 hover:bg-stone-900 text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow flex items-center gap-1.5 transition active:scale-95"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Export Orders (CSV)</span>
              </button>
            </div>

            {/* Orders Table */}
            <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-stone-50 text-stone-600 uppercase font-bold text-[10px] border-b border-stone-200">
                    <tr>
                      <th className="py-3 px-3">Order ID</th>
                      <th className="py-3 px-2">Table</th>
                      <th className="py-3 px-2">Round</th>
                      <th className="py-3 px-3">Items Summary</th>
                      <th className="py-3 px-2">Total</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {orders.map(o => (
                      <tr key={o.id} className="hover:bg-stone-50/70">
                        <td className="py-3 px-3 font-mono font-bold text-stone-900">
                          #{o.id}
                        </td>
                        <td className="py-3 px-2 font-black text-stone-900">
                          Table {o.tableNumber}
                        </td>
                        <td className="py-3 px-2 text-stone-600">
                          Round {o.roundNumber || 1}
                        </td>
                        <td className="py-3 px-3 text-stone-700">
                          {o.items.map(it => `${it.quantity}x ${it.name} (${it.customization?.portion || 'Full'})`).join(', ')}
                        </td>
                        <td className="py-3 px-2 font-black text-brand-red">
                          ₹{o.grandTotal}
                        </td>
                        <td className="py-3 px-3">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                            o.status === 'SERVED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : o.status === 'PREPARING'
                              ? 'bg-amber-100 text-amber-800'
                              : o.status === 'CANCELLED'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {o.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right text-stone-400">
                          {new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 5: MENU MANAGEMENT & STOCK TOGGLE */}
        {/* ======================================================== */}
        {activeTab === 'menu' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-black text-stone-900 tracking-tight">
                  Menu Dishes & Live Stock Toggle
                </h2>
                <p className="text-xs text-stone-500">
                  Update dish details, half/full pricing, or mark out-of-stock instantly
                </p>
              </div>

              <button
                onClick={() => {
                  setEditingProduct({
                    name: '',
                    category: 'steamed-momos',
                    price: 99,
                    halfPrice: 59,
                    hasHalfPortion: true,
                    isVeg: true,
                    description: '',
                    image: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=800&q=80',
                    tag: 'Popular',
                    isAvailable: true,
                    pieces: '8 Pcs',
                    spiceLevel: 'Medium'
                  });
                  setIsMenuModalOpen(true);
                }}
                className="bg-brand-red hover:bg-[#102A22] text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow flex items-center gap-1.5 transition active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Dish</span>
              </button>
            </div>

            {/* Products Table */}
            <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-stone-50 text-stone-600 uppercase font-bold text-[10px] border-b border-stone-200">
                    <tr>
                      <th className="py-3 px-3">Dish</th>
                      <th className="py-3 px-2">Category</th>
                      <th className="py-3 px-2">Full Price</th>
                      <th className="py-3 px-2">Half Price</th>
                      <th className="py-3 px-3">Availability</th>
                      <th className="py-3 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {products.map(p => (
                      <tr key={p.id} className="hover:bg-stone-50/70">
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2.5">
                            <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-cover" />
                            <div>
                              <span className="font-bold text-stone-900 block">{p.name}</span>
                              <span className="text-[10px] text-stone-400">{p.pieces}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-2 font-semibold text-stone-600">
                          {p.category}
                        </td>
                        <td className="py-3 px-2 font-black text-stone-900">
                          ₹{p.price}
                        </td>
                        <td className="py-3 px-2 text-stone-600">
                          {p.hasHalfPortion ? `₹${p.halfPrice}` : 'N/A'}
                        </td>
                        <td className="py-3 px-3">
                          <button
                            onClick={() => handleToggleProductStock(p.id)}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-black transition ${
                              p.isAvailable
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                : 'bg-red-100 text-red-800 hover:bg-red-200'
                            }`}
                          >
                            {p.isAvailable ? 'In Stock (Live)' : 'Sold Out'}
                          </button>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => {
                                setEditingProduct(p);
                                setIsMenuModalOpen(true);
                              }}
                              className="p-1 rounded bg-stone-100 hover:bg-stone-200 text-stone-700"
                              title="Edit"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p.id)}
                              className="p-1 rounded bg-[#EAF1EC] hover:bg-red-100 text-red-600"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 6: OFFERS & COUPONS */}
        {/* ======================================================== */}
        {activeTab === 'coupons' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-black text-stone-900 tracking-tight">
                  Discount Coupons & Combos
                </h2>
                <p className="text-xs text-stone-500">
                  Configure promo codes redeemable during table cart checkout
                </p>
              </div>

              <button
                onClick={() => {
                  setEditingCoupon({
                    code: '',
                    discountType: 'percentage',
                    value: 10,
                    minOrder: 199,
                    maxDiscount: 50,
                    description: '',
                    active: true
                  });
                  setIsCouponModalOpen(true);
                }}
                className="bg-brand-red hover:bg-[#102A22] text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow flex items-center gap-1.5 transition active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Create Coupon</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {coupons.map(c => (
                <div key={c.code} className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-black text-base text-brand-red">
                      {c.code}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      c.active ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-500'
                    }`}>
                      {c.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600">{c.description}</p>
                  <div className="text-[11px] text-stone-500 pt-2 border-t border-stone-100">
                    Min Order: ₹{c.minOrder} • Discount: {c.value}{c.discountType === 'percentage' ? '%' : '₹'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 7: REPORTS & ANALYTICS */}
        {/* ======================================================== */}
        {activeTab === 'analytics' && analytics && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h2 className="text-xl font-black text-stone-900 tracking-tight">
                Sales Reports & Restaurant Analytics
              </h2>
              <p className="text-xs text-stone-500">
                Revenue trends, top selling dumplings, and payment collection breakdown
              </p>
            </div>

            {/* Key KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">Total Revenue</span>
                <span className="text-2xl font-black text-emerald-700 mt-1 block">₹{analytics.totalRevenue}</span>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">Total Orders</span>
                <span className="text-2xl font-black text-stone-900 mt-1 block">{analytics.totalOrders}</span>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">UPI Revenue</span>
                <span className="text-2xl font-black text-blue-700 mt-1 block">₹{analytics.paymentBreakdown.upi}</span>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">Cash Collected</span>
                <span className="text-2xl font-black text-amber-700 mt-1 block">₹{analytics.paymentBreakdown.cash}</span>
              </div>
            </div>

            {/* Bestselling Dishes */}
            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm space-y-3">
              <h3 className="font-black text-sm uppercase tracking-wider text-stone-900">
                Top Bestselling Dishes
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {analytics.bestsellers.map((b, idx) => (
                  <div key={b.id} className="p-3 bg-stone-50 rounded-xl border border-stone-200 flex items-center gap-3">
                    <img src={b.image} alt={b.name} className="w-12 h-12 rounded-lg object-cover" />
                    <div>
                      <span className="font-extrabold text-xs text-stone-900 block leading-tight">
                        #{idx + 1} {b.name}
                      </span>
                      <span className="text-[11px] text-stone-500">
                        {b.count} plates sold • ₹{b.revenue}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Printable Thermal Receipt Modal */}
      {printableReceiptBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-2">
              <span className="font-black text-sm">Customer Receipt</span>
              <button
                onClick={() => setPrintableReceiptBill(null)}
                className="text-stone-400 hover:text-stone-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Receipt Content */}
            <div id="thermal-receipt" className="text-center font-mono text-xs space-y-2 border border-dashed border-stone-300 p-4 rounded-xl">
              <div className="font-black text-sm">DEMO MOMOS</div>
              <div className="text-[10px] text-stone-500">
                WhatsApp: +91 {(settings?.whatsapp || '7838956429').replace(/\D/g, '').slice(-10)}
              </div>
              <div className="border-t border-b border-dashed py-1 text-left space-y-0.5">
                <div>Table: <strong>{printableReceiptBill.tableNumber}</strong></div>
                <div>Inv: #{printableReceiptBill.sessionId || 'INV-2026'}</div>
                <div>Date: {new Date().toLocaleString()}</div>
                <div>Payment: {printableReceiptBill.paymentMethod || 'Paid'}</div>
              </div>

              {/* Items */}
              <div className="divide-y divide-dashed text-left py-1">
                {printableReceiptBill.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between py-1 text-[11px]">
                    <span>{it.quantity}x {it.name} ({it.portion})</span>
                    <span>₹{it.totalPrice}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-dashed pt-1 space-y-1 text-right">
                <div>Subtotal: ₹{printableReceiptBill.subtotal}</div>
                {printableReceiptBill.discount > 0 && (
                  <div>Discount: -₹{printableReceiptBill.discount}</div>
                )}
                <div>GST (5%): ₹{printableReceiptBill.tax}</div>
                <div className="font-black text-sm pt-1">
                  TOTAL: ₹{printableReceiptBill.grandTotal}
                </div>
              </div>

              <div className="pt-2 text-[10px] text-stone-500 border-t border-dashed">
                Thank you for trying the Demo Momos ordering system!<br />WhatsApp: 7838956429
              </div>
            </div>

            <button
              onClick={() => window.print()}
              className="w-full bg-brand-red text-white py-2.5 rounded-xl font-black text-xs shadow flex items-center justify-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              <span>Print Thermal Receipt</span>
            </button>
          </div>
        </div>
      )}

      {/* Menu Item Edit / Add Modal */}
      {isMenuModalOpen && editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-black text-sm">
                {editingProduct.id ? 'Edit Dish' : 'Add New Dish'}
              </h3>
              <button
                onClick={() => setIsMenuModalOpen(false)}
                className="text-stone-400 hover:text-stone-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Dish Name</label>
                <input
                  type="text"
                  value={editingProduct.name || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full p-2 border rounded-lg"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold block mb-1">Full Plate Price (₹)</label>
                  <input
                    type="number"
                    value={editingProduct.price || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                    className="w-full p-2 border rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">Half Plate Price (₹)</label>
                  <input
                    type="number"
                    value={editingProduct.halfPrice || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, halfPrice: Number(e.target.value) })}
                    className="w-full p-2 border rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">Category</label>
                <select
                  value={editingProduct.category || 'steamed-momos'}
                  onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                  className="w-full p-2 border rounded-lg"
                >
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold block mb-1">Photo Image URL</label>
                <input
                  type="url"
                  value={editingProduct.image || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                  className="w-full p-2 border rounded-lg"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Description</label>
                <textarea
                  value={editingProduct.description || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="w-full p-2 border rounded-lg"
                  rows={2}
                />
              </div>

              <div className="flex items-center gap-4 pt-1">
                <label className="flex items-center gap-1.5 font-bold">
                  <input
                    type="checkbox"
                    checked={editingProduct.isVeg ?? true}
                    onChange={(e) => setEditingProduct({ ...editingProduct, isVeg: e.target.checked })}
                  />
                  <span>Pure Veg</span>
                </label>

                <label className="flex items-center gap-1.5 font-bold">
                  <input
                    type="checkbox"
                    checked={editingProduct.hasHalfPortion ?? true}
                    onChange={(e) => setEditingProduct({ ...editingProduct, hasHalfPortion: e.target.checked })}
                  />
                  <span>Allow Half Plate</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full bg-brand-red text-white py-2.5 rounded-xl font-bold text-xs shadow mt-2"
              >
                Save Dish to Menu
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Table Edit / Add Modal */}
      {isTableModalOpen && editingTable && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-black text-sm">
                {editingTable.id ? 'Edit Table' : 'Add New Table'}
              </h3>
              <button
                onClick={() => setIsTableModalOpen(false)}
                className="text-stone-400 hover:text-stone-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTable} className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Table Number (e.g. 11)</label>
                <input
                  type="text"
                  value={editingTable.tableNumber || ''}
                  onChange={(e) => setEditingTable({ ...editingTable, tableNumber: e.target.value })}
                  className="w-full p-2 border rounded-lg font-bold"
                  required
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Label (e.g. Table 11)</label>
                <input
                  type="text"
                  value={editingTable.label || ''}
                  onChange={(e) => setEditingTable({ ...editingTable, label: e.target.value })}
                  className="w-full p-2 border rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Capacity (Seats)</label>
                <input
                  type="number"
                  value={editingTable.capacity || 4}
                  onChange={(e) => setEditingTable({ ...editingTable, capacity: Number(e.target.value) })}
                  className="w-full p-2 border rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Section</label>
                <input
                  type="text"
                  value={editingTable.section || 'Main Area'}
                  onChange={(e) => setEditingTable({ ...editingTable, section: e.target.value })}
                  className="w-full p-2 border rounded-lg"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-brand-red text-white py-2 rounded-xl font-bold shadow mt-2"
              >
                Save Table
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Coupon Modal */}
      {isCouponModalOpen && editingCoupon && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-black text-sm">Create Coupon</h3>
              <button
                onClick={() => setIsCouponModalOpen(false)}
                className="text-stone-400 hover:text-stone-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCoupon} className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Coupon Code (Uppercase)</label>
                <input
                  type="text"
                  value={editingCoupon.code || ''}
                  onChange={(e) => setEditingCoupon({ ...editingCoupon, code: e.target.value.toUpperCase() })}
                  className="w-full p-2 border rounded-lg font-mono font-bold"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold block mb-1">Discount Value</label>
                  <input
                    type="number"
                    value={editingCoupon.value || 10}
                    onChange={(e) => setEditingCoupon({ ...editingCoupon, value: Number(e.target.value) })}
                    className="w-full p-2 border rounded-lg font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">Min Order (₹)</label>
                  <input
                    type="number"
                    value={editingCoupon.minOrder || 199}
                    onChange={(e) => setEditingCoupon({ ...editingCoupon, minOrder: Number(e.target.value) })}
                    className="w-full p-2 border rounded-lg"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="font-bold block mb-1">Description</label>
                <input
                  type="text"
                  value={editingCoupon.description || ''}
                  onChange={(e) => setEditingCoupon({ ...editingCoupon, description: e.target.value })}
                  className="w-full p-2 border rounded-lg"
                  placeholder="e.g. 10% OFF on table orders above ₹199"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-brand-red text-white py-2 rounded-xl font-bold shadow"
              >
                Save Coupon
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
