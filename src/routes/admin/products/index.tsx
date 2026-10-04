import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Edit, Trash2, Plus, AlertCircle } from "lucide-react";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { adminListProducts, adminDeleteProduct } from "@/lib/admin.functions";
import { toast } from "sonner";

const categoryTabs = [
  { value: "all", label: "All Products" },
  { value: "rang-sakhi", label: "Rang Sakhi" },
  { value: "goan-dresses", label: "Goan Dresses" },
  { value: "blouse-stitching", label: "Blouse Stitching" },
];

export const Route = createFileRoute("/admin/products/")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>) => ({
    category: (search.category as string) || "all",
  }),
  component: AdminProducts,
});

function AdminProducts() {
  const { category } = useSearch({ from: Route.id });
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data } = useSuspenseQuery({
    queryKey: ["admin-products"],
    queryFn: () => adminListProducts(),
  });

  const filteredProducts =
    category === "all"
      ? data.products
      : data.products.filter((p) => {
          const cat = data.categories.find((c) => c.id === p.category_id);
          return cat?.slug === category;
        });

  async function handleDelete() {
    if (!deleteId) return;
    try {
      setIsDeleting(true);
      await adminDeleteProduct({ id: deleteId });
      toast.success("Product deleted successfully");
      setDeleteId(null);
      // Invalidate and refetch
      const { queryClient } = Route.useRouteContext() as any;
      await queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete product");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Products</h1>
          <p className="mt-1 text-sm text-muted-foreground sm:mt-2 sm:text-base">
            Manage your product catalog
          </p>
        </div>
        <Link to="/admin/products/new" className="w-full sm:w-auto">
          <Button className="w-full sm:w-auto">
            <Plus className="mr-2 h-4 w-4" />
            Add Product
          </Button>
        </Link>
      </div>

      {data.products.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No products yet</h3>
            <p className="mt-2 text-muted-foreground">
              Add your first product to start selling.
            </p>
            <Link to="/admin/products/new" className="mt-6">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Your First Product
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          <Tabs defaultValue={category} className="w-full">
            <TabsList className="grid h-auto w-full grid-cols-2 gap-1 p-1 sm:grid-cols-4">
              {categoryTabs.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value} asChild>
                  <Link
                    to="/admin/products"
                    search={{ category: tab.value }}
                    className="min-h-9 text-xs leading-tight sm:text-sm"
                  >
                    {tab.label}
                  </Link>
                </TabsTrigger>
              ))}
            </TabsList>

            {categoryTabs.map((tab) => (
              <TabsContent key={tab.value} value={tab.value} className="mt-6">
                <div className="space-y-4">
                  {filteredProducts.length === 0 ? (
                    <Card>
                      <CardContent className="flex items-center justify-center py-8">
                        <p className="text-muted-foreground">No products in this category</p>
                      </CardContent>
                    </Card>
                  ) : (
                    <>
                      {/* Desktop view - Table */}
                      <div className="hidden overflow-x-auto rounded-lg border border-border md:block">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-border bg-muted/50">
                              <th className="px-4 py-3 text-left font-medium">Image</th>
                              <th className="px-4 py-3 text-left font-medium">Name</th>
                              <th className="px-4 py-3 text-left font-medium">Price</th>
                              <th className="px-4 py-3 text-left font-medium">Stock</th>
                              <th className="px-4 py-3 text-left font-medium">Status</th>
                              <th className="px-4 py-3 text-right font-medium">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredProducts.map((product) => (
                              <tr
                                key={product.id}
                                className="border-b border-border transition-colors hover:bg-muted/50"
                              >
                                <td className="px-4 py-3">
                                  {product.images.length > 0 ? (
                                    <img
                                      src={product.images[0]}
                                      alt={product.name}
                                      className="h-10 w-10 rounded object-cover"
                                    />
                                  ) : (
                                    <div className="h-10 w-10 rounded bg-muted" />
                                  )}
                                </td>
                                <td className="px-4 py-3">
                                  <a
                                    href={`/product/${product.slug}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-medium text-primary hover:underline"
                                  >
                                    {product.name}
                                  </a>
                                </td>
                                <td className="px-4 py-3">₹{product.price}</td>
                                <td className="px-4 py-3">{product.stock}</td>
                                <td className="px-4 py-3">
                                  <span
                                    className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                      product.is_active
                                        ? "bg-green-100 text-green-800"
                                        : "bg-gray-100 text-gray-800"
                                    }`}
                                  >
                                    {product.is_active ? "Active" : "Inactive"}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <div className="flex justify-end gap-2">
                                    <Link to={`/admin/products/${product.id}`}>
                                      <Button variant="outline" size="sm">
                                        <Edit className="h-4 w-4" />
                                      </Button>
                                    </Link>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => setDeleteId(product.id)}
                                    >
                                      <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Mobile view - Cards */}
                      <div className="grid grid-cols-1 gap-4 md:hidden">
                        {filteredProducts.map((product) => (
                          <Card key={product.id}>
                            <CardContent className="p-4">
                              <div className="flex gap-4">
                                {product.images.length > 0 ? (
                                  <img
                                    src={product.images[0]}
                                    alt={product.name}
                                    className="h-20 w-20 rounded object-cover"
                                  />
                                ) : (
                                  <div className="h-20 w-20 rounded bg-muted" />
                                )}
                                <div className="flex-1">
                                  <a
                                    href={`/product/${product.slug}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-semibold text-primary hover:underline"
                                  >
                                    {product.name}
                                  </a>
                                  <p className="text-sm text-muted-foreground">₹{product.price}</p>
                                  <p className="text-sm text-muted-foreground">
                                    Stock: {product.stock}
                                  </p>
                                  <p className="mt-1 text-xs">
                                    <span
                                      className={`inline-block rounded-full px-2 py-0.5 ${
                                        product.is_active
                                          ? "bg-green-100 text-green-800"
                                          : "bg-gray-100 text-gray-800"
                                      }`}
                                    >
                                      {product.is_active ? "Active" : "Inactive"}
                                    </span>
                                  </p>
                                </div>
                              </div>
                              <div className="mt-4 flex gap-2">
                                <Link to={`/admin/products/${product.id}`} className="flex-1">
                                  <Button variant="outline" size="sm" className="w-full">
                                    <Edit className="mr-1 h-4 w-4" />
                                    Edit
                                  </Button>
                                </Link>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setDeleteId(product.id)}
                                >
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </>
      )}

      {/* Delete confirmation dialog */}
      <AlertDialog open={deleteId !== null} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this product? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-2">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
