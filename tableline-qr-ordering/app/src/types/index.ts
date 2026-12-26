export type OrderStatus = 'NEW ORDER' | 'ACCEPTED' | 'PREPARING' | 'READY' | 'SERVED' | 'CANCELLED';
export type TableStatus = 'available' | 'occupied' | 'billing';
export type SpiceLevel = 'Mild' | 'Medium' | 'Extra Spicy 🔥';
export type PortionType = 'Full' | 'Half';

export interface ProductAddon {
  id: string;
  name: string;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  halfPrice?: number | null;
  hasHalfPortion?: boolean;
  isVeg: boolean;
  description: string;
  image: string;
  rating: number;
  ratingCount: number;
  tag?: string;
  isAvailable: boolean;
  pieces?: string;
  spiceLevel?: string;
  prepTime?: string;
}

export interface Category {
  id: string;
  name: string;
  icon?: string;
  description?: string;
  order: number;
}

export interface RestaurantTable {
  id: string;
  tableNumber: string;
  label: string;
  capacity: number;
  section?: string;
  status: TableStatus;
  securityToken: string;
  activeSessionId?: string | null;
  currentTotal?: number;
  ordersCount?: number;
  isActive: boolean;
}

export interface OrderCustomization {
  portion: PortionType;
  portionPriceAddon: number;
  spiceLevel: SpiceLevel;
  addons: ProductAddon[];
  specialInstructions?: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  name: string;
  basePrice: number;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  isVeg: boolean;
  image: string;
  customization: OrderCustomization;
}

export interface Order {
  id: string;
  tableNumber: string;
  tableId?: string;
  sessionId: string;
  roundNumber: number;
  customerName?: string;
  customerPhone?: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  tax: number;
  grandTotal: number;
  status: OrderStatus;
  kdsStatus: OrderStatus;
  createdAt: string;
  acceptedAt?: string;
  preparingAt?: string;
  readyAt?: string;
  servedAt?: string;
  cancelReason?: string;
  notes?: string;
  elapsedMinutes?: number;
  isDelayed?: boolean;
}

export interface WaiterCall {
  id: string;
  tableNumber: string;
  type: 'call' | 'water' | 'bill' | 'chutney';
  message: string;
  timestamp: string;
  resolved: boolean;
}

export interface TableSession {
  id: string;
  tableId?: string;
  tableNumber: string;
  securityToken: string;
  customerName?: string;
  customerPhone?: string;
  startTime: string;
  endTime?: string;
  status: 'active' | 'billing' | 'completed' | 'cancelled';
  orderIds: string[];
  subtotal: number;
  tax: number;
  discount: number;
  couponCode?: string;
  grandTotal: number;
  paymentStatus: 'Pending' | 'Paid';
  paymentMethod?: 'Cash' | 'UPI' | 'Card';
  paymentReference?: string;
  invoiceNumber?: string;
  paidAmount?: number;
  waiterCalls?: WaiterCall[];
}

export interface ConsolidatedBillItem {
  name: string;
  portion: string;
  spiceLevel?: string;
  addons: ProductAddon[];
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  isVeg: boolean;
  image: string;
}

export interface TableBill {
  sessionId: string;
  tableNumber: string;
  customerName: string;
  customerPhone: string;
  startTime: string;
  roundCount: number;
  items: ConsolidatedBillItem[];
  subtotal: number;
  discount: number;
  couponCode: string;
  taxRate: number;
  tax: number;
  grandTotal: number;
  paymentStatus: 'Pending' | 'Paid';
  paymentMethod?: string | null;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'flat';
  value: number;
  minOrder: number;
  maxDiscount?: number;
  description: string;
  active: boolean;
}

export interface Settings {
  brandName: string;
  tagline?: string;
  headline?: string;
  subtitle?: string;
  phone: string;
  whatsapp: string;
  email: string;
  address?: string;
  upiId?: string;
  gstin?: string;
  openingHours: string;
  isOpenNow: boolean;
  taxRate: number;
  adminUsername?: string;
  adminPassword?: string;
  wifiSsid?: string;
  wifiPass?: string;
}

export interface AdminAnalytics {
  totalOrders: number;
  activeTables: number;
  totalTables: number;
  totalRevenue: number;
  bestsellers: {
    id: string;
    name: string;
    count: number;
    revenue: number;
    image: string;
    isVeg: boolean;
  }[];
  categorySales: Record<string, number>;
  paymentBreakdown: {
    cash: number;
    upi: number;
  };
  recentSessions: TableSession[];
}
