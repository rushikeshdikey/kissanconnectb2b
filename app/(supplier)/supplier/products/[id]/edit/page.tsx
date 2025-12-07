"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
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
import { ArrowLeft, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

interface Category {
  id: string;
  name: string;
  nameHindi: string;
}

interface Product {
  id: string;
  name: string;
  nameHindi: string;
  nameLocal: string | null;
  description: string | null;
  categoryId: string;
  image: string;
  basePrice: number;
  unit: string;
  minimumOrder: number;
  stockQuantity: number;
  grade: string | null;
  origin: string | null;
  Category: {
    id: string;
    name: string;
  };
}

export default function EditProductPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    nameHindi: "",
    nameLocal: "",
    description: "",
    categoryId: "",
    image: "",
    basePrice: "",
    unit: "KG",
    minimumOrder: "",
    stockQuantity: "",
    grade: "none",
    origin: "",
  });

  useEffect(() => {
    fetchProduct();
    fetchCategories();
  }, []);

  const fetchProduct = async () => {
    try {
      setFetching(true);
      const res = await fetch(`/api/supplier/products/${params.id}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to fetch product");
      }

      const product: Product = data.product;
      setFormData({
        name: product.name,
        nameHindi: product.nameHindi,
        nameLocal: product.nameLocal || "",
        description: product.description || "",
        categoryId: product.categoryId,
        image: product.image,
        basePrice: (product.basePrice / 100).toString(), // Convert from paise to rupees
        unit: product.unit,
        minimumOrder: product.minimumOrder.toString(),
        stockQuantity: product.stockQuantity.toString(),
        grade: product.grade || "none",
        origin: product.origin || "",
      });
    } catch (error: any) {
      console.error("Failed to fetch product:", error);
      toast.error(error.message || "Failed to load product");
      router.push("/supplier/products");
    } finally {
      setFetching(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      const data = await res.json();
      setCategories(data.categories || []);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.name ||
      !formData.nameHindi ||
      !formData.categoryId ||
      !formData.basePrice ||
      !formData.minimumOrder ||
      !formData.stockQuantity
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`/api/supplier/products/${params.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          nameHindi: formData.nameHindi,
          nameLocal: formData.nameLocal || null,
          description: formData.description || null,
          categoryId: formData.categoryId,
          image: formData.image,
          basePrice: parseInt(formData.basePrice) * 100, // Convert to paise
          unit: formData.unit,
          minimumOrder: parseInt(formData.minimumOrder),
          stockQuantity: parseInt(formData.stockQuantity),
          grade: formData.grade === "none" ? null : formData.grade || null,
          origin: formData.origin || null,
          searchTerms: [
            formData.name.toLowerCase(),
            formData.nameHindi,
            formData.nameLocal?.toLowerCase(),
          ].filter(Boolean),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to update product");
      }

      toast.success("Product updated successfully!");
      router.push("/supplier/products");
    } catch (error: any) {
      console.error("Update product error:", error);
      toast.error(error.message || "Failed to update product");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/supplier/products")}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Products
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Edit Product</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Basic Information</h3>

              <div>
                <Label htmlFor="name">Product Name (English) *</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g., Tomato"
                  required
                />
              </div>

              <div>
                <Label htmlFor="nameHindi">Product Name (Hindi) *</Label>
                <Input
                  id="nameHindi"
                  name="nameHindi"
                  value={formData.nameHindi}
                  onChange={handleInputChange}
                  placeholder="e.g., टमाटर"
                  required
                />
              </div>

              <div>
                <Label htmlFor="nameLocal">Local Name (Optional)</Label>
                <Input
                  id="nameLocal"
                  name="nameLocal"
                  value={formData.nameLocal}
                  onChange={handleInputChange}
                  placeholder="e.g., Tamatar"
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Product description"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="categoryId">Category *</Label>
                <Select
                  value={formData.categoryId}
                  onValueChange={(value) =>
                    setFormData({ ...formData, categoryId: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name} ({category.nameHindi})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="image">Image URL</Label>
                <Input
                  id="image"
                  name="image"
                  value={formData.image}
                  onChange={handleInputChange}
                  placeholder="https://..."
                />
              </div>
            </div>

            {/* Pricing */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Pricing & Inventory</h3>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="basePrice">Price (₹ per unit) *</Label>
                  <Input
                    id="basePrice"
                    name="basePrice"
                    type="number"
                    value={formData.basePrice}
                    onChange={handleInputChange}
                    placeholder="e.g., 50"
                    required
                    min="1"
                  />
                </div>

                <div>
                  <Label htmlFor="unit">Unit *</Label>
                  <Select
                    value={formData.unit}
                    onValueChange={(value) => setFormData({ ...formData, unit: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="KG">KG</SelectItem>
                      <SelectItem value="QUINTAL">Quintal</SelectItem>
                      <SelectItem value="PIECE">Piece</SelectItem>
                      <SelectItem value="DOZEN">Dozen</SelectItem>
                      <SelectItem value="BOX">Box</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="minimumOrder">Minimum Order *</Label>
                  <Input
                    id="minimumOrder"
                    name="minimumOrder"
                    type="number"
                    value={formData.minimumOrder}
                    onChange={handleInputChange}
                    placeholder="e.g., 5"
                    required
                    min="1"
                  />
                </div>

                <div>
                  <Label htmlFor="stockQuantity">Stock Quantity *</Label>
                  <Input
                    id="stockQuantity"
                    name="stockQuantity"
                    type="number"
                    value={formData.stockQuantity}
                    onChange={handleInputChange}
                    placeholder="e.g., 100"
                    required
                    min="0"
                  />
                </div>
              </div>
            </div>

            {/* Additional Info */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Additional Information</h3>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="grade">Grade (Optional)</Label>
                  <Select
                    value={formData.grade}
                    onValueChange={(value) => setFormData({ ...formData, grade: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select grade" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="A">A</SelectItem>
                      <SelectItem value="B">B</SelectItem>
                      <SelectItem value="C">C</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="origin">Origin</Label>
                  <Input
                    id="origin"
                    name="origin"
                    value={formData.origin}
                    onChange={handleInputChange}
                    placeholder="e.g., Nagpur"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => router.push("/supplier/products")}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading} className="flex-1">
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Update Product"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
