"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DollarSign,
  ShoppingBag,
  Users,
  TrendingUp,
  Package,
  Percent,
  Loader2,
  BarChart3,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import Image from "next/image";
import toast from "react-hot-toast";

interface AnalyticsData {
  totalRevenue: number;
  monthlyRevenue: number;
  totalCustomers: number;
  repeatCustomers: number;
  repeatCustomerRate: number;
  averageOrderValue: number;
  onTimeDeliveryRate: number;
}

interface TopProduct {
  id: string;
  name: string;
  nameHindi: string;
  image: string;
  totalRevenue: number;
  totalOrders: number;
  totalQuantitySold: number;
  unit: string;
}

interface ChartDataPoint {
  date: string;
  revenue: number;
  orders: number;
}

interface StatusBreakdown {
  status: string;
  count: number;
}

export default function SupplierAnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [statusBreakdown, setStatusBreakdown] = useState<StatusBreakdown[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/supplier/analytics");
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to fetch analytics");
      }

      setAnalytics(data.analytics);
      setTopProducts(data.topProducts || []);
      setChartData(data.chartData || []);
      setStatusBreakdown(data.statusBreakdown || []);
    } catch (error: any) {
      console.error("Failed to fetch analytics:", error);
      toast.error(error.message || "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: "bg-yellow-100 text-yellow-800",
      CONFIRMED: "bg-blue-100 text-blue-800",
      PREPARING: "bg-purple-100 text-purple-800",
      OUT_FOR_DELIVERY: "bg-indigo-100 text-indigo-800",
      DELIVERED: "bg-green-100 text-green-800",
      CANCELLED: "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
        <p className="text-gray-600 mt-1">Track your business performance and insights</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Revenue */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Revenue
            </CardTitle>
            <DollarSign className="h-5 w-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {formatPrice(analytics?.totalRevenue || 0)}
            </div>
            <p className="text-xs text-gray-500 mt-1">All time earnings</p>
          </CardContent>
        </Card>

        {/* Monthly Revenue */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Monthly Revenue
            </CardTitle>
            <TrendingUp className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {formatPrice(analytics?.monthlyRevenue || 0)}
            </div>
            <p className="text-xs text-gray-500 mt-1">Current month</p>
          </CardContent>
        </Card>

        {/* Total Customers */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Customers
            </CardTitle>
            <Users className="h-5 w-5 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {analytics?.totalCustomers || 0}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {analytics?.repeatCustomers || 0} repeat customers
            </p>
          </CardContent>
        </Card>

        {/* Average Order Value */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Avg Order Value
            </CardTitle>
            <ShoppingBag className="h-5 w-5 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {formatPrice(analytics?.averageOrderValue || 0)}
            </div>
            <p className="text-xs text-gray-500 mt-1">Per order</p>
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Repeat Customer Rate */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Repeat Customer Rate
            </CardTitle>
            <Percent className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {analytics?.repeatCustomerRate.toFixed(1)}%
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {analytics?.repeatCustomers || 0} of {analytics?.totalCustomers || 0} customers
            </p>
          </CardContent>
        </Card>

        {/* On-Time Delivery Rate */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              On-Time Delivery Rate
            </CardTitle>
            <Package className="h-5 w-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {analytics?.onTimeDeliveryRate.toFixed(1)}%
            </div>
            <p className="text-xs text-gray-500 mt-1">Delivery performance</p>
          </CardContent>
        </Card>
      </div>

      {/* Top Products */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Top Selling Products
          </CardTitle>
        </CardHeader>
        <CardContent>
          {topProducts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Package className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>No product data available yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {topProducts.map((product, index) => (
                <div key={product.id} className="flex items-center gap-4 p-4 border rounded-lg">
                  <div className="flex-shrink-0 text-2xl font-bold text-gray-400">
                    #{index + 1}
                  </div>
                  <div className="relative h-16 w-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{product.name}</h3>
                    <p className="text-sm text-gray-600">{product.nameHindi}</p>
                    <div className="flex gap-4 mt-1 text-xs text-gray-500">
                      <span>{product.totalOrders} orders</span>
                      <span>
                        {product.totalQuantitySold} {product.unit} sold
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-green-600">
                      {formatPrice(product.totalRevenue)}
                    </div>
                    <p className="text-xs text-gray-500">Revenue</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Order Status Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Order Status Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          {statusBreakdown.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <ShoppingBag className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>No order data available yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {statusBreakdown.map((item) => (
                <div key={item.status} className="text-center p-4 border rounded-lg">
                  <Badge className={`${getStatusColor(item.status)} mb-2`}>
                    {item.status}
                  </Badge>
                  <div className="text-2xl font-bold text-gray-900">{item.count}</div>
                  <p className="text-xs text-gray-500 mt-1">orders</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Revenue Trend - Simple List */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Revenue Trend (Last 30 Days)</CardTitle>
        </CardHeader>
        <CardContent>
          {chartData.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <TrendingUp className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>No revenue data available yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {chartData.slice(-7).reverse().map((dataPoint) => (
                <div
                  key={dataPoint.date}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    <div className="text-sm font-medium text-gray-600">
                      {new Date(dataPoint.date).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                    </div>
                    <Badge variant="outline">{dataPoint.orders} orders</Badge>
                  </div>
                  <div className="text-lg font-bold text-green-600">
                    {formatPrice(dataPoint.revenue)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
