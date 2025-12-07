"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  TrendingUp,
  TrendingDown,
  Clock,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle2
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { toast } from "react-hot-toast";

interface Product {
  id: string;
  name: string;
  nameHindi: string;
  image: string;
  basePrice: number;
  unit: string;
}

interface PriceUpdate {
  productId: string;
  newPrice: number;
  variance: number;
}

export default function SupplierPricingPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [priceUpdates, setPriceUpdates] = useState<Record<string, number>>({});
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    fetchProducts();

    // Update clock every minute
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/supplier/products");
      const data = await res.json();

      if (data.products) {
        setProducts(data.products);

        // Initialize price updates with current base prices
        const initialPrices: Record<string, number> = {};
        data.products.forEach((p: Product) => {
          initialPrices[p.id] = p.basePrice / 100; // Convert paise to rupees
        });
        setPriceUpdates(initialPrices);
      }
    } catch (error) {
      console.error("Failed to fetch products:", error);
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  const handlePriceChange = (productId: string, value: string) => {
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue >= 0) {
      setPriceUpdates(prev => ({
        ...prev,
        [productId]: numValue
      }));
    }
  };

  const calculateVariance = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (!product) return 0;

    const oldPrice = product.basePrice / 100;
    const newPrice = priceUpdates[productId] || oldPrice;
    return ((newPrice - oldPrice) / oldPrice) * 100;
  };

  const handleQuickAdjust = (productId: string, percentage: number) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const currentPrice = product.basePrice / 100;
    const newPrice = currentPrice * (1 + percentage / 100);
    setPriceUpdates(prev => ({
      ...prev,
      [productId]: Math.round(newPrice * 100) / 100
    }));
  };

  const handleSaveAll = async () => {
    setSaving(true);

    try {
      const updates = Object.entries(priceUpdates)
        .filter(([productId, newPrice]) => {
          const product = products.find(p => p.id === productId);
          return product && (newPrice * 100) !== product.basePrice;
        })
        .map(([productId, newPrice]) => ({
          productId,
          newPrice: Math.round(newPrice * 100), // Convert to paise
        }));

      if (updates.length === 0) {
        toast.error("No price changes to save");
        return;
      }

      const res = await fetch("/api/supplier/pricing/bulk-update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to update prices");
      }

      toast.success(`Updated ${data.updated} product prices!`);
      await fetchProducts(); // Refresh products
    } catch (error: any) {
      console.error("Save error:", error);
      toast.error(error.message || "Failed to update prices");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    const resetPrices: Record<string, number> = {};
    products.forEach((p) => {
      resetPrices[p.id] = p.basePrice / 100;
    });
    setPriceUpdates(resetPrices);
    toast.success("Reset to original prices");
  };

  const is3AMWindow = () => {
    const hour = currentTime.getHours();
    const minute = currentTime.getMinutes();
    return (hour === 3 && minute >= 0 && minute <= 59) ||
           (hour === 4 && minute === 0);
  };

  const changedCount = Object.entries(priceUpdates).filter(([productId, newPrice]) => {
    const product = products.find(p => p.id === productId);
    return product && (newPrice * 100) !== product.basePrice;
  }).length;

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Daily Pricing Update</h1>
          <p className="text-gray-600 mt-1">Update product prices based on today's mandi rates</p>
        </div>

        <div className="text-right">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Clock className="h-4 w-4" />
            <span>{currentTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
          {is3AMWindow() && (
            <Badge className="bg-amber-500 mt-1">
              <AlertCircle className="h-3 w-3 mr-1" />
              Pricing Window Active
            </Badge>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-gray-600">Total Products</div>
            <div className="text-2xl font-bold">{products.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-gray-600">Prices Changed</div>
            <div className="text-2xl font-bold text-amber-600">{changedCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-gray-600">Ready to Save</div>
            <div className="text-2xl font-bold text-green-600">
              {changedCount > 0 ? <CheckCircle2 className="h-8 w-8" /> : "-"}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Make quick adjustments to all products or individual items below
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleReset}
                disabled={saving}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Reset All
              </Button>
              <Button
                onClick={handleSaveAll}
                disabled={saving || changedCount === 0}
                className="bg-green-600 hover:bg-green-700"
              >
                <Save className="h-4 w-4 mr-2" />
                {saving ? "Saving..." : `Save Changes (${changedCount})`}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Products List */}
      <div className="grid gap-4">
        {products.map((product) => {
          const variance = calculateVariance(product.id);
          const currentPrice = priceUpdates[product.id] || (product.basePrice / 100);
          const hasChanged = (currentPrice * 100) !== product.basePrice;

          return (
            <Card key={product.id} className={hasChanged ? "border-amber-300" : ""}>
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  {/* Product Image */}
                  <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Product Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900">{product.name}</h3>
                    <p className="text-sm text-gray-600">{product.nameHindi}</p>
                  </div>

                  {/* Old Price */}
                  <div className="text-right">
                    <div className="text-xs text-gray-500">Current Price</div>
                    <div className="text-sm font-medium line-through text-gray-400">
                      ₹{(product.basePrice / 100).toFixed(2)}/{product.unit.toLowerCase()}
                    </div>
                  </div>

                  {/* Quick Adjust */}
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleQuickAdjust(product.id, -10)}
                      className="text-xs px-2"
                    >
                      -10%
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleQuickAdjust(product.id, -5)}
                      className="text-xs px-2"
                    >
                      -5%
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleQuickAdjust(product.id, 5)}
                      className="text-xs px-2"
                    >
                      +5%
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleQuickAdjust(product.id, 10)}
                      className="text-xs px-2"
                    >
                      +10%
                    </Button>
                  </div>

                  {/* New Price Input */}
                  <div className="w-32">
                    <div className="text-xs text-gray-500 mb-1">New Price (₹)</div>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={currentPrice}
                      onChange={(e) => handlePriceChange(product.id, e.target.value)}
                      className="text-right font-semibold"
                    />
                  </div>

                  {/* Variance */}
                  <div className="w-24 text-right">
                    <div className="text-xs text-gray-500 mb-1">Change</div>
                    {variance !== 0 && (
                      <div className={`flex items-center justify-end gap-1 font-semibold ${
                        variance > 0 ? "text-red-600" : "text-green-600"
                      }`}>
                        {variance > 0 ? (
                          <TrendingUp className="h-4 w-4" />
                        ) : (
                          <TrendingDown className="h-4 w-4" />
                        )}
                        <span>{Math.abs(variance).toFixed(1)}%</span>
                      </div>
                    )}
                    {variance === 0 && (
                      <span className="text-gray-400 text-sm">-</span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {products.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Products Found</h3>
            <p className="text-gray-600">Add products first to manage pricing</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
