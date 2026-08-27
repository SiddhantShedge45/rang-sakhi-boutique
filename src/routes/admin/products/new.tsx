import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ProductForm, type ProductFormData } from "@/components/ProductForm";
import { adminListProducts, adminSaveProduct } from "@/lib/admin.functions";

export const Route = createFileRoute("/admin/products/new")({
  ssr: false,
  component: NewProduct,
});

function NewProduct() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data } = useSuspenseQuery({
    queryKey: ["admin-products"],
    queryFn: () => adminListProducts(),
  });

  const handleSubmit = async (formData: ProductFormData) => {
    try {
      setIsSubmitting(true);
      await adminSaveProduct({
        data: {
          id: null,
          product: formData,
        },
      });
      await queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      await navigate({ to: "/admin/products" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return <ProductForm
    categories={data.categories}
    onSubmit={handleSubmit}
    isLoading={isSubmitting}
  />;
}
