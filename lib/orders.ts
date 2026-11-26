import { getDb, hashValue } from "@/lib/db";
import type {
  AdminOrderRecord,
  AdminSession,
  CustomerOrderRecord,
  DashboardStats,
  OrderItemRecord,
  OrderListRow,
  OrderStatus,
  PaymentStatus,
} from "@/lib/types";

type OrderBaseRow = {
  id: string;
  customer_id: string;
  customer_name: string;
  phone: string;
  email: string | null;
  address: string;
  subtotal: number;
  savings: number;
  delivery_charge: number;
  total: number;
  payment_method: CustomerOrderRecord["paymentMethod"];
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  notes: string | null;
  access_token_hash: string;
  created_at: string;
  updated_at: string;
};

function getOrderBase(id: string): OrderBaseRow | null {
  const row = getDb()
    .prepare(
      `SELECT o.*, c.name AS customer_name, c.phone, c.email, c.address
       FROM orders o
       JOIN customers c ON c.id = o.customer_id
       WHERE o.id = ?`,
    )
    .get(id) as OrderBaseRow | undefined;
  return row ?? null;
}

function getItems(orderId: string): OrderItemRecord[] {
  const rows = getDb()
    .prepare(
      `SELECT id, product_id, name, unit, image, quantity, unit_price, line_total
       FROM order_items WHERE order_id = ? ORDER BY id ASC`,
    )
    .all(orderId) as Array<{
    id: number;
    product_id: string;
    name: string;
    unit: string;
    image: string | null;
    quantity: number;
    unit_price: number;
    line_total: number;
  }>;
  return rows.map((row) => ({
    id: row.id,
    productId: row.product_id,
    name: row.name,
    unit: row.unit,
    image: row.image,
    quantity: row.quantity,
    unitPrice: row.unit_price,
    lineTotal: row.line_total,
  }));
}

function toCustomerOrder(row: OrderBaseRow): CustomerOrderRecord {
  return {
    id: row.id,
    createdAt: row.created_at,
    customerName: row.customer_name,
    phone: row.phone,
    address: row.address,
    subtotal: row.subtotal,
    savings: row.savings,
    deliveryCharge: row.delivery_charge,
    total: row.total,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    orderStatus: row.order_status,
    notes: row.notes,
    items: getItems(row.id),
  };
}

export function getCustomerOrderById(
  id: string,
  accessToken: string,
): CustomerOrderRecord | null {
  const row = getOrderBase(id);
  if (!row || !accessToken) return null;
  const expected = Buffer.from(row.access_token_hash, "utf8");
  const actual = Buffer.from(hashValue(accessToken), "utf8");
  if (expected.length !== actual.length || !expected.equals(actual)) return null;
  return toCustomerOrder(row);
}

export function getCustomerOrderByPhone(
  id: string,
  phone: string,
): CustomerOrderRecord | null {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10) return null;
  const row = getOrderBase(id);
  if (!row || row.phone.replace(/\D/g, "") !== digits) return null;
  return toCustomerOrder(row);
}

