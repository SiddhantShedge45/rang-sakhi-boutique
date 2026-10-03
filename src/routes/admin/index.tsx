import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Package, ShoppingCart, Clock, TrendingUp } from "lucide-react";
import { adminDashboard } from "@/lib/admin.functions";

export const Route = createFileRoute("/admin/")({
  ssr: false,
  component: AdminDashboard,
});

function AdminDashboard() {
  const { data: stats } = useSuspenseQuery({
    queryKey: ["admin-dashboard"],
    queryFn: () => adminDashboard(),
  });

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Welcome back to your store
        </h1>
        <p className="mt-1 text-sm text-muted-foreground sm:mt-2 sm:text-base">
          Manage your Rang Sakhi store from here.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Products"
          value={stats.totalProducts}
          icon={Package}
          description={`${stats.activeProducts} active`}
        />
        <StatCard
          title="Total Orders"
          value={stats.totalOrders}
          icon={ShoppingCart}
          description={`${stats.pendingOrders} pending`}
        />
        <StatCard
          title="Pending Verification"
          value={stats.pendingVerification}
          icon={Clock}
          description="UPI payments awaiting confirmation"
        />
        <StatCard
          title="Revenue"
          value={`₹${Math.round(stats.revenue).toLocaleString()}`}
          icon={TrendingUp}
          description={`From ${stats.totalOrders} orders`}
        />
      </div>

      {/* Product Categories Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Product Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <CategoryRow
              name="Rang Sakhi"
              count={stats.rangSakhi}
              slug="rang-sakhi"
            />
            <CategoryRow
              name="Goan Dresses"
              count={stats.goanDresses}
              slug="goan-dresses"
            />
            <CategoryRow
              name="Blouse Stitching"
              count={stats.blouseStitching}
              slug="blouse-stitching"
            />
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Manage Products</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-sm text-muted-foreground">
              Add, edit, or remove products from your catalog.
            </p>
            <Link to="/admin/products">
              <Button className="w-full">
                Go to Products <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">View Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-sm text-muted-foreground">
              Track and manage all customer orders.
            </p>
            <Link to="/admin/orders">
              <Button className="w-full">
                Go to Orders <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  description,
}: {
  title: string;
  value: string | number;
  icon: typeof Package;
  description: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-primary" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

function CategoryRow({
  name,
  count,
  slug,
}: {
  name: string;
  count: number;
  slug: string;
}) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-foreground">{name}</p>
      <div className="flex items-end justify-between">
        <p className="text-3xl font-bold">{count}</p>
        <Link to={`/admin/products?category=${slug}`}>
          <Button variant="outline" size="sm">
            View
          </Button>
        </Link>
      </div>
    </div>
  );
}
