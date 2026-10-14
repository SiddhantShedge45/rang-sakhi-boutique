import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { X, Upload, Plus } from "lucide-react";
import { toast } from "sonner";

export interface ProductFormData {
  name: string;
  categoryId: string;
  price: number;
  compareAtPrice: number | null;
  description: string;
  stock: number;
  featured: boolean;
  specialOffer: boolean;
  isCustomizable: boolean;
  images: string[];
  newImages: Array<{ base64: string; contentType: string }>;
}

interface ProductFormProps {
  categories: Array<{ id: string; name: string; slug: string }>;
  initialData?: ProductFormData & { id: string };
  onSubmit: (data: ProductFormData) => Promise<void>;
  isLoading?: boolean;
}

export function ProductForm({ categories, initialData, onSubmit, isLoading }: ProductFormProps) {
  const [form, setForm] = useState<ProductFormData>(
    initialData
      ? (() => {
          const { id: _id, ...productData } = initialData;
          return productData;
        })()
      : {
          name: "",
          categoryId: categories[0]?.id || "",
          price: 0,
          compareAtPrice: null,
          description: "",
          stock: 0,
          featured: false,
          specialOffer: false,
          isCustomizable: false,
          images: [],
          newImages: [],
        },
  );

  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [primaryIndex, setPrimaryIndex] = useState(0);

  useEffect(() => {
    if (initialData) {
      const { id: _id, ...productData } = initialData;
      setForm(productData);
      setPrimaryIndex(0);
    }
  }, [initialData]);

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (!files) return;

    const validFiles: File[] = [];
    for (let i = 0; i < files.length; i++) {
      if (files[i].type.startsWith("image/")) {
        validFiles.push(files[i]);
      } else {
        toast.error(`${files[i].name} is not an image`);
      }
    }

    if (validFiles.length === 0) return;

    const newImages: Array<{ base64: string; contentType: string }> = [];
    const newPreviews: string[] = [];
    let completed = 0;

    validFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const base64 = (event.target.result as string).split(",")[1];
          newImages.push({ base64, contentType: file.type });
          newPreviews.push(event.target.result as string);
          completed++;

          if (completed === validFiles.length) {
            setForm((prev) => ({
              ...prev,
              newImages: [...prev.newImages, ...newImages],
            }));
            setPreviewUrls((prev) => [...prev, ...newPreviews]);
          }
        }
      };
      reader.readAsDataURL(file);
    });

    e.currentTarget.value = "";
  };

  const removeImage = (index: number) => {
    if (index < form.images.length) {
      setForm((prev) => ({
        ...prev,
        images: prev.images.filter((_, i) => i !== index),
      }));
    } else {
      const newIndex = index - form.images.length;
      setForm((prev) => ({
        ...prev,
        newImages: prev.newImages.filter((_, i) => i !== newIndex),
      }));
      setPreviewUrls((prev) => prev.filter((_, i) => i !== newIndex));
    }
  };

  const allImages = [...form.images, ...previewUrls];
  const primaryImage = allImages[primaryIndex];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name.trim()) {
      toast.error("Product name is required");
      return;
    }

    if (form.price < 0) {
      toast.error("Price cannot be negative");
      return;
    }

    if (form.stock < 0) {
      toast.error("Stock cannot be negative");
      return;
    }

    if (allImages.length === 0) {
      toast.error("At least one product image is required");
      return;
    }

    try {
      const { id: _id, ...productData } = form as ProductFormData & { id?: string };
      await onSubmit(productData);
      toast.success(initialData ? "Product updated successfully" : "Product created successfully");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save product");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          {initialData ? "Edit Product" : "Add New Product"}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {initialData ? "Update product details" : "Create a new product for your store"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Images Section */}
        <Card>
          <CardHeader>
            <CardTitle>Product Photos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Image Preview */}
            {primaryImage && (
              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 text-sm font-medium text-muted-foreground">Primary Image</div>
                <img
                  src={primaryImage}
                  alt="Primary product image"
                  className="mx-auto max-h-64 w-auto rounded object-contain"
                />
              </div>
            )}

            {/* Image Upload */}
            <div className="rounded-lg border-2 border-dashed border-border p-6 text-center">
              <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-2 text-sm font-medium">Add Product Photos</p>
              <p className="text-xs text-muted-foreground">
                Take photo, choose from gallery, or select from device
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageSelect}
                  id="product-gallery-images"
                  className="hidden"
                />
                <label htmlFor="product-gallery-images">
                  <Button type="button" variant="outline" asChild className="cursor-pointer">
                    <span>Choose from Gallery</span>
                  </Button>
                </label>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleImageSelect}
                  id="product-camera-image"
                  className="hidden"
                />
                <label htmlFor="product-camera-image">
                  <Button type="button" variant="outline" asChild className="cursor-pointer">
                    <span>Take Photo</span>
                  </Button>
                </label>
              </div>
            </div>

            {/* Image Gallery */}
            {allImages.length > 0 && (
              <div>
                <div className="text-sm font-medium text-muted-foreground mb-3">
                  Images ({allImages.length})
                </div>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {allImages.map((src, idx) => (
                    <div key={idx} className="relative group">
                      <img
                        src={src}
                        alt={`Product ${idx}`}
                        className={`w-full h-24 rounded object-cover cursor-pointer transition-opacity ${
                          primaryIndex === idx ? "ring-2 ring-primary" : "opacity-60 hover:opacity-100"
                        }`}
                        onClick={() => setPrimaryIndex(idx)}
                      />
                      {primaryIndex === idx && (
                        <div className="absolute top-1 right-1 bg-primary text-primary-foreground text-xs px-2 py-1 rounded">
                          Primary
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="name">Product Name *</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Floral Goan Dress"
              />
            </div>

            <div>
              <Label htmlFor="category">Category *</Label>
              <Select value={form.categoryId} onValueChange={(v) => setForm({ ...form, categoryId: v })}>
                <SelectTrigger id="category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="price">Price (₹) *</Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                />
              </div>

              <div>
                <Label htmlFor="compareAtPrice">Compare at Price (₹)</Label>
                <Input
                  id="compareAtPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.compareAtPrice || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      compareAtPrice: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  placeholder="For display purposes"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="stock">Stock *</Label>
              <Input
                id="stock"
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Product details, materials, care instructions..."
                rows={4}
              />
            </div>
          </CardContent>
        </Card>

        {/* Options */}
        <Card>
          <CardHeader>
            <CardTitle>Options</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Checkbox
                id="featured"
                checked={form.featured}
                onCheckedChange={(checked) => setForm({ ...form, featured: !!checked })}
              />
              <Label htmlFor="featured" className="cursor-pointer">
                Featured Product
              </Label>
            </div>

            <div className="flex items-center gap-3">
              <Checkbox
                id="specialOffer"
                checked={form.specialOffer}
                onCheckedChange={(checked) => setForm({ ...form, specialOffer: !!checked })}
              />
              <Label htmlFor="specialOffer" className="cursor-pointer">
                Special Offer
              </Label>
            </div>

            <div className="flex items-center gap-3">
              <Checkbox
                id="customizable"
                checked={form.isCustomizable}
                onCheckedChange={(checked) => setForm({ ...form, isCustomizable: !!checked })}
              />
              <Label htmlFor="customizable" className="cursor-pointer">
                Customizable / Made to Order
              </Label>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-2">
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Saving..." : initialData ? "Update Product" : "Create Product"}
          </Button>
          <Button type="button" variant="outline" disabled={isLoading} onClick={() => history.back()}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
