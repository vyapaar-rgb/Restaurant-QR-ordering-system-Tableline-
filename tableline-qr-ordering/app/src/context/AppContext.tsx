import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  Product,
  Category,
  RestaurantTable,
  Order,
  TableSession,
  TableBill,
  Coupon,
  Settings,
  WaiterCall,
  OrderCustomization
} from '../types';
import { api } from '../services/api';
import { soundManager } from '../utils/sound';

export interface CartItem {
  cartItemId: string;
  product: Product;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  customization: OrderCustomization;
}

interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
}

interface AppContextType {
  // Navigation
  currentView: 'home' | 'customer' | 'kds' | 'admin';
  setCurrentView: (view: 'home' | 'customer' | 'kds' | 'admin') => void;

  // Table Identification
  tableNumber: string;
  securityToken: string;
  currentTable: RestaurantTable | null;
  isTableValidated: boolean;
  tableValidationError: string | null;
  switchTable: (tableNumber: string, token?: string) => Promise<void>;

  // Customer Session & Orders
  activeTableSession: TableSession | null;
  sessionOrders: Order[];
  sessionBill: TableBill | null;
  refreshSessionData: () => Promise<void>;

  // Menu & Store Data
  products: Product[];
  categories: Category[];
  coupons: Coupon[];
  settings: Settings | null;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isVegOnly: boolean;
  setIsVegOnly: (veg: boolean) => void;

  // Cart
  cart: CartItem[];
  addToCart: (product: Product, quantity: number, customization: OrderCustomization) => void;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  appliedCoupon: Coupon | null;
  couponDiscount: number;
  applyCouponCode: (code: string) => Promise<boolean>;
  removeCouponCode: () => void;
  cartSubtotal: number;
  cartTax: number;
  cartGrandTotal: number;
  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;

  // Order Placement
  placeOrder: (notes?: string, customerName?: string, customerPhone?: string) => Promise<Order>;
  isTrackingOpen: boolean;
  setIsTrackingOpen: (open: boolean) => void;
  isWaiterModalOpen: boolean;
  setIsWaiterModalOpen: (open: boolean) => void;
  requestWaiterService: (type: 'call' | 'water' | 'bill' | 'chutney') => Promise<void>;

  // Admin Auth
  adminToken: string | null;
  isAdminLoggedIn: boolean;
  loginAdmin: (user: string, pass: string) => Promise<boolean>;
  logoutAdmin: () => void;

  // Notifications
  toasts: ToastMessage[];
  showToast: (type: 'success' | 'error' | 'info' | 'warning', title: string, message?: string) => void;
  removeToast: (id: string) => void;
  refreshAllData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Navigation: home | customer | kds | admin
  const [currentView, setCurrentView] = useState<'home' | 'customer' | 'kds' | 'admin'>('home');

  // URL Table Detection
  const [tableNumber, setTableNumber] = useState<string>('01');
  const [securityToken, setSecurityToken] = useState<string>('');
  const [currentTable, setCurrentTable] = useState<RestaurantTable | null>(null);
  const [isTableValidated, setIsTableValidated] = useState<boolean>(false);
  const [tableValidationError, setTableValidationError] = useState<string | null>(null);

  // Dine-In Session & Orders
  const [activeTableSession, setActiveTableSession] = useState<TableSession | null>(null);
  const [sessionOrders, setSessionOrders] = useState<Order[]>([]);
  const [sessionBill, setSessionBill] = useState<TableBill | null>(null);

