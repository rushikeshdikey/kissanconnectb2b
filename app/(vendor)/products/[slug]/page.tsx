"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, ShoppingCart, MapPin, Package, Loader2, Minus, Plus } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { ProductWithRelations } from "@/lib/types";
import toast from "react-hot-toast";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<ProductWithRelations | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetchProduct();
  }, [params.slug]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/products?search=${params.slug}`);
      const data = await res.json();
      const foundProduct = data.products?.find((p: any) => p.slug === params.slug);
      if (foundProduct) {
        setProduct(foundProduct);
        setQuantity(foundProduct.minimumOrder || 1);
      }
    } catch (error) {
      console.error("Failed to fetch product:", error);
      toast.error("Failed to load product");
    } finally {
      setLoading(false);
    }
  };

  const handleQuantityChange = (delta: number) => {
    const newQty = quantity + delta;
    if (newQty >= (product?.minimumOrder || 1) && newQty <= (product?.stockQuantity || 0)) {
      setQuantity(newQty);
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity);
    router.push("/cart");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Product Not Found</h1>
        <Link href="/products">
          <Button>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Products
          </Button>
        </Link>
      </div>
    );
  }

  const totalPrice = product.basePrice * quantity;

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Link href="/products">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Products
            </Button>
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Product Image */}
          <div>
            <Card className="overflow-hidden">
              <div className="relative h-96 bg-gray-100">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  className="object-cover"
                  priority
                />
                {product.grade && (
                  <Badge className="absolute top-4 right-4 bg-green-600 text-lg px-3 py-1">
                    Grade {product.grade}
                  </Badge>
                )}
              </div>
            </Card>
          </div>

          {/* Product Details */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
              <p className="text-xl text-gray-600">{product.nameHindi}</p>
              {product.nameLocal && (
                <p className="text-lg text-gray-500">({product.nameLocal})</p>
              )}
            </div>

            {/* Category */}
            <div>
              <Badge variant="outline" className="text-sm">
                {product.category.name}
              </Badge>
            </div>

            {/* Price */}
            <div className="border-t border-b py-4">
              <div className="flex items-baseline gap-3">
                <span className="text-4xl font-bold text-green-700">
                  {formatPrice(product.basePrice)}
                </span>
                <span className="text-xl text-gray-500">/ {product.unit.toLowerCase()}</span>
              </div>
            </div>

            {/* Description */}
            {product.description && (
              <div>
                <h3 className="font-semibold text-lg mb-2">Description</h3>
                <p className="text-gray-600">{product.description}</p>
              </div>
            )}

            {/* Product Info */}
            <Card>
              <CardContent className="pt-6 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin className="h-5 w-5" />
                    <span className="font-medium">Origin:</span>
                  </div>
                  <span className="text-gray-900">{product.origin || "India"}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Package className="h-5 w-5" />
                    <span className="font-medium">Stock:</span>
                  </div>
                  <span className="text-green-600 font-semibold">
                    {product.stockQuantity} {product.unit} available
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-gray-600 font-medium">Minimum Order:</span>
                  <span className="text-gray-900">
                    {product.minimumOrder} {product.unit}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-gray-600 font-medium">Supplier:</span>
                  <span className="text-gray-900">{product.supplier.businessName}</span>
                </div>
              </CardContent>
            </Card>

            {/* Quantity Selector */}
            <div className="space-y-4">
              <Label htmlFor="quantity" className="text-lg font-semibold">
                Quantity ({product.unit})
              </Label>
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= (product.minimumOrder || 1)}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <Input
                  id="quantity"
                  type="number"
                  value={quantity}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || product.minimumOrder || 1;
                    if (val >= product.minimumOrder && val <= product.stockQuantity) {
                      setQuantity(val);
                    }
                  }}
                  min={product.minimumOrder}
                  max={product.stockQuantity}
                  className="w-24 text-center text-lg font-semibold"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handleQuantityChange(1)}
                  disabled={quantity >= product.stockQuantity}
                >
                  <Plus className="h-4 w-4" />
                </Button>
                <div className="ml-auto text-right">
                  <div className="text-sm text-gray-600">Total</div>
                  <div className="text-2xl font-bold text-green-700">
                    {formatPrice(totalPrice)}
                  </div>
                </div>
              </div>
            </div>

            {/* Add to Cart Button */}
            <Button
              onClick={handleAddToCart}
              disabled={!product.isInStock}
              className="w-full h-14 text-lg"
              size="lg"
            >
              <ShoppingCart className="h-5 w-5 mr-2" />
              Add to Cart
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
