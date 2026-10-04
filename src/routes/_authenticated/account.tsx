import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth";
import { myOrders, updateMyProfile } from "@/lib/customer.functions";
import { formatINR } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({
    meta: [
      { title: "My Account — Rang Sakhi" },
      {
        name: "description",
        content: "Manage your Rang Sakhi delivery details and view your order history.",
      },
      { property: "og:title", content: "My Account — Rang Sakhi" },
      {
        property: "og:description",
        content: "Manage your Rang Sakhi delivery details and view your order history.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AccountPage,
});

function AccountPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { profile, user, refreshProfile, signOut } = useAuth();
  const saveProfile = useServerFn(updateMyProfile);
  const fetchOrders = useServerFn(myOrders);
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  useEffect(() => {
    if (!profile) return;
    setForm({
      fullName: profile.full_name,
      phone: profile.phone,
      address: profile.address,
      city: profile.city,
      state: profile.state,
      pincode: profile.pincode,
    });
  }, [profile]);

  const orders = useQuery({ queryKey: ["my-orders"], queryFn: () => fetchOrders() });

  const save = useMutation({
    mutationFn: () => saveProfile({ data: form }),
    onSuccess: async () => {
      await refreshProfile();
      toast.success("Details saved.");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Could not save."),
  });

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await signOut();
    void navigate({ to: "/", replace: true });
  }

  return (
    <Layout>
      <div className="container-page py-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl text-primary">My Account</h1>
            <p className="mt-1 text-sm text-muted-foreground">{user?.email}</p>
            <Link to="/admin" className="mt-2 inline-block text-sm text-muted-foreground underline">
              Admin Login
            </Link>
          </div>
          <Button variant="outline" size="sm" onClick={handleSignOut}>
            Sign out
          </Button>
        </div>

        <form
          className="mt-5 space-y-4 rounded-xl border border-border bg-card p-4"
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate();
          }}
        >
          <h2 className="font-display text-lg text-primary">Delivery details</h2>
          <div>
            <Label htmlFor="fullName">Full name</Label>
            <Input
              id="fullName"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required
              maxLength={80}
              className="mt-1.5 h-12"
            />
          </div>
          <div>
            <Label htmlFor="phone">Mobile number</Label>
            <Input
              id="phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
              inputMode="tel"
              className="mt-1.5 h-12"
            />
          </div>
          <div>
            <Label htmlFor="address">Address</Label>
            <Textarea
              id="address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              rows={3}
              maxLength={400}
              className="mt-1.5"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                maxLength={80}
                className="mt-1.5 h-12"
              />
            </div>
            <div>
              <Label htmlFor="state">State</Label>
              <Input
                id="state"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                maxLength={80}
                className="mt-1.5 h-12"
              />
            </div>
            <div>
              <Label htmlFor="pincode">Pincode</Label>
              <Input
                id="pincode"
                value={form.pincode}
                onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                inputMode="numeric"
                maxLength={6}
                className="mt-1.5 h-12"
              />
            </div>
          </div>
          <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={save.isPending}>
            {save.isPending ? "Saving..." : "Save details"}
          </Button>
        </form>

        <section className="mt-6">
          <h2 className="font-display text-lg text-primary">My orders</h2>
          {orders.isLoading ? (
            <p className="mt-2 text-sm text-muted-foreground">Loading your orders...</p>
          ) : (orders.data ?? []).length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">You haven't placed any orders yet.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {(orders.data ?? []).map((order) => (
                <li key={order.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-primary">{order.order_number}</span>
                    <span className="font-bold">{formatINR(order.total)}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    <Badge variant="secondary">{order.order_status}</Badge>
                    <Badge variant="outline">
                      {order.payment_method.toUpperCase()} · {order.payment_status}
                    </Badge>
                    <span className="text-muted-foreground">
                      {new Date(order.created_at).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </Layout>
  );
}
