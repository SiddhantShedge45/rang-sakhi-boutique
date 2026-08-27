import { createFileRoute, useNavigate, useParams } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ProductForm, type ProductFormData } from "@/components/ProductForm";
import { adminListProducts, adminSaveProduct } from "@/lib/admin.functions";

export const Route = createFileRoute("/admin/products/$id")({
  ssr: false,
  component: EditProduct,
});

function EditProduct() {
  const { id } = useParams({ from: Route.id });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data } = useSuspenseQuery({
    queryKey: ["admin-products"],
    queryFn: () => adminListProducts(),
  });

  const product = data.products.find((p) => p.id === id);

  if (!product) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Product not found</p>
      </div>
    );
  }

  const handleSubmit = async (formData: ProductFormData) => {
    try {
      setIsSubmitting(true);
      await adminSaveProduct({
        data: {
          id,
          product: formData,
        },
      });
      await queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      await navigate({ to: "/admin/products" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const initialData: ProductFormData & { id: string } = {
    id,
    name: product.name,
    categoryId: product.category_id,
    price: product.price,
    compareAtPrice: product.compare_at_price,
    description: product.description,
    stock: product.stock,
    featured: product.featured,
    specialOffer: product.special_offer,
    isCustomizable: product.is_customizable,
    images: product.images,
    newImages: [],
  };

  return (
    <ProductForm
      categories={data.categories}
      initialData={initialData}
      onSubmit={handleSubmit}
      isLoading={isSubmitting}
    />
  );
}
