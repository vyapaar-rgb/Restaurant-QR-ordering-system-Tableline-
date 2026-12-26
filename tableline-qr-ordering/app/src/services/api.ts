import {
  Product,
  Category,
  RestaurantTable,
  Order,
  TableSession,
  TableBill,
  Coupon,
  Settings,
  AdminAnalytics,
  WaiterCall,
  OrderStatus
} from '../types';

const API_BASE = '/api';

async function fetchJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || data.message || `Request failed with status ${response.status}`);
  }

  return data as T;
}

export const api = {
  // Bootstrap
  async getInitialData(): Promise<{
    settings: Settings;
    tables: RestaurantTable[];
    categories: Category[];
    products: Product[];
    coupons: Coupon[];
  }> {
    return fetchJson('/initial-data');
  },

  // Table Identification & Security
  async validateTable(tableNumber: string, token?: string): Promise<{
    valid: boolean;
    tampered?: boolean;
    table?: RestaurantTable;
    activeSession?: TableSession | null;
    error?: string;
  }> {
    const query = token ? `?token=${encodeURIComponent(token)}` : '';
    return fetchJson(`/tables/${tableNumber}/validate${query}`);
  },

  // Tables Management
  async getTables(): Promise<RestaurantTable[]> {
    return fetchJson('/tables');
  },

  async createTable(data: Partial<RestaurantTable>): Promise<{ success: boolean; table: RestaurantTable }> {
    return fetchJson('/tables', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  async updateTable(id: string, data: Partial<RestaurantTable>): Promise<{ success: boolean; table: RestaurantTable }> {
    return fetchJson(`/tables/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },

  async deleteTable(id: string): Promise<{ success: boolean; table: RestaurantTable }> {
    return fetchJson(`/tables/${id}`, {
      method: 'DELETE'
    });
  },

  async regenerateTableToken(id: string): Promise<{ success: boolean; table: RestaurantTable }> {
    return fetchJson(`/tables/${id}/regenerate-token`, {
      method: 'POST'
    });
  },

  async resetTable(tableNumber: string): Promise<{ success: boolean; message: string }> {
    return fetchJson(`/tables/${tableNumber}/reset`, {
      method: 'POST'
    });
  },

  // Table Sessions & Master Billing
  async getTableSession(tableNumber: string): Promise<{
    hasActiveSession: boolean;
    session?: TableSession;
    orders: Order[];
    bill?: TableBill | null;
  }> {
    return fetchJson(`/tables/${tableNumber}/session`);
  },

  async checkoutTable(
    tableNumber: string,
    data: {
      paymentMethod: 'Cash' | 'UPI' | 'Card';
      paymentReference?: string;
      paidAmount?: number;
    }
  ): Promise<{
    success: boolean;
    invoiceNumber: string;
    tableNumber: string;
    paidAmount: number;
    paymentMethod: string;
    message: string;
  }> {
    return fetchJson(`/tables/${tableNumber}/checkout`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  // Orders
  async placeOrder(orderData: {
    tableNumber: string;
    securityToken?: string;
    customerName?: string;
    customerPhone?: string;
    items: any[];
    discount?: number;
    couponCode?: string;
    notes?: string;
  }): Promise<{
    success: boolean;
    order: Order;
    sessionId: string;
    roundNumber: number;
    tableNumber: string;
    message: string;
  }> {
    return fetchJson('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData)
    });
  },

  async getOrders(params?: { table?: string; sessionId?: string; status?: string }): Promise<Order[]> {
    const searchParams = new URLSearchParams();
    if (params?.table) searchParams.set('table', params.table);
    if (params?.sessionId) searchParams.set('sessionId', params.sessionId);
    if (params?.status) searchParams.set('status', params.status);

    const query = searchParams.toString() ? `?${searchParams.toString()}` : '';
    return fetchJson(`/orders${query}`);
  },

  // KDS (Kitchen Display System)
  async getKdsOrders(): Promise<{
    tickets: Order[];
    totalActive: number;
    newCount: number;
    preparingCount: number;
    readyCount: number;
  }> {
    return fetchJson('/kds/orders');
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<{ success: boolean; order: Order }> {
    return fetchJson(`/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
  },

  async cancelOrder(orderId: string, reason: string): Promise<{ success: boolean; order: Order }> {
    return fetchJson(`/orders/${orderId}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason })
    });
  },

  // Waiter Assistance
  async callWaiter(
    tableNumber: string,
    data: { type: 'call' | 'water' | 'bill' | 'chutney'; message?: string }
  ): Promise<{ success: boolean; call: WaiterCall }> {
    return fetchJson(`/tables/${tableNumber}/call-waiter`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  async getWaiterCalls(unresolvedOnly = true): Promise<WaiterCall[]> {
    return fetchJson(`/waiter-calls?unresolved=${unresolvedOnly}`);
  },

  async resolveWaiterCall(callId: string): Promise<{ success: boolean }> {
    return fetchJson(`/waiter-calls/${callId}/resolve`, {
      method: 'PATCH'
    });
  },

  // Products
  async getProducts(params?: { category?: string; search?: string; veg?: boolean }): Promise<Product[]> {
    const searchParams = new URLSearchParams();
    if (params?.category) searchParams.set('category', params.category);
    if (params?.search) searchParams.set('search', params.search);
    if (params?.veg !== undefined) searchParams.set('veg', String(params.veg));

    const query = searchParams.toString() ? `?${searchParams.toString()}` : '';
    return fetchJson(`/products${query}`);
  },

  async createProduct(data: Partial<Product>): Promise<{ success: boolean; product: Product }> {
    return fetchJson('/products', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  async updateProduct(id: string, data: Partial<Product>): Promise<{ success: boolean; product: Product }> {
    return fetchJson(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },

  async deleteProduct(id: string): Promise<{ success: boolean; product: Product }> {
    return fetchJson(`/products/${id}`, {
      method: 'DELETE'
    });
  },

  async toggleProductAvailability(id: string): Promise<{ success: boolean; isAvailable: boolean; product: Product }> {
    return fetchJson(`/products/${id}/toggle-availability`, {
      method: 'PATCH'
    });
  },

  // Categories
  async getCategories(): Promise<Category[]> {
    return fetchJson('/categories');
  },

  // Coupons
  async getCoupons(): Promise<Coupon[]> {
    return fetchJson('/coupons');
  },

  async createCoupon(data: Partial<Coupon>): Promise<{ success: boolean; coupon: Coupon }> {
    return fetchJson('/coupons', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  async validateCoupon(code: string, subtotal: number): Promise<{
    valid: boolean;
    coupon: Coupon;
    discountAmount: number;
  }> {
    return fetchJson('/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code, subtotal })
    });
  },

  // Admin
  async adminLogin(username: string, password: string): Promise<{
    success: boolean;
    token: string;
    user: { username: string; role: string };
  }> {
    return fetchJson('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
  },

  async getAdminAnalytics(): Promise<AdminAnalytics> {
    return fetchJson('/admin/analytics');
  }
};
