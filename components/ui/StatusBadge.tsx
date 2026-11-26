import type { OrderStatus, PaymentStatus } from "@/lib/types";

const paymentLabels: Record<PaymentStatus, string> = {
  pending: "Payment Pending",
  received: "Payment Received",
  approved: "Payment Approved",
  rejected: "Payment Rejected",
};

const orderLabels: Record<OrderStatus, string> = {
  new: "New Order",
  confirmed: "Confirmed",
  processing: "Processing",
  ready: "Ready for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const paymentClasses: Record<PaymentStatus, string> = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  received: "bg-sky-100 text-sky-800 border-sky-200",
  approved: "bg-lime-100 text-forest-800 border-lime-300",
  rejected: "bg-red-100 text-red-700 border-red-200",
};

const orderClasses: Record<OrderStatus, string> = {
  new: "bg-lime-100 text-forest-800 border-lime-300",
  confirmed: "bg-sky-100 text-sky-800 border-sky-200",
  processing: "bg-violet-100 text-violet-800 border-violet-200",
  ready: "bg-orange-100 text-orange-800 border-orange-200",
  delivered: "bg-forest text-white border-forest",
  cancelled: "bg-red-100 text-red-700 border-red-200",
};

export function paymentLabel(status: PaymentStatus): string {
  return paymentLabels[status];
}

export function orderLabel(status: OrderStatus): string {
  return orderLabels[status];
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${paymentClasses[status]}`}
    >
      {paymentLabels[status]}
    </span>
  );
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${orderClasses[status]}`}
    >
      {orderLabels[status]}
    </span>
  );
}
