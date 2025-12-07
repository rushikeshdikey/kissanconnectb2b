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
  CheckCircle2,
  Minus,
  Plus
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

  const handleIncrementDecrement = (productId: string, amount: number) => {
    const currentPrice = priceUpdates[productId] || 0;
    const newPrice = Math.max(0, currentPrice + amount);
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
      <div className="space-y-4 p-4">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Fixed Header */}
      <div className="bg-white border-b sticky top-0 z-10 shadow-sm">
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-900">Daily Pricing</h1>
              <p className="text-xs md:text-sm text-gray-600 mt-0.5">Update today's mandi rates</p>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1.5 text-xs md:text-sm text-gray-600">
                <Clock className="h-3.5 w-3.5 md:h-4 md:w-4" />
                <span className="font-medium">{currentTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              {is3AMWindow() && (
                <Badge className="bg-amber-500 mt-1 text-xs">
                  <AlertCircle className="h-3 w-3 mr-1" />
                  Active Window
                </Badge>
              )}
            </div>
          </div>

          {/* Quick Stats - Horizontal on Mobile */}
          <div className="grid grid-cols-3 gap-2 mb-3">
            <div className="bg-gray-50 rounded-lg p-2.5">
              <div className="text-xs text-gray-600">Products</div>
              <div className="text-lg md:text-xl font-bold">{products.length}</div>
            </div>
            <div className="bg-amber-50 rounded-lg p-2.5">
              <div className="text-xs text-gray-600">Changed</div>
              <div className="text-lg md:text-xl font-bold text-amber-600">{changedCount}</div>
            </div>
            <div className={`rounded-lg p-2.5 ${changedCount > 0 ? 'bg-green-50' : 'bg-gray-50'}`}>
              <div className="text-xs text-gray-600">Status</div>
              <div className="flex items-center gap-1 mt-0.5">
                {changedCount > 0 ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    <span className="text-xs font-medium text-green-600">Ready</span>
                  </>
                ) : (
                  <span className="text-sm text-gray-400">-</span>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleReset}
              disabled={saving}
              className="flex-1 h-11"
            >
              <RefreshCw className="h-4 w-4 mr-1.5" />
              Reset
            </Button>
            <Button
              onClick={handleSaveAll}
              disabled={saving || changedCount === 0}
              className="flex-1 h-11 bg-green-600 hover:bg-green-700 text-white font-semibold"
            >
              <Save className="h-4 w-4 mr-1.5" />
              {saving ? "Saving..." : changedCount > 0 ? `Save (${changedCount})` : "Save All"}
            </Button>
          </div>
        </div>
      </div>

      {/* Products List */}
      <div className="p-4 space-y-3">
        {products.map((product) => {
          const variance = calculateVariance(product.id);
          const currentPrice = priceUpdates[product.id] || (product.basePrice / 100);
          const hasChanged = (currentPrice * 100) !== product.basePrice;

          return (
            <Card
              key={product.id}
              className={`${hasChanged ? 'border-2 border-amber-400 shadow-md' : 'border border-gray-200'} transition-all`}
            >
              <CardContent className="p-4">
                {/* Product Header */}
                <div className="flex items-start gap-3 mb-4">
                  {/* Product Image */}
                  <div className="w-16 h-16 md:w-20 md:h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 border-2 border-gray-200">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Product Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-base md:text-lg text-gray-900 leading-tight">{product.name}</h3>
                    <p className="text-sm text-gray-600 mt-0.5">{product.nameHindi}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="text-xs text-gray-500">Current:</div>
                      <div className="text-sm font-semibold text-gray-600">
                        ₹{(product.basePrice / 100).toFixed(2)}/{product.unit.toLowerCase()}
                      </div>
                    </div>
                  </div>

                  {/* Variance Badge */}
                  {variance !== 0 && (
                    <div className={`px-2.5 py-1 rounded-full flex items-center gap-1 ${
                      variance > 0 ? 'bg-red-100' : 'bg-green-100'
                    }`}>
                      {variance > 0 ? (
                        <TrendingUp className={`h-3.5 w-3.5 ${variance > 0 ? 'text-red-600' : 'text-green-600'}`} />
                      ) : (
                        <TrendingDown className={`h-3.5 w-3.5 ${variance > 0 ? 'text-red-600' : 'text-green-600'}`} />
                      )}
                      <span className={`text-xs font-bold ${variance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {variance > 0 ? '+' : ''}{variance.toFixed(1)}%
                      </span>
                    </div>
                  )}
                </div>

                {/* Quick Adjust Buttons */}
                <div className="grid grid-cols-4 gap-2 mb-3">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleQuickAdjust(product.id, -10)}
                    className="h-9 text-xs font-semibold text-green-700 border-green-300 hover:bg-green-50"
                  >
                    -10%
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleQuickAdjust(product.id, -5)}
                    className="h-9 text-xs font-semibold text-green-600 border-green-200 hover:bg-green-50"
                  >
                    -5%
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleQuickAdjust(product.id, 5)}
                    className="h-9 text-xs font-semibold text-red-600 border-red-200 hover:bg-red-50"
                  >
                    +5%
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleQuickAdjust(product.id, 10)}
                    className="h-9 text-xs font-semibold text-red-700 border-red-300 hover:bg-red-50"
                  >
                    +10%
                  </Button>
                </div>

                {/* Price Input with +/- Controls */}
                <div className="bg-gray-50 rounded-lg p-3 border-2 border-gray-200">
                  <div className="text-xs font-semibold text-gray-600 mb-2 text-center">
                    NEW PRICE (₹/{product.unit.toLowerCase()})
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleIncrementDecrement(product.id, -1)}
                      className="h-12 w-12 p-0 border-2"
                    >
                      <Minus className="h-5 w-5" />
                    </Button>

                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={currentPrice}
                      onChange={(e) => handlePriceChange(product.id, e.target.value)}
                      className="text-center font-bold text-xl h-12 border-2 border-gray-300"
                    />

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleIncrementDecrement(product.id, 1)}
                      className="h-12 w-12 p-0 border-2"
                    >
                      <Plus className="h-5 w-5" />
                    </Button>
                  </div>

                  {hasChanged && (
                    <div className="mt-2 text-center">
                      <span className="text-xs font-medium text-amber-600">
                        Changed from ₹{(product.basePrice / 100).toFixed(2)} to ₹{currentPrice.toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {products.length === 0 && (
        <div className="p-4">
          <Card>
            <CardContent className="p-12 text-center">
              <AlertCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Products Found</h3>
              <p className="text-gray-600">Add products first to manage pricing</p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
