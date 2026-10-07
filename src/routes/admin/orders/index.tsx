import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronRight, AlertCircle } from "lucide-react";
import { adminListOrders } from "@/lib/admin.functions";

const orderStatusOptions = [
  { value: "all", label: "All Orders" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const paymentStatusOptions = [
  { value: "all", label: "All Payment Status" },
  { value: "pending", label: "Pending" },
  { value: "pending_verification", label: "Pending Verification" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
];

export const Route = createFileRoute("/admin/orders/")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>) => ({
    orderStatus: (search.orderStatus as string) || "all",
    paymentStatus: (search.paymentStatus as string) || "all",
  }),
  component: AdminOrders,
});

function AdminOrders() {
  const { orderStatus, paymentStatus } = useSearch({ from: Route.id });

  const { data: orders } = useSuspenseQuery({
    queryKey: ["admin-orders"],
    queryFn: () => adminListOrders(),
  });

  const filtered = orders.filter((o) => {
    if (orderStatus !== "all" && o.order_status !== orderStatus) return false;
    if (paymentStatus !== "all" && o.payment_status !== paymentStatus) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Orders</h1>
        <p className="mt-1 text-sm text-muted-foreground sm:mt-2 sm:text-base">
          Track and manage all customer orders
        </p>
      </div>

      {orders.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No orders yet</h3>
            <p className="mt-2 text-muted-foreground">
              No customer orders have been placed yet.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {/* Filters - Desktop */}
          <div className="hidden gap-4 md:grid md:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Order Status</label>
              <div className="mt-2 flex flex-wrap gap-2">
                {orderStatusOptions.map((opt) => (
                  <Link
                    key={opt.value}
                    to="/admin/orders"
                    search={{ orderStatus: opt.value, paymentStatus }}
                  >
                    <Button
                      variant={orderStatus === opt.value ? "default" : "outline"}
                      size="sm"
                    >
                      {opt.label}
                    </Button>
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground">Payment Status</label>
              <div className="mt-2 flex flex-wrap gap-2">
                {paymentStatusOptions.map((opt) => (
                  <Link
                    key={opt.value}
                    to="/admin/orders"
                    search={{ orderStatus, paymentStatus: opt.value }}
                  >
                    <Button
                      variant={paymentStatus === opt.value ? "default" : "outline"}
                      size="sm"
                    >
                      {opt.label}
                    </Button>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Filters - Mobile */}
          <div className="space-y-3 md:hidden">
            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase">Order Status</label>
              <div className="mt-2 flex flex-nowrap gap-2 overflow-x-auto pb-2">
                {orderStatusOptions.map((opt) => (
                  <Link
                    key={opt.value}
                    to="/admin/orders"
                    search={{ orderStatus: opt.value, paymentStatus }}
                  >
                    <Button
                      variant={orderStatus === opt.value ? "default" : "outline"}
                      size="sm"
                      className="whitespace-nowrap"
                    >
                      {opt.label}
                    </Button>
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase">
                Payment Status
              </label>
              <div className="mt-2 flex flex-nowrap gap-2 overflow-x-auto pb-2">
                {paymentStatusOptions.map((opt) => (
                  <Link
                    key={opt.value}
                    to="/admin/orders"
                    search={{ orderStatus, paymentStatus: opt.value }}
                  >
                    <Button
                      variant={paymentStatus === opt.value ? "default" : "outline"}
                      size="sm"
                      className="whitespace-nowrap"
                    >
                      {opt.label}
                    </Button>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Orders List */}
          {filtered.length === 0 ? (
            <Card>
              <CardContent className="flex items-center justify-center py-8">
                <p className="text-muted-foreground">No orders match the selected filters</p>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto rounded-lg border border-border md:block">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="px-4 py-3 text-left font-medium">Order</th>
                      <th className="px-4 py-3 text-left font-medium">Customer</th>
                      <th className="px-4 py-3 text-left font-medium">Total</th>
                      <th className="px-4 py-3 text-left font-medium">Payment</th>
                      <th className="px-4 py-3 text-left font-medium">Order Status</th>
                      <th className="px-4 py-3 text-left font-medium">Date</th>
                      <th className="px-4 py-3 text-right font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((order) => (
                      <tr
                        key={order.id}
                        className="border-b border-border transition-colors hover:bg-muted/50"
                      >
                        <td className="px-4 py-3 font-medium">#{order.order_number}</td>
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-medium">{order.customer_name}</p>
                            <p className="text-xs text-muted-foreground">{order.phone}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-semibold">₹{order.total}</td>
                        <td className="px-4 py-3">
                          <PaymentBadge status={order.payment_status} />
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={order.order_status} />
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {new Date(order.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link to="/admin/orders/$id" params={{ id: order.id }}>
                            <Button variant="ghost" size="sm">
                              <ChevronRight className="h-4 w-4" />
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="grid grid-cols-1 gap-4 md:hidden">
                {filtered.map((order) => (
                  <Card key={order.id}>
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-semibold">#{order.order_number}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(order.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          <p className="text-lg font-bold">₹{order.total}</p>
                        </div>

                        <div className="border-t border-border pt-3">
                          <p className="font-medium">{order.customer_name}</p>
                          <p className="text-sm text-muted-foreground">{order.phone}</p>
                        </div>

                        <div className="flex gap-2">
                          <div className="flex-1">
                            <p className="text-xs text-muted-foreground">Payment</p>
                            <PaymentBadge status={order.payment_status} />
                          </div>
                          <div className="flex-1">
                            <p className="text-xs text-muted-foreground">Order Status</p>
                            <StatusBadge status={order.order_status} />
                          </div>
                        </div>

                        <Link to="/admin/orders/$id" params={{ id: order.id }} className="pt-2">
                          <Button className="w-full" variant="outline">
                            View Details
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    confirmed: "bg-blue-100 text-blue-800",
    processing: "bg-purple-100 text-purple-800",
    shipped: "bg-orange-100 text-orange-800",
    delivered: "bg-green-100 text-green-800",
    cancelled: "bg-red-100 text-red-800",
  };

  return (
    <span className={`inline-block rounded px-2 py-1 text-xs font-semibold ${colors[status] || "bg-gray-100 text-gray-800"}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function PaymentBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    pending_verification: "bg-orange-100 text-orange-800",
    paid: "bg-green-100 text-green-800",
    failed: "bg-red-100 text-red-800",
  };

  const labels: Record<string, string> = {
    pending: "Pending",
    pending_verification: "Pending Verification",
    paid: "Paid",
    failed: "Failed",
  };

  return (
    <span className={`inline-block rounded px-2 py-1 text-xs font-semibold ${colors[status] || "bg-gray-100 text-gray-800"}`}>
      {labels[status] || status}
    </span>
  );
}