export function getAdminOrderById(id: string): AdminOrderRecord | null {
  const row = getOrderBase(id);
  if (!row) return null;
  const db = getDb();
  const payment = db
    .prepare(
      `SELECT id, status, amount, gateway_reference, verification_note,
              received_at, approved_at, rejected_at,
              received_by, approved_by, rejected_by
       FROM payments WHERE order_id = ?`,
    )
    .get(id) as
    | {
        id: number;
        status: PaymentStatus;
        amount: number;
        gateway_reference: string | null;
        verification_note: string | null;
        received_at: string | null;
        approved_at: string | null;
        rejected_at: string | null;
        received_by: string | null;
        approved_by: string | null;
        rejected_by: string | null;
      }
    | undefined;

  const paymentRows = db
    .prepare(
      `SELECT id, from_status, to_status, action, admin_identity, note, created_at
       FROM payment_events WHERE order_id = ? ORDER BY id ASC`,
    )
    .all(id) as Array<{
    id: number;
    from_status: PaymentStatus | null;
    to_status: PaymentStatus;
    action: string;
    admin_identity: string | null;
    note: string | null;
    created_at: string;
  }>;

  const statusRows = db
    .prepare(
      `SELECT id, from_status, to_status, admin_identity, note, created_at
       FROM order_status_events WHERE order_id = ? ORDER BY id ASC`,
    )
    .all(id) as Array<{
    id: number;
    from_status: OrderStatus | null;
    to_status: OrderStatus;
    admin_identity: string | null;
    note: string | null;
    created_at: string;
  }>;

  const noteRows = db
    .prepare(
      `SELECT id, note, admin_identity, created_at
       FROM admin_notes WHERE order_id = ? ORDER BY id DESC`,
    )
    .all(id) as Array<{
    id: number;
    note: string;
    admin_identity: string | null;
    created_at: string;
  }>;

  return {
    ...toCustomerOrder(row),
    email: row.email,
    updatedAt: row.updated_at,
    customerId: row.customer_id,
    payment: payment
      ? {
          id: payment.id,
          status: payment.status,
          amount: payment.amount,
          gatewayReference: payment.gateway_reference,
          verificationNote: payment.verification_note,
          receivedAt: payment.received_at,
          approvedAt: payment.approved_at,
          rejectedAt: payment.rejected_at,
          receivedBy: payment.received_by,
          approvedBy: payment.approved_by,
          rejectedBy: payment.rejected_by,
        }
      : null,
    paymentHistory: paymentRows.map((event) => ({
      id: event.id,
      fromStatus: event.from_status,
      toStatus: event.to_status,
      action: event.action,
      adminIdentity: event.admin_identity,
      note: event.note,
      createdAt: event.created_at,
    })),
    orderHistory: statusRows.map((event) => ({
      id: event.id,
      fromStatus: event.from_status,
      toStatus: event.to_status,
      adminIdentity: event.admin_identity,
      note: event.note,
      createdAt: event.created_at,
    })),
    adminNotes: noteRows.map((note) => ({
      id: note.id,
      note: note.note,
      adminIdentity: note.admin_identity,
      createdAt: note.created_at,
    })),
  };
}

export function listAdminOrders(filters: {
  q?: string;
  status?: string;
  payment?: string;
}): OrderListRow[] {
  const conditions: string[] = [];
  const params: string[] = [];
  if (filters.q) {
    conditions.push(
      "(o.id LIKE ? OR c.name LIKE ? OR c.phone LIKE ? OR c.address LIKE ?)",
    );
    const term = `%${filters.q}%`;
    params.push(term, term, term, term);
  }
  if (filters.status && filters.status !== "all") {
    conditions.push("o.order_status = ?");
    params.push(filters.status);
  }
  if (filters.payment && filters.payment !== "all") {
    conditions.push("o.payment_status = ?");
    params.push(filters.payment);
  }
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = getDb()
    .prepare(
      `SELECT o.id, c.name AS customer_name, c.phone, c.address, o.total,
              o.payment_method, o.payment_status, o.order_status, o.created_at,
              (SELECT COUNT(*) FROM order_items i WHERE i.order_id = o.id) AS item_count
       FROM orders o JOIN customers c ON c.id = o.customer_id
       ${where}
       ORDER BY o.created_at DESC, o.rowid DESC
       LIMIT 300`,
    )
    .all(...params) as Array<{
    id: string;
    customer_name: string;
    phone: string;
    address: string;
    total: number;
    payment_method: CustomerOrderRecord["paymentMethod"];
    payment_status: PaymentStatus;
    order_status: OrderStatus;
    created_at: string;
    item_count: number;
  }>;
  return rows.map((row) => ({
    id: row.id,
    customerName: row.customer_name,
    phone: row.phone,
    address: row.address,
    total: row.total,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    orderStatus: row.order_status,
    createdAt: row.created_at,
    itemCount: row.item_count,
  }));
}

