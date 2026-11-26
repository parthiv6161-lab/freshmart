export type PaymentStatus =
  | "pending"
  | "received"
  | "approved"
  | "rejected";

export type OrderStatus =
  | "new"
  | "confirmed"
  | "processing"
  | "ready"
  | "delivered"
  | "cancelled";

export type PaymentMethod = "upi" | "card" | "cod" | "cash";

export interface PricingSettings {
  storeName: string;
  deliveryCharge: number;
  freeDeliveryThreshold: number;
}

export interface OrderItemRecord {
  id: number;
  productId: string;
  name: string;
  unit: string;
  image: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface CustomerOrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  subtotal: number;
  savings: number;
  deliveryCharge: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  notes: string | null;
  items: OrderItemRecord[];
}

export interface AdminOrderRecord extends CustomerOrderRecord {
  email: string | null;
  updatedAt: string;
  customerId: string;
  payment: {
    id: number;
    status: PaymentStatus;
    amount: number;
    gatewayReference: string | null;
    verificationNote: string | null;
    receivedAt: string | null;
    approvedAt: string | null;
    rejectedAt: string | null;
    receivedBy: string | null;
    approvedBy: string | null;
    rejectedBy: string | null;
  } | null;
  paymentHistory: Array<{
    id: number;
    fromStatus: PaymentStatus | null;
    toStatus: PaymentStatus;
    action: string;
    adminIdentity: string | null;
    note: string | null;
    createdAt: string;
  }>;
  orderHistory: Array<{
    id: number;
    fromStatus: OrderStatus | null;
    toStatus: OrderStatus;
    adminIdentity: string | null;
    note: string | null;
    createdAt: string;
  }>;
  adminNotes: Array<{
    id: number;
    note: string;
    adminIdentity: string | null;
    createdAt: string;
  }>;
}

export interface OrderListRow {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  createdAt: string;
  itemCount: number;
}

export interface DashboardStats {
  totalOrders: number;
  pendingOrders: number;
  paymentPending: number;
  paymentApproved: number;
  completedOrders: number;
  totalSales: number;
  todayOrders: number;
}

export interface CustomerRow {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  address: string;
  createdAt: string;
  orderCount: number;
  totalSpent: number;
}

export interface ProductRow {
  id: string;
  name: string;
  category: string;
  price: number;
  discount: number;
  image: string | null;
  active: number;
  unit: string;
  description: string;
  shape: string;
  color: string;
  accent: string;
  badge: string | null;
}

export interface AdminSession {
  tokenHash: string;
  adminIdentity: string;
  createdAt: string;
  expiresAt: string;
}
