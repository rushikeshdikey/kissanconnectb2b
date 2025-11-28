"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  UserCog,
  Package,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import Link from "next/link";
import toast from "react-hot-toast";

interface AdminStats {
  totalVendors: number;
  totalSuppliers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  pendingVendors: number;
  pendingSuppliers: number;
  pendingOrders: number;
  activeProducts: number;
  revenueGrowth: number;
  ordersGrowth: number;
}

interface RecentActivity {
  id: string;
  type: "vendor" | "supplier" | "order" | "product";
  message: string;
  createdAt: string;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/admin/dashboard/stats");

      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
        setRecentActivity(data.recentActivity || []);
      } else {
        toast.error("Failed to load dashboard data");
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-red-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Overview of your B2B marketplace platform
        </p>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Vendors */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Vendors
            </CardTitle>
            <Users className="h-5 w-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {stats?.totalVendors || 0}
            </div>
            {stats && stats.pendingVendors > 0 && (
              <Link href="/admin/vendors?status=pending">
                <p className="text-xs text-orange-600 hover:underline mt-1 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {stats.pendingVendors} pending approval
                </p>
              </Link>
            )}
          </CardContent>
        </Card>

        {/* Total Suppliers */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Suppliers
            </CardTitle>
            <UserCog className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {stats?.totalSuppliers || 0}
            </div>
            {stats && stats.pendingSuppliers > 0 && (
              <Link href="/admin/suppliers?status=pending">
                <p className="text-xs text-orange-600 hover:underline mt-1 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {stats.pendingSuppliers} pending approval
                </p>
              </Link>
            )}
          </CardContent>
        </Card>

        {/* Total Products */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Products
            </CardTitle>
            <Package className="h-5 w-5 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {stats?.totalProducts || 0}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {stats?.activeProducts || 0} active
            </p>
          </CardContent>
        </Card>

        {/* Total Orders */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Orders
            </CardTitle>
            <ShoppingBag className="h-5 w-5 text-indigo-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {stats?.totalOrders || 0}
            </div>
            {stats && stats.ordersGrowth !== 0 && (
              <p className={`text-xs flex items-center gap-1 mt-1 ${
                stats.ordersGrowth > 0 ? "text-green-600" : "text-red-600"
              }`}>
                {stats.ordersGrowth > 0 ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {Math.abs(stats.ordersGrowth)}% from last month
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Revenue and Pending Orders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Total Revenue */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold">
              Total Platform Revenue
            </CardTitle>
            <DollarSign className="h-6 w-6 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">
              {formatPrice(stats?.totalRevenue || 0)}
            </div>
            {stats && stats.revenueGrowth !== 0 && (
              <p className={`text-sm flex items-center gap-1 mt-2 ${
                stats.revenueGrowth > 0 ? "text-green-600" : "text-red-600"
              }`}>
                {stats.revenueGrowth > 0 ? (
                  <TrendingUp className="h-4 w-4" />
                ) : (
                  <TrendingDown className="h-4 w-4" />
                )}
                {Math.abs(stats.revenueGrowth)}% from last month
              </p>
            )}
          </CardContent>
        </Card>

        {/* Pending Orders */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold">
              Orders Requiring Attention
            </CardTitle>
            <Clock className="h-6 w-6 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">
              {stats?.pendingOrders || 0}
            </div>
            <Link href="/admin/orders?status=PENDING">
              <p className="text-sm text-orange-600 hover:underline mt-2">
                View pending orders →
              </p>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href="/admin/vendors"
              className="flex items-center gap-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Users className="h-8 w-8 text-green-600" />
              <div>
                <p className="font-semibold text-gray-900">Manage Vendors</p>
                <p className="text-xs text-gray-500">View & approve vendors</p>
              </div>
            </Link>

            <Link
              href="/admin/suppliers"
              className="flex items-center gap-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
            >
              <UserCog className="h-8 w-8 text-blue-600" />
              <div>
                <p className="font-semibold text-gray-900">Manage Suppliers</p>
                <p className="text-xs text-gray-500">View & approve suppliers</p>
              </div>
            </Link>

            <Link
              href="/admin/products"
              className="flex items-center gap-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Package className="h-8 w-8 text-purple-600" />
              <div>
                <p className="font-semibold text-gray-900">Moderate Products</p>
                <p className="text-xs text-gray-500">Review product listings</p>
              </div>
            </Link>

            <Link
              href="/admin/orders"
              className="flex items-center gap-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
            >
              <ShoppingBag className="h-8 w-8 text-indigo-600" />
              <div>
                <p className="font-semibold text-gray-900">Monitor Orders</p>
                <p className="text-xs text-gray-500">Track all transactions</p>
              </div>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* System Alerts */}
      {stats && (stats.pendingVendors > 0 || stats.pendingSuppliers > 0) && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-900">
              <AlertCircle className="h-5 w-5" />
              Action Required
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.pendingVendors > 0 && (
                <Link href="/admin/vendors?status=pending">
                  <p className="text-sm text-orange-800 hover:underline">
                    • {stats.pendingVendors} vendor{stats.pendingVendors !== 1 ? 's' : ''} waiting for approval
                  </p>
                </Link>
              )}
              {stats.pendingSuppliers > 0 && (
                <Link href="/admin/suppliers?status=pending">
                  <p className="text-sm text-orange-800 hover:underline">
                    • {stats.pendingSuppliers} supplier{stats.pendingSuppliers !== 1 ? 's' : ''} waiting for approval
                  </p>
                </Link>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
