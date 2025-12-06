"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PriceTrackingChart } from "@/components/price-tracking-chart";
import { Loader2, Search, TrendingUp, Bell } from "lucide-react";
import toast from "react-hot-toast";

interface Product {
  id: string;
  name: string;
  nameHindi: string;
  unit: string;
  basePrice: number;
  category: {
    name: string;
    nameHindi: string;
  };
}

interface PriceHistory {
  id: string;
  price: number;
  priceChange: number | null;
  changePercent: number | null;
  reason: string | null;
  createdAt: string;
}

interface PriceStats {
  currentPrice: number;
  minPrice: number;
  maxPrice: number;
  avgPrice: number;
  priceChange: number;
  priceChangePercent: number;
}

interface PriceData {
  product: {
    id: string;
    name: string;
    nameHindi: string;
    unit: string;
  };
  currentPrice: number;
  history: PriceHistory[];
  stats: PriceStats;
}

export default function PriceTrackingPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [priceData, setPriceData] = useState<PriceData | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [days, setDays] = useState<string>("30");
  const [targetPrice, setTargetPrice] = useState<string>("");
  const [settingAlert, setSettingAlert] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      setProducts(data.products || []);
    } catch (error) {
      console.error("Failed to fetch products:", error);
      toast.error("Failed to load products");
    }
  };

  const fetchPriceHistory = async (productId: string) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/price-history?productId=${productId}&days=${days}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to fetch price history");
      }

      setPriceData(data);
    } catch (error: any) {
      console.error("Failed to fetch price history:", error);
      toast.error(error.message || "Failed to load price history");
    } finally {
      setLoading(false);
    }
  };

  const handleProductSelect = (productId: string) => {
    setSelectedProductId(productId);
    const product = products.find((p) => p.id === productId);
    setSelectedProduct(product || null);
    setTargetPrice(""); // Reset target price
    if (productId) {
      fetchPriceHistory(productId);
    } else {
      setPriceData(null);
    }
  };

  const handleDaysChange = (newDays: string) => {
    setDays(newDays);
    if (selectedProductId) {
      fetchPriceHistory(selectedProductId);
    }
  };

  const handleSetAlert = async () => {
    if (!selectedProductId || !targetPrice) {
      toast.error("Please enter a target price");
      return;
    }

    const targetPriceInPaise = parseFloat(targetPrice) * 100;

    if (targetPriceInPaise <= 0) {
      toast.error("Target price must be greater than 0");
      return;
    }

    try {
      setSettingAlert(true);
      const res = await fetch("/api/price-alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: selectedProductId,
          targetPrice: targetPriceInPaise,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to set price alert");
      }

      toast.success("Price alert set successfully!");
      setTargetPrice("");
    } catch (error: any) {
      console.error("Failed to set price alert:", error);
      toast.error(error.message || "Failed to set price alert");
    } finally {
      setSettingAlert(false);
    }
  };

  // Filter products based on search term
  const filteredProducts = products.filter((product) => {
    const search = searchTerm.toLowerCase();
    return (
      product.name.toLowerCase().includes(search) ||
      product.nameHindi.includes(search) ||
      product.category.name.toLowerCase().includes(search)
    );
  });

  return (
    <div className="space-y-6 p-4">
      <div className="flex items-center gap-2">
        <TrendingUp className="h-6 w-6 text-green-600" />
        <h1 className="text-2xl font-bold">Price Tracking</h1>
      </div>

      {/* Product Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Product to Track</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="search">Search Products</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Search by name or category..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="days">Time Period</Label>
              <Select value={days} onValueChange={handleDaysChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="60">Last 60 days</SelectItem>
                  <SelectItem value="90">Last 90 days</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="product">Select Product</Label>
            <Select value={selectedProductId} onValueChange={handleProductSelect}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a product..." />
              </SelectTrigger>
              <SelectContent>
                {filteredProducts.length === 0 ? (
                  <div className="p-4 text-center text-sm text-gray-500">
                    No products found
                  </div>
                ) : (
                  filteredProducts.map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name} ({product.nameHindi}) - ₹
                      {(product.basePrice / 100).toFixed(2)}/{product.unit}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-green-600" />
        </div>
      )}

      {/* Price Chart */}
      {!loading && priceData && (
        <PriceTrackingChart
          productName={priceData.product.name}
          productNameHindi={priceData.product.nameHindi}
          unit={priceData.product.unit}
          history={priceData.history}
          stats={priceData.stats}
        />
      )}

      {/* Price Alert Section */}
      {selectedProduct && priceData && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-blue-600" />
              <CardTitle>Set Price Alert</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Get notified when the price of {selectedProduct.name} drops to or below your
                target price.
              </p>
              <div className="flex gap-4">
                <div className="flex-1">
                  <Label htmlFor="targetPrice">
                    Target Price (₹ per {priceData.product.unit})
                  </Label>
                  <Input
                    id="targetPrice"
                    type="number"
                    value={targetPrice}
                    onChange={(e) => setTargetPrice(e.target.value)}
                    placeholder={`Current: ₹${(priceData.currentPrice / 100).toFixed(2)}`}
                    min="1"
                    step="0.01"
                  />
                </div>
                <div className="flex items-end">
                  <Button onClick={handleSetAlert} disabled={settingAlert}>
                    {settingAlert ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Setting...
                      </>
                    ) : (
                      <>
                        <Bell className="h-4 w-4 mr-2" />
                        Set Alert
                      </>
                    )}
                  </Button>
                </div>
              </div>
              <p className="text-xs text-gray-500">
                Current price: ₹{(priceData.currentPrice / 100).toFixed(2)} per{" "}
                {priceData.product.unit}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!loading && !priceData && !selectedProductId && (
        <Card>
          <CardContent className="py-12 text-center">
            <TrendingUp className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Track Product Prices</h3>
            <p className="text-gray-500 mb-4">
              Select a product to view its price history and trends over time
            </p>
          </CardContent>
        </Card>
      )}

      {/* Price Tracking Info */}
      <Card>
        <CardHeader>
          <CardTitle>About Price Tracking</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm text-gray-600">
            <p>
              <strong className="text-gray-900">How it works:</strong> We track price
              changes for all products over time. This helps you identify the best time to
              purchase and plan your budget effectively.
            </p>
            <p>
              <strong className="text-gray-900">Price alerts:</strong> Set up
              notifications to get alerted when prices drop below your target price.
              You'll receive a notification via WhatsApp and in-app.
            </p>
            <p>
              <strong className="text-gray-900">Trends:</strong> View price trends to
              understand seasonal variations and market conditions.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