export function getDashboardStats(): {
  stats: DashboardStats;
  recentOrders: OrderListRow[];
} {
  const row = getDb()
    .prepare(
      `SELECT
         COUNT(*) AS total_orders,
         COALESCE(SUM(CASE WHEN order_status = 'new' THEN 1 ELSE 0 END), 0) AS pending_orders,
         COALESCE(SUM(CASE WHEN payment_status = 'pending' THEN 1 ELSE 0 END), 0) AS payment_pending,
         COALESCE(SUM(CASE WHEN payment_status = 'approved' THEN 1 ELSE 0 END), 0) AS payment_approved,
         COALESCE(SUM(CASE WHEN order_status = 'delivered' THEN 1 ELSE 0 END), 0) AS completed_orders,
         COALESCE(SUM(CASE WHEN payment_status = 'approved' THEN total ELSE 0 END), 0) AS total_sales,
         COALESCE(SUM(CASE WHEN date(created_at) = date('now') THEN 1 ELSE 0 END), 0) AS today_orders
       FROM orders`,
    )
    .get() as {
    total_orders: number;
    pending_orders: number;
    payment_pending: number;
    payment_approved: number;
    completed_orders: number;
    total_sales: number;
    today_orders: number;
  };

  return {
    stats: {
      totalOrders: row.total_orders,
      pendingOrders: row.pending_orders,
      paymentPending: row.payment_pending,
      paymentApproved: row.payment_approved,
      completedOrders: row.completed_orders,
      totalSales: row.total_sales,
      todayOrders: row.today_orders,
    },
    recentOrders: listAdminOrders({}).slice(0, 6),
  };
}

export function listCustomers() {
  const rows = getDb()
    .prepare(
      `SELECT c.id, c.name, c.phone, c.email, c.address, c.created_at,
              COUNT(o.id) AS order_count,
              COALESCE(SUM(CASE WHEN o.payment_status = 'approved' THEN o.total ELSE 0 END), 0) AS total_spent
       FROM customers c
       LEFT JOIN orders o ON o.customer_id = c.id
       GROUP BY c.id
       ORDER BY c.created_at DESC`,
    )
    .all() as Array<{
    id: string;
    name: string;
    phone: string;
    email: string | null;
    address: string;
    created_at: string;
    order_count: number;
    total_spent: number;
  }>;
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    address: row.address,
    createdAt: row.created_at,
    orderCount: row.order_count,
    totalSpent: row.total_spent,
  }));
}

export function listProducts() {
  return getDb()
    .prepare(
      `SELECT id, name, category, price, discount, image, active,
              description, unit, shape, color, accent, badge
       FROM products ORDER BY category ASC, name ASC`,
    )
    .all() as Array<{
    id: string;
    name: string;
    category: string;
    price: number;
    discount: number;
    image: string | null;
    active: number;
    description: string | null;
    unit: string | null;
    shape: string | null;
    color: string | null;
    accent: string | null;
    badge: string | null;
  }>;
}

export function getSalesReport() {
  const db = getDb();
  const daily = db
    .prepare(
      `SELECT date(created_at) AS day, COUNT(*) AS orders,
              COALESCE(SUM(CASE WHEN payment_status = 'approved' THEN total ELSE 0 END), 0) AS sales
       FROM orders
       GROUP BY date(created_at)
       ORDER BY day DESC LIMIT 14`,
    )
    .all() as Array<{ day: string; orders: number; sales: number }>;
  const payments = db
    .prepare(
      `SELECT payment_status AS status, COUNT(*) AS count, COALESCE(SUM(total), 0) AS amount
       FROM orders GROUP BY payment_status`,
    )
    .all() as Array<{ status: PaymentStatus; count: number; amount: number }>;
  const topProducts = db
    .prepare(
      `SELECT product_id AS id, name, SUM(quantity) AS quantity, SUM(line_total) AS revenue
       FROM order_items GROUP BY product_id, name ORDER BY revenue DESC LIMIT 8`,
    )
    .all() as Array<{ id: string; name: string; quantity: number; revenue: number }>;
  return { daily, payments, topProducts };
}

export function assertAdmin(session: AdminSession | null): AdminSession {
  if (!session) throw new Error("Unauthorized");
  return session;
}