  // Store data
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isVegOnly, setIsVegOnly] = useState<boolean>(false);

  // Cart
  const [cart, setCart] = useState<CartItem[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponDiscount, setCouponDiscount] = useState<number>(0);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState<boolean>(false);

  // Modals
  const [isTrackingOpen, setIsTrackingOpen] = useState<boolean>(false);
  const [isWaiterModalOpen, setIsWaiterModalOpen] = useState<boolean>(false);

  // Admin
  const [adminToken, setAdminToken] = useState<string | null>(() => localStorage.getItem('mm_admin_token'));

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((type: 'success' | 'error' | 'info' | 'warning', title: string, message?: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts(prev => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // 1. Initial URL inspection & Bootstrap
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlTable = params.get('table');
    const urlToken = params.get('token');
    const urlView = params.get('view');

    if (urlView === 'kds' || urlView === 'admin' || urlView === 'customer') {
      setCurrentView(urlView);
    } else if (urlTable) {
      setCurrentView('customer');
    }

    if (urlTable) {
      const cleanNum = urlTable.padStart(2, '0');
      setTableNumber(cleanNum);
      if (urlToken) {
        setSecurityToken(urlToken);
      }
    }
  }, []);

  // 2. Fetch Initial Bootstrap Data
  const refreshAllData = useCallback(async () => {
    try {
      const data = await api.getInitialData();
      setSettings(data.settings);
      setCategories(data.categories || []);
      setProducts(data.products || []);
      setCoupons(data.coupons || []);
    } catch (err) {
      console.error('Failed to load initial data:', err);
    }
  }, []);

  useEffect(() => {
    refreshAllData();
  }, [refreshAllData]);

  // 3. Table Security Validation
  const validateCurrentTable = useCallback(async (tNum: string, token: string) => {
    try {
      const cleanNum = tNum.padStart(2, '0');
      const res = await api.validateTable(cleanNum, token);

      if (res.valid && res.table) {
        setIsTableValidated(true);
        setTableValidationError(null);
        setCurrentTable(res.table);
        setSecurityToken(res.table.securityToken);
      } else {
        setIsTableValidated(false);
        setTableValidationError(res.error || 'Invalid or untrusted table QR token');
      }
    } catch (err: any) {
      setIsTableValidated(false);
      setTableValidationError(err.message || 'Error verifying table code.');
    }
  }, []);

  // When tableNumber or securityToken changes, validate (only on customer view or when a token is present)
  useEffect(() => {
    if (tableNumber && (currentView === 'customer' || Boolean(securityToken))) {
      validateCurrentTable(tableNumber, securityToken);
    }
  }, [tableNumber, securityToken, currentView, validateCurrentTable]);

  // 4. Fetch Table Session & Orders
  const refreshSessionData = useCallback(async () => {
    if (!tableNumber) return;
    try {
      const cleanNum = tableNumber.padStart(2, '0');
      const data = await api.getTableSession(cleanNum);

      if (data.hasActiveSession && data.session) {
        setActiveTableSession(data.session);
        setSessionOrders(data.orders || []);
        setSessionBill(data.bill || null);
      } else {
        setActiveTableSession(null);
        setSessionOrders([]);
        setSessionBill(null);
      }
    } catch (err) {
      console.error('Error fetching table session:', err);
    }
  }, [tableNumber]);

  useEffect(() => {
    refreshSessionData();
  }, [refreshSessionData]);

  // 5. Polling for real-time updates (Order ready chime, status progression)
  useEffect(() => {
    const interval = setInterval(async () => {
      if (currentView === 'customer' && tableNumber) {
        const cleanNum = tableNumber.padStart(2, '0');
        try {
          const data = await api.getTableSession(cleanNum);
          if (data.hasActiveSession && data.session) {
            // Check if any order newly marked READY
            const prevOrders = sessionOrders;
            const newOrders = data.orders || [];

            newOrders.forEach(no => {
              const po = prevOrders.find(o => o.id === no.id);
              if (po && po.status !== 'READY' && no.status === 'READY') {
                soundManager.playOrderReady();
                showToast('success', `Order #${no.id} is ready`, 'Our server is bringing your order to Table ' + cleanNum);
              }
            });

            setActiveTableSession(data.session);
            setSessionOrders(newOrders);
            setSessionBill(data.bill || null);
          }
        } catch (e) {
          // ignore background poll error
        }
      }
    }, 3500);

    return () => clearInterval(interval);
  }, [currentView, tableNumber, sessionOrders, showToast]);

  // 6. Switch Table (e.g. from demo switcher or QR scan)
  const switchTable = async (newTableNum: string, newToken?: string) => {
    const cleanNum = newTableNum.padStart(2, '0');
    setTableNumber(cleanNum);

    // If no token provided, get it from tables list
    let tokenToUse = newToken;
    if (!tokenToUse) {
      try {
        const allTables = await api.getTables();
        const found = allTables.find(t => t.tableNumber.padStart(2, '0') === cleanNum);
        if (found) {
          tokenToUse = found.securityToken;
        }
      } catch (e) {
        // quiet
      }
    }

    if (tokenToUse) {
      setSecurityToken(tokenToUse);
      // update browser URL cleanly without reload
      const url = new URL(window.location.href);
      url.searchParams.set('table', cleanNum);
      url.searchParams.set('token', tokenToUse);
      window.history.pushState({}, '', url.toString());
      await validateCurrentTable(cleanNum, tokenToUse);
    }
  };

  // 7. Cart Calculations
  const addToCart = (product: Product, quantity: number, customization: OrderCustomization) => {
    soundManager.playPop();

    // calculate unit price: base price + portionPriceAddon + sum of addons
    let base = product.price;
    if (customization.portion === 'Half' && product.halfPrice) {
      base = product.halfPrice;
    }
    const addonTotal = customization.addons.reduce((sum, a) => sum + a.price, 0);
    const unitPrice = base + customization.portionPriceAddon + addonTotal;

    const cartItemId = `${product.id}-${customization.portion}-${customization.spiceLevel}-${customization.addons.map(a => a.id).sort().join('-')}-${customization.specialInstructions || ''}`;

    setCart(prev => {
      const existingIndex = prev.findIndex(item => item.cartItemId === cartItemId);
      if (existingIndex !== -1) {
        const updated = [...prev];
        const newQty = updated[existingIndex].quantity + quantity;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQty,
          totalPrice: newQty * unitPrice
        };
        return updated;
      } else {
        return [
          ...prev,
          {
            cartItemId,
            product,
            quantity,
            unitPrice,
            totalPrice: quantity * unitPrice,
            customization
          }
        ];
      }
    });

    showToast('success', `Added ${quantity}x ${product.name}`, `${customization.portion} Plate • ${customization.spiceLevel}`);
  };

  const updateCartQuantity = (cartItemId: string, delta: number) => {
    soundManager.playPop();
    setCart(prev => {
      return prev
        .map(item => {
          if (item.cartItemId === cartItemId) {
            const newQty = item.quantity + delta;
            if (newQty <= 0) return null;
            return {
              ...item,
              quantity: newQty,
              totalPrice: newQty * item.unitPrice
            };
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const removeFromCart = (cartItemId: string) => {
    soundManager.playPop();
    setCart(prev => prev.filter(item => item.cartItemId !== cartItemId));
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
    setCouponDiscount(0);
  };

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.totalPrice, 0);
  }, [cart]);

  const applyCouponCode = async (code: string): Promise<boolean> => {
    try {
      const res = await api.validateCoupon(code, cartSubtotal);
      if (res.valid) {
        setAppliedCoupon(res.coupon);
        setCouponDiscount(res.discountAmount);
        showToast('success', `Coupon ${code} Applied!`, `You saved ₹${res.discountAmount}`);
        return true;
      }
      return false;
    } catch (err: any) {
      showToast('error', 'Coupon Error', err.message);
      return false;
    }
  };

  const removeCouponCode = () => {
    setAppliedCoupon(null);
    setCouponDiscount(0);
    showToast('info', 'Coupon Removed');
  };

  const cartTax = useMemo(() => {
    const taxRate = settings?.taxRate || 5;
    return Math.round((cartSubtotal - couponDiscount) * (taxRate / 100));
  }, [cartSubtotal, couponDiscount, settings]);

  const cartGrandTotal = useMemo(() => {
    return Math.max(0, cartSubtotal - couponDiscount + cartTax);
  }, [cartSubtotal, couponDiscount, cartTax]);

  // 8. Place Order (Send to KDS & Admin)
  const placeOrder = async (notes?: string, customerName?: string, customerPhone?: string): Promise<Order> => {
    if (cart.length === 0) {
      throw new Error('Your cart is empty. Please select dishes.');
    }

    const payload = {
      tableNumber,
      securityToken,
      customerName: customerName || activeTableSession?.customerName || 'Dine-In Guest',
      customerPhone: customerPhone || activeTableSession?.customerPhone || '',
      items: cart.map(item => ({
        productId: item.product.id,
        name: item.product.name,
        basePrice: item.product.price,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        isVeg: item.product.isVeg,
        image: item.product.image,
        customization: item.customization
      })),
      discount: couponDiscount,
      couponCode: appliedCoupon?.code,
      notes
    };

    const res = await api.placeOrder(payload);

    if (res.success && res.order) {
      clearCart();
      setIsCartDrawerOpen(false);
      setIsTrackingOpen(true);
      await refreshSessionData();
      showToast('success', `Order #${res.order.id} placed`, `Round ${res.roundNumber} has been sent to the kitchen.`);
      return res.order;
    } else {
      throw new Error(res.message || 'Failed to place order.');
    }
  };

  // 9. Request Waiter Assistance
  const requestWaiterService = async (type: 'call' | 'water' | 'bill' | 'chutney') => {
    soundManager.playWaiterBell();
    const typeLabels = {
      call: 'Waiter Assistance',
      water: 'Drinking Water',
      bill: 'Table Bill / Check',
      chutney: 'Extra Fiery Chutney'
    };

    try {
      await api.callWaiter(tableNumber, {
        type,
        message: `Table ${tableNumber} requested ${typeLabels[type]}`
      });
      setIsWaiterModalOpen(false);
      showToast('info', 'Assistance request sent', `Our staff has been notified for Table ${tableNumber} (${typeLabels[type]}).`);
    } catch (err: any) {
      showToast('error', 'Request failed', err.message);
    }
  };

  // 10. Admin Auth
  const loginAdmin = async (user: string, pass: string): Promise<boolean> => {
    try {
      const res = await api.adminLogin(user, pass);
      if (res.success && res.token) {
        setAdminToken(res.token);
        localStorage.setItem('mm_admin_token', res.token);
        showToast('success', 'Admin Logged In', `Welcome back, ${user}!`);
        return true;
      }
      return false;
    } catch (err: any) {
      showToast('error', 'Login Failed', err.message);
      return false;
    }
  };

  const logoutAdmin = () => {
    setAdminToken(null);
    localStorage.removeItem('mm_admin_token');
    showToast('info', 'Admin Logged Out');
  };

  const value = {
    currentView,
    setCurrentView,
    tableNumber,
    securityToken,
    currentTable,
    isTableValidated,
    tableValidationError,
    switchTable,
    activeTableSession,
    sessionOrders,
    sessionBill,
    refreshSessionData,
    products,
    categories,
    coupons,
    settings,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    isVegOnly,
    setIsVegOnly,
    cart,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    appliedCoupon,
    couponDiscount,
    applyCouponCode,
    removeCouponCode,
    cartSubtotal,
    cartTax,
    cartGrandTotal,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    placeOrder,
    isTrackingOpen,
    setIsTrackingOpen,
    isWaiterModalOpen,
    setIsWaiterModalOpen,
    requestWaiterService,
    adminToken,
    isAdminLoggedIn: Boolean(adminToken),
    loginAdmin,
    logoutAdmin,
    toasts,
    showToast,
    removeToast,
    refreshAllData
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
