import { useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  Eye,
  Package,
  RefreshCw,
  X,
} from "lucide-react";

import {
  getAdminOrderById,
  getAdminOrders,
  updateOrderStatus,
} from "../../services/order.service";

import type {
  Order,
  OrderStatus,
  PaymentStatus,
} from "../../types/order";

const ORDER_STATUSES: OrderStatus[] = [
  "PENDING",
  "PROCESSING",
  "DISPATCHED",
  "DELIVERED",
  "CANCELLED",
];

const PAYMENT_STATUSES: PaymentStatus[] = [
  "PENDING",
  "PAID",
  "FAILED",
  "EXPIRED",
  "REFUNDED",
];

const formatPrice = (amount: number) =>
  `₦${amount.toLocaleString("en-NG")}`;

const formatDate = (date: string) =>
  new Date(date).toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });

function statusClass(status: string) {
  switch (status) {
    case "PAID":
    case "DELIVERED":
      return "bg-green-50 text-green-700";

    case "PROCESSING":
    case "DISPATCHED":
      return "bg-blue-50 text-blue-700";

    case "PENDING":
      return "bg-amber-50 text-amber-700";

    case "FAILED":
    case "EXPIRED":
    case "CANCELLED":
    case "REFUNDED":
      return "bg-red-50 text-red-700";

    default:
      return "bg-slate-100 text-slate-600";
  }
}

function allowedNextStatuses(status: OrderStatus): OrderStatus[] {
  switch (status) {
    case "PENDING":
      return ["PROCESSING", "CANCELLED"];
    case "PROCESSING":
      return ["DISPATCHED", "CANCELLED"];
    case "DISPATCHED":
      return ["DELIVERED", "CANCELLED"];
    default:
      return [];
  }
}

