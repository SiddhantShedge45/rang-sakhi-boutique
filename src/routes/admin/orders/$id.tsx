import { createFileRoute, useNavigate, useParams } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronLeft } from "lucide-react";
import { useState } from "react";
import { adminGetOrder, adminUpdateOrder } from "@/lib/admin.functions";
import { toast } from "sonner";

const orderStatuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
const paymentStatuses = ["pending", "pending_verification", "paid", "failed"];

export const Route = createFileRoute("/admin/orders/$id")({
  ssr: false,
  component: OrderDetails,
});

function OrderDetails() {
  const { id } = useParams({ from: Route.id });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isUpdating, setIsUpdating] = useState(false);

  const { data } = useSuspenseQuery({
    queryKey: ["admin-order", id],
    queryFn: () => adminGetOrder({ data: { id } }),
  });

  const [orderStatus, setOrderStatus] = useState(data.order.order_status);
  const [paymentStatus, setPaymentStatus] = useState(data.order.payment_status);

  const handleUpdate = async () => {
    try {
      setIsUpdating(true);
      await adminUpdateOrder({
        data: {
          id,
          orderStatus: orderStatus !== data.order.order_status ? orderStatus : undefined,
          paymentStatus: paymentStatus !== data.order.payment_status ? paymentStatus : undefined,
        },
      });
      toast.success("Order updated successfully");
      await queryClient.invalidateQueries({ queryKey: ["admin-order", id] });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update order");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate({ to: "/admin/orders" })}
        >
          <ChevronLeft className="mr-1 h-4 w-4" />
          Back
        </Button>
      </div>

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Order #{data.order.order_number}
        </h1>
        <p className="mt-2 text-muted-foreground">
          Placed on {new Date(data.order.created_at).toLocaleDateString()}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Info */}
          <Card>
            <CardHeader>
              <CardTitle>Customer Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Name</p>
                  <p className="mt-1 font-medium">{data.order.customer_name}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Phone</p>
                  <p className="mt-1 font-medium">{data.order.phone}</p>
                </div>
              </div>

              {data.order.email && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Email</p>
                  <p className="mt-1 font-medium">{data.order.email}</p>
                </div>
              )}

              <div>
                <p className="text-sm font-medium text-muted-foreground">Delivery Address</p>
                <p className="mt-1 font-medium">
                  {data.order.address}
                  <br />
                  {data.order.city}, {data.order.state} {data.order.pincode}
                </p>
              </div>

              {data.order.notes && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Notes</p>
                  <p className="mt-1 text-sm">{data.order.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle>Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.items.map((item) => (
                  <div key={item.id} className="flex gap-4 border-b border-border pb-4 last:border-b-0 last:pb-0">
                    {item.product_image && (
                      <img
                        src={item.product_image}
                        alt={item.product_name}
                        className="h-16 w-16 rounded object-cover"
                      />
                    )}
                    <div className="flex-1">
                      <p className="font-medium">{item.product_name}</p>
                      <p className="text-sm text-muted-foreground">
                        ₹{item.unit_price} × {item.quantity} = ₹{item.line_total}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Order Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">₹{data.order.subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery Charge</span>
                <span className="font-medium">₹{data.order.delivery_charge}</span>
              </div>
              <div className="border-t border-border pt-2 flex justify-between">
                <span className="font-semibold">Total</span>
                <span className="text-lg font-bold">₹{data.order.total}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar - Status Controls */}
        <div className="space-y-4">
          {/* Order Status */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <label className="text-sm font-medium">Current Status</label>
                <Select value={orderStatus} onValueChange={setOrderStatus}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {orderStatuses.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                onClick={handleUpdate}
                disabled={
                  isUpdating ||
                  (orderStatus === data.order.order_status &&
                    paymentStatus === data.order.payment_status)
                }
                className="w-full"
              >
                {isUpdating ? "Updating..." : "Update Status"}
              </Button>
            </CardContent>
          </Card>

          {/* Payment Status */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Payment Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <label className="text-sm font-medium">Current Status</label>
                <Select value={paymentStatus} onValueChange={setPaymentStatus}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {paymentStatuses.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status === "pending_verification" ? "Pending Verification" : status.charAt(0).toUpperCase() + status.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <p className="text-xs text-muted-foreground">
                Method: {data.order.payment_method}
              </p>
              {data.order.upi_reference && (
                <p className="text-xs text-muted-foreground">
                  Reference: {data.order.upi_reference}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Payment Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Payment Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Method</span>
                <span className="font-medium capitalize">
                  {data.order.payment_method === "cod" ? "Cash on Delivery" : data.order.payment_method}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <span className="font-medium capitalize">
                  {data.order.payment_status === "pending_verification"
                    ? "Pending Verification"
                    : data.order.payment_status}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
