"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  ShoppingCart,
  MapPin,
  Package,
  Loader2,
  Minus,
  Plus,
  TruckIcon,
  Star,
  CheckCircle2,
  Info,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { ProductWithRelations } from "@/lib/types";
import toast from "react-hot-toast";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { ProductCard } from "@/components/product/product-card";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<ProductWithRelations | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<ProductWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    fetchProduct();
  }, [params.slug]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/products?search=${params.slug}`);
      const data = await res.json();
      const foundProduct = data.products?.find(
        (p: ProductWithRelations) => p.slug === params.slug
      );
      if (foundProduct) {
        setProduct(foundProduct);
        setQuantity(foundProduct.minimumOrder || 1);

        // Fetch related products from same category
        if (foundProduct.category) {
          fetchRelatedProducts(foundProduct.category.slug, foundProduct.id);
        }
      }
    } catch (error) {
      console.error("Failed to fetch product:", error);
      toast.error("Failed to load product");
    } finally {
      setLoading(false);
    }
  };

  const fetchRelatedProducts = async (categorySlug: string, excludeId: string) => {
    try {
      const res = await fetch(`/api/products?category=${categorySlug}`);
      const data = await res.json();
      const related = (data.products || [])
        .filter((p: ProductWithRelations) => p.id !== excludeId)
        .slice(0, 4);
      setRelatedProducts(related);
    } catch (error) {
      console.error("Failed to fetch related products:", error);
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
    toast.success(`Added ${quantity} ${product.unit} of ${product.name} to cart`);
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
  const images = [product.image, ...(product.images || [])];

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
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Product Images */}
          <div className="space-y-4">
            {/* Main Image */}
            <Card className="overflow-hidden">
              <div className="relative h-96 md:h-[500px] bg-gray-100">
                <Image
                  src={images[selectedImage]}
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
                {!product.isInStock && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <Badge variant="destructive" className="text-lg px-4 py-2">
                      Out of Stock
                    </Badge>
                  </div>
                )}
              </div>
            </Card>

            {/* Thumbnail Images */}
            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`relative h-20 rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImage === idx
                        ? "border-green-600 ring-2 ring-green-200"
                        : "border-gray-200 hover:border-green-400"
                    }`}
                  >
                    <Image src={img} alt={`${product.name} ${idx + 1}`} fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="space-y-6">
            {/* Title & Category */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="outline" className="text-sm">
                  {product.category.name}
                </Badge>
                {product.isInStock && (
                  <Badge variant="outline" className="text-sm text-green-600 border-green-600">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    In Stock
                  </Badge>
                )}
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                {product.name}
              </h1>
              <p className="text-xl text-gray-600">{product.nameHindi}</p>
              {product.nameLocal && (
                <p className="text-lg text-gray-500">({product.nameLocal})</p>
              )}
            </div>

            {/* Price */}
            <div className="border-t border-b py-6">
              <div className="flex items-baseline gap-3 mb-2">
                <span className="text-4xl md:text-5xl font-bold text-green-700">
                  {formatPrice(product.basePrice)}
                </span>
                <span className="text-xl text-gray-500">/ {product.unit.toLowerCase()}</span>
              </div>
              <p className="text-sm text-gray-500">Prices updated daily based on mandi rates</p>
            </div>

            {/* Description */}
            {product.description && (
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">About this product</h3>
                      <p className="text-gray-700 text-sm leading-relaxed">{product.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Product Info Grid */}
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-2">
                    <MapPin className="h-5 w-5 text-green-600" />
                    <span className="font-semibold text-gray-900">Origin</span>
                  </div>
                  <p className="text-gray-700 ml-8">{product.origin || "India"}</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-2">
                    <Package className="h-5 w-5 text-green-600" />
                    <span className="font-semibold text-gray-900">Available</span>
                  </div>
                  <p className="text-green-600 font-semibold ml-8">
                    {product.stockQuantity} {product.unit}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-2">
                    <TruckIcon className="h-5 w-5 text-green-600" />
                    <span className="font-semibold text-gray-900">Delivery</span>
                  </div>
                  <p className="text-gray-700 ml-8 text-sm">5-8 AM tomorrow</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-2">
                    <Star className="h-5 w-5 text-green-600" />
                    <span className="font-semibold text-gray-900">Supplier</span>
                  </div>
                  <p className="text-gray-700 ml-8 text-sm">{product.supplier.businessName}</p>
                </CardContent>
              </Card>
            </div>

            {/* Minimum Order Info */}
            <Card className="bg-yellow-50 border-yellow-200">
              <CardContent className="pt-6">
                <p className="text-sm text-gray-700">
                  <strong>Minimum Order:</strong> {product.minimumOrder} {product.unit}
                </p>
              </CardContent>
            </Card>

            {/* Quantity Selector */}
            <div className="space-y-4">
              <Label htmlFor="quantity" className="text-lg font-semibold">
                Quantity ({product.unit})
              </Label>
              <div className="flex items-center gap-4">
                <div className="flex items-center border-2 border-gray-300 rounded-lg">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= (product.minimumOrder || 1)}
                    className="h-12 w-12"
                  >
                    <Minus className="h-5 w-5" />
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
                    className="w-24 text-center text-xl font-bold border-0 focus-visible:ring-0"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleQuantityChange(1)}
                    disabled={quantity >= product.stockQuantity}
                    className="h-12 w-12"
                  >
                    <Plus className="h-5 w-5" />
                  </Button>
                </div>
                <div className="ml-auto text-right">
                  <div className="text-sm text-gray-600">Total Price</div>
                  <div className="text-3xl font-bold text-green-700">
                    {formatPrice(totalPrice)}
                  </div>
                </div>
              </div>
            </div>

            {/* Add to Cart Button */}
            <div className="flex gap-3">
              <Button
                onClick={handleAddToCart}
                disabled={!product.isInStock}
                className="flex-1 h-14 text-lg bg-green-600 hover:bg-green-700"
                size="lg"
              >
                <ShoppingCart className="h-5 w-5 mr-2" />
                Add to Cart
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  if (!product) return;
                  addToCart(product, quantity);
                  router.push("/checkout");
                }}
                disabled={!product.isInStock}
                className="h-14 px-8 text-lg"
                size="lg"
              >
                Buy Now
              </Button>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-16">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Similar Products</h2>
              <Link href={`/products?category=${product.category.slug}`}>
                <Button variant="outline">View All</Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard key={relatedProduct.id} product={relatedProduct} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