export default function AdminOrdersPage() {
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<OrderStatus | "">("");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | "">("");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [updateError, setUpdateError] = useState("");

  const ordersQuery = useQuery({
    queryKey: ["admin", "orders", page, status, paymentStatus],
    queryFn: () =>
      getAdminOrders({
        page,
        limit: 15,
        status,
        paymentStatus,
      }),
  });

  const orderDetailsQuery = useQuery({
    queryKey: ["admin", "order", selectedOrderId],
    queryFn: () => getAdminOrderById(selectedOrderId!),
    enabled: Boolean(selectedOrderId),
  });

  const statusMutation = useMutation({
    mutationFn: ({
      id,
      nextStatus,
    }: {
      id: string;
      nextStatus: OrderStatus;
    }) => updateOrderStatus(id, nextStatus),

    onSuccess: async () => {
      setUpdateError("");

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["admin", "orders"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["admin", "order"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["admin", "dashboard"],
        }),
      ]);
    },

    onError: (error: Error) => {
      setUpdateError(error.message);
    },
  });

  const orders = ordersQuery.data?.data ?? [];
  const pagination = ordersQuery.data?.pagination;
  const selectedOrder = orderDetailsQuery.data?.data;

  function handleStatusChange(order: Order, value: string) {
    if (!value) return;

    const nextStatus = value as OrderStatus;
    const allowed = allowedNextStatuses(order.status);

    if (order.paymentStatus !== "PAID" || !allowed.includes(nextStatus)) {
      return;
    }

    const confirmed = window.confirm(
      `Change order ${order.trackingCode} from ${order.status} to ${nextStatus}?`,
    );

    if (confirmed) {
      setUpdateError("");
      statusMutation.mutate({
        id: order.id,
        nextStatus,
      });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Orders
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View customer orders and manage fulfilment.
          </p>
        </div>

        <button
          onClick={() => ordersQuery.refetch()}
          disabled={ordersQuery.isFetching}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={ordersQuery.isFetching ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="grid gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase text-slate-500">
            Order status
          </label>
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as OrderStatus | "");
              setPage(1);
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600"
          >
            <option value="">All order statuses</option>
            {ORDER_STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-xs font-semibold uppercase text-slate-500">
            Payment status
          </label>
          <select
            value={paymentStatus}
            onChange={(event) => {
              setPaymentStatus(
                event.target.value as PaymentStatus | "",
              );
              setPage(1);
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600"
          >
            <option value="">All payment statuses</option>
            {PAYMENT_STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      {updateError && (
        <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          {updateError}
        </div>
      )}

      {ordersQuery.isPending ? (
        <div className="rounded-2xl bg-white p-12 text-center text-slate-500">
          Loading orders...
        </div>
      ) : ordersQuery.isError ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-sm text-red-700">
          {ordersQuery.error.message}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center">
          <Package className="mx-auto mb-3 text-slate-300" size={36} />
          <h3 className="font-semibold text-slate-800">
            No orders found
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            There are no orders matching these filters.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Order</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Payment</th>
                  <th className="px-5 py-4">Order status</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4 text-right">Details</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => {
                  const nextStatuses = allowedNextStatuses(order.status);
                  const canUpdate =
                    order.paymentStatus === "PAID" &&
                    nextStatuses.length > 0;

                  return (
                    <tr key={order.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {order.trackingCode}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {order.items.length} item(s)
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800">
                          {order.fullName}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {order.phoneNumber}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-800">
                        {formatPrice(order.totalAmount)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(order.paymentStatus)}`}
                        >
                          {order.paymentStatus}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {canUpdate ? (
                          <select
                            value={order.status}
                            disabled={statusMutation.isPending}
                            onChange={(event) =>
                              handleStatusChange(order, event.target.value)
                            }
                            className="max-w-[170px] rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs font-semibold outline-none focus:border-blue-600 disabled:opacity-50"
                          >
                            <option value={order.status}>
                              {order.status}
                            </option>
                            {nextStatuses.map((nextStatus) => (
                              <option key={nextStatus} value={nextStatus}>
                                {nextStatus}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(order.status)}`}
                          >
                            {order.status}
                          </span>
                        )}

                        {order.paymentStatus !== "PAID" && (
                          <p className="mt-1 text-[11px] text-slate-400">
                            Awaiting payment
                          </p>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => {
                            setSelectedOrderId(order.id);
                            setUpdateError("");
                          }}
                          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                        >
                          <Eye size={16} />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-slate-500">
            Page {pagination.page} of {pagination.totalPages}
            {" · "}
            {pagination.total} orders
          </p>

          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:opacity-40"
            >
              Previous
            </button>

            <button
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {selectedOrderId && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/50 p-4 sm:items-center">
          <div className="my-6 w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="font-bold text-slate-900">
                  Order details
                </h2>
                {selectedOrder && (
                  <p className="mt-1 text-xs text-slate-500">
                    {selectedOrder.trackingCode}
                  </p>
                )}
              </div>

              <button
                onClick={() => setSelectedOrderId(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="max-h-[75vh] overflow-y-auto p-6">
              {orderDetailsQuery.isPending ? (
                <p className="py-10 text-center text-sm text-slate-500">
                  Loading order details...
                </p>
              ) : orderDetailsQuery.isError ? (
                <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
                  {orderDetailsQuery.error.message}
                </p>
              ) : selectedOrder ? (
                <OrderDetails
                  order={selectedOrder}
                  onStatusChange={(nextStatus) =>
                    handleStatusChange(selectedOrder, nextStatus)
                  }
                  isUpdating={statusMutation.isPending}
                />
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OrderDetails({
  order,
  onStatusChange,
  isUpdating,
}: {
  order: Order;
  onStatusChange: (status: string) => void;
  isUpdating: boolean;
}) {
  const nextStatuses = allowedNextStatuses(order.status);
  const canUpdate =
    order.paymentStatus === "PAID" && nextStatuses.length > 0;

  return (
    <div className="space-y-6">
      <section>
        <h3 className="mb-3 text-sm font-bold text-slate-900">
          Customer information
        </h3>
        <div className="grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
          <Info label="Full name" value={order.fullName} />
          <Info label="Email" value={order.email} />
          <Info label="Phone number" value={order.phoneNumber} />
          <Info
            label="Delivery address"
            value={order.deliveryAddress}
            full
          />
        </div>
      </section>

      <section>
        <h3 className="mb-3 text-sm font-bold text-slate-900">
          Items ordered
        </h3>
        <div className="overflow-hidden rounded-xl border border-slate-100">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-4 border-b border-slate-100 p-4 last:border-b-0"
            >
              <div>
                <p className="font-semibold text-slate-800">
                  {item.treatName}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {item.quantity} × {formatPrice(item.unitPrice)}
                </p>
              </div>
              <p className="whitespace-nowrap text-sm font-semibold text-slate-800">
                {formatPrice(item.lineTotal)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-3 text-sm font-bold text-slate-900">
          Payment summary
        </h3>
        <div className="space-y-3 rounded-xl bg-slate-50 p-4 text-sm">
          <SummaryRow label="Subtotal" value={formatPrice(order.subtotal)} />
          <SummaryRow
            label="Delivery fee"
            value={formatPrice(order.deliveryFee)}
          />
          <div className="border-t border-slate-200 pt-3">
            <SummaryRow
              label="Total"
              value={formatPrice(order.totalAmount)}
              strong
            />
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(order.paymentStatus)}`}
            >
              Payment: {order.paymentStatus}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(order.status)}`}
            >
              Order: {order.status}
            </span>
          </div>
          {order.paymentReference && (
            <Info label="Payment reference" value={order.paymentReference} />
          )}
          {order.paidAt && (
            <Info label="Paid at" value={formatDate(order.paidAt)} />
          )}
        </div>
      </section>

      <section>
        <h3 className="mb-3 text-sm font-bold text-slate-900">
          Fulfilment
        </h3>

        {canUpdate ? (
          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              id="order-next-status"
              defaultValue=""
              disabled={isUpdating}
              className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600 disabled:opacity-50"
            >
              <option value="" disabled>
                Select next status
              </option>
              {nextStatuses.map((nextStatus) => (
                <option key={nextStatus} value={nextStatus}>
                  {nextStatus}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={isUpdating}
              onClick={() => {
                const select = document.getElementById(
                  "order-next-status",
                ) as HTMLSelectElement | null;

                if (select?.value) {
                  onStatusChange(select.value);
                  select.value = "";
                }
              }}
              className="rounded-xl bg-[#021C73] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              {isUpdating ? "Updating..." : "Update status"}
            </button>
          </div>
        ) : (
          <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
            {order.paymentStatus !== "PAID"
              ? "This order cannot be processed until payment is confirmed."
              : "This order has reached a final status. No further status changes are available."}
          </p>
        )}
      </section>
    </div>
  );
}

function Info({
  label,
  value,
  full = false,
}: {
  label: string;
  value: string;
  full?: boolean;
}) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 break-words text-sm font-medium text-slate-800">
        {value}
      </p>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className={strong ? "font-bold text-slate-900" : "text-slate-500"}>
        {label}
      </span>
      <span className={strong ? "font-bold text-slate-900" : "font-medium text-slate-700"}>
        {value}
      </span>
    </div>
  );
}