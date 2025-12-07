"use client";

import { useCart } from "@/lib/cart-context";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Trash2, Plus, Minus, ShoppingBag, Store, MapPin, AlertCircle } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import type { CartItem } from "@/lib/cart-context";

export default function CartPage() {
  const router = useRouter();
  const { items, removeFromCart, updateQuantity, getTotalPrice, getTotalItems } = useCart();

  // Group items by supplier
  const itemsBySupplier = useMemo(() => {
    const grouped = new Map<string, {
      supplier: CartItem["product"]["supplier"];
      items: CartItem[];
      subtotal: number;
    }>();

    items.forEach((item) => {
      const supplierId = item.product.supplier.id;

      if (!grouped.has(supplierId)) {
        grouped.set(supplierId, {
          supplier: item.product.supplier,
          items: [],
          subtotal: 0,
        });
      }

      const group = grouped.get(supplierId)!;
      group.items.push(item);
      group.subtotal += item.product.basePrice * item.quantity;
    });

    return Array.from(grouped.values());
  }, [items]);

  const handleCheckout = () => {
    // Check if all suppliers meet minimum order value
    const suppliersNotMeetingMinimum = itemsBySupplier.filter(
      group => group.subtotal < group.supplier.minOrderValue
    );

    if (suppliersNotMeetingMinimum.length > 0) {
      const supplierNames = suppliersNotMeetingMinimum
        .map(g => g.supplier.businessName)
        .join(", ");

      // Scroll to the first supplier that doesn't meet minimum
      const firstSupplierCard = document.getElementById(
        `supplier-${suppliersNotMeetingMinimum[0].supplier.id}`
      );
      if (firstSupplierCard) {
        firstSupplierCard.scrollIntoView({ behavior: "smooth", block: "center" });
      }

      return;
    }

    router.push("/checkout");
  };

  // Check if all suppliers meet minimum order value
  const allSuppliersMetMinimum = useMemo(() => {
    return itemsBySupplier.every(
      group => group.subtotal >= group.supplier.minOrderValue
    );
  }, [itemsBySupplier]);

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <Link href="/products">
            <Button variant="ghost" size="sm" className="mb-6">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Products
            </Button>
          </Link>

          <div className="flex flex-col items-center justify-center py-20">
            <ShoppingBag className="h-24 w-24 text-gray-300 mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Your cart is empty</h2>
            <p className="text-gray-600 mb-6">Add some products to get started</p>
            <Link href="/products">
              <Button size="lg">Browse Products</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Link href="/products">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Continue Shopping
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-4">
            Shopping Cart ({getTotalItems()} items)
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items - Grouped by Supplier */}
          <div className="lg:col-span-2 space-y-6">
            {itemsBySupplier.map((supplierGroup) => {
              const meetsMinOrder = supplierGroup.subtotal >= supplierGroup.supplier.minOrderValue;

              return (
                <Card
                  key={supplierGroup.supplier.id}
                  id={`supplier-${supplierGroup.supplier.id}`}
                  className="border-2 scroll-mt-24"
                >
                  {/* Supplier Header */}
                  <div className="bg-gray-50 px-4 py-3 border-b">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <Store className="h-5 w-5 text-gray-600 mt-1" />
                        <div>
                          <h3 className="font-semibold text-lg text-gray-900">
                            {supplierGroup.supplier.businessName}
                          </h3>
                          <div className="flex items-center gap-1 text-sm text-gray-600 mt-1">
                            <MapPin className="h-3 w-3" />
                            <span>{supplierGroup.supplier.city}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-gray-600">Subtotal</div>
                        <div className="text-lg font-bold text-green-700">
                          {formatPrice(supplierGroup.subtotal)}
                        </div>
                      </div>
                    </div>

                    {/* Minimum Order Warning */}
                    {!meetsMinOrder && (
                      <div className="flex items-center gap-2 mt-3 p-2 bg-amber-50 border border-amber-200 rounded-md">
                        <AlertCircle className="h-4 w-4 text-amber-600 flex-shrink-0" />
                        <p className="text-xs text-amber-800">
                          Minimum order value: {formatPrice(supplierGroup.supplier.minOrderValue)}.
                          Add {formatPrice(supplierGroup.supplier.minOrderValue - supplierGroup.subtotal)} more to meet minimum.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Supplier Products */}
                  <CardContent className="p-4 space-y-4">
                    {supplierGroup.items.map((item) => (
                      <div key={item.product.id} className="border-b last:border-b-0 pb-4 last:pb-0">
                        <div className="flex gap-4">
                          {/* Product Image */}
                          <Link href={`/products/${item.product.slug}`} className="flex-shrink-0">
                            <div className="relative h-24 w-24 bg-gray-100 rounded-lg overflow-hidden">
                              <Image
                                src={item.product.image}
                                alt={item.product.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                          </Link>

                          {/* Product Details */}
                          <div className="flex-1 min-w-0">
                            <Link href={`/products/${item.product.slug}`}>
                              <h4 className="font-semibold text-base text-gray-900 mb-1">
                                {item.product.name}
                              </h4>
                              <p className="text-sm text-gray-600">{item.product.nameHindi}</p>
                            </Link>

                            <div className="flex items-baseline gap-2 mt-2">
                              <span className="text-lg font-bold text-green-700">
                                {formatPrice(item.product.basePrice)}
                              </span>
                              <span className="text-sm text-gray-500">/ {item.product.unit.toLowerCase()}</span>
                            </div>

                            {/* Quantity Controls */}
                            <div className="flex items-center gap-3 mt-3">
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                                disabled={item.quantity <= item.product.minimumOrder}
                              >
                                <Minus className="h-3 w-3" />
                              </Button>

                              <Input
                                type="number"
                                value={item.quantity}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value) || item.product.minimumOrder;
                                  updateQuantity(item.product.id, val);
                                }}
                                min={item.product.minimumOrder}
                                max={item.product.stockQuantity}
                                className="w-20 h-8 text-center"
                              />

                              <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                                disabled={item.quantity >= item.product.stockQuantity}
                              >
                                <Plus className="h-3 w-3" />
                              </Button>

                              <span className="text-sm text-gray-500 ml-2">
                                {item.product.unit}
                              </span>
                            </div>

                            <div className="flex items-center justify-between mt-3">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => removeFromCart(item.product.id)}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Remove
                              </Button>

                              <div className="text-right">
                                <div className="text-sm text-gray-600">Item Total</div>
                                <div className="text-base font-bold text-gray-900">
                                  {formatPrice(item.product.basePrice * item.quantity)}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h2>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>Items ({getTotalItems()})</span>
                    <span>{formatPrice(getTotalPrice())}</span>
                  </div>

                  <div className="flex justify-between text-gray-600">
                    <span>Delivery</span>
                    <span className="text-green-600">Calculated at checkout</span>
                  </div>

                  <div className="border-t pt-3 mt-3">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span className="text-green-700">{formatPrice(getTotalPrice())}</span>
                    </div>
                  </div>
                </div>

                <Button
                  onClick={handleCheckout}
                  disabled={!allSuppliersMetMinimum}
                  className="w-full h-12 text-lg"
                  size="lg"
                >
                  Proceed to Checkout
                </Button>

                {!allSuppliersMetMinimum && (
                  <div className="flex items-start gap-2 mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                    <AlertCircle className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-800">
                      Please meet minimum order values for all suppliers to proceed to checkout.
                    </p>
                  </div>
                )}

                {allSuppliersMetMinimum && (
                  <p className="text-xs text-gray-500 text-center mt-4">
                    Delivery charges will be calculated based on your location
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
