"use client";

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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Loader2, Truck, Package, CheckCircle, Clock, MapPin, Phone, User, Route, Navigation } from "lucide-react";
import toast from "react-hot-toast";

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  deliveryAddress: any;
  deliverySlot: string;
  confirmedAt?: string;
  packedAt?: string;
  dispatchedAt?: string;
  deliveredAt?: string;
  deliveryPersonName?: string;
  deliveryPersonPhone?: string;
  vehicleNumber?: string;
  estimatedDeliveryTime?: string;
  trackingNotes?: string;
  createdAt: string;
  vendor: {
    businessName: string;
    user: {
      name: string;
      phone: string;
    };
  };
  items: Array<{
    id: string;
    quantity: number;
    product: {
      name: string;
      nameHindi: string;
      unit: string;
    };
  }>;
}

export default function DeliveryManagementPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set());
  const [optimizing, setOptimizing] = useState(false);
  const [optimizedRoute, setOptimizedRoute] = useState<any>(null);

  const [deliveryData, setDeliveryData] = useState({
    status: "",
    deliveryPersonName: "",
    deliveryPersonPhone: "",
    vehicleNumber: "",
    estimatedDeliveryTime: "",
    trackingNotes: "",
  });

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const url = statusFilter === "all"
        ? "/api/supplier/orders"
        : `/api/supplier/orders?status=${statusFilter}`;

      const res = await fetch(url);
      const data = await res.json();
      setOrders(data.orders || []);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  const openUpdateDialog = (order: Order) => {
    setSelectedOrder(order);
    setDeliveryData({
      status: order.status,
      deliveryPersonName: order.deliveryPersonName || "",
      deliveryPersonPhone: order.deliveryPersonPhone || "",
      vehicleNumber: order.vehicleNumber || "",
      estimatedDeliveryTime: order.estimatedDeliveryTime
        ? new Date(order.estimatedDeliveryTime).toISOString().slice(0, 16)
        : "",
      trackingNotes: order.trackingNotes || "",
    });
    setDialogOpen(true);
  };

  const handleUpdateDelivery = async () => {
    if (!selectedOrder) return;

    try {
      setUpdating(true);
      const res = await fetch(`/api/supplier/orders/${selectedOrder.id}/delivery`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...deliveryData,
          estimatedDeliveryTime: deliveryData.estimatedDeliveryTime
            ? new Date(deliveryData.estimatedDeliveryTime).toISOString()
            : null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to update delivery status");
      }

      toast.success("Delivery status updated successfully!");
      setDialogOpen(false);
      fetchOrders();
    } catch (error: any) {
      console.error("Failed to update delivery:", error);
      toast.error(error.message || "Failed to update delivery status");
    } finally {
      setUpdating(false);
    }
  };

  const formatPrice = (price: number) => `₹${(price / 100).toFixed(2)}`;

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: "bg-yellow-100 text-yellow-800 border-yellow-300",
      CONFIRMED: "bg-blue-100 text-blue-800 border-blue-300",
      PREPARING: "bg-purple-100 text-purple-800 border-purple-300",
      OUT_FOR_DELIVERY: "bg-indigo-100 text-indigo-800 border-indigo-300",
      DELIVERED: "bg-green-100 text-green-800 border-green-300",
      CANCELLED: "bg-red-100 text-red-800 border-red-300",
    };
    return colors[status] || "bg-gray-100 text-gray-800 border-gray-300";
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Clock className="h-4 w-4" />;
      case "CONFIRMED":
        return <CheckCircle className="h-4 w-4" />;
      case "PREPARING":
        return <Package className="h-4 w-4" />;
      case "OUT_FOR_DELIVERY":
        return <Truck className="h-4 w-4" />;
      case "DELIVERED":
        return <CheckCircle className="h-4 w-4" />;
      default:
        return <Package className="h-4 w-4" />;
    }
  };

  const activeOrders = orders.filter(o => !["DELIVERED", "CANCELLED"].includes(o.status));
  const completedOrders = orders.filter(o => o.status === "DELIVERED");

  return (
    <div className="space-y-6 p-4">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Truck className="h-6 w-6 text-blue-600" />
          Delivery Management
        </h1>
        <p className="text-gray-500">Manage order deliveries and track status</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <Clock className="h-8 w-8 mx-auto text-yellow-600 mb-2" />
              <div className="text-2xl font-bold">{activeOrders.length}</div>
              <div className="text-sm text-gray-500">Active Orders</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <Truck className="h-8 w-8 mx-auto text-blue-600 mb-2" />
              <div className="text-2xl font-bold">
                {orders.filter(o => o.status === "OUT_FOR_DELIVERY").length}
              </div>
              <div className="text-sm text-gray-500">Out for Delivery</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <CheckCircle className="h-8 w-8 mx-auto text-green-600 mb-2" />
              <div className="text-2xl font-bold">{completedOrders.length}</div>
              <div className="text-sm text-gray-500">Delivered Today</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <Package className="h-8 w-8 mx-auto text-purple-600 mb-2" />
              <div className="text-2xl font-bold">{orders.length}</div>
              <div className="text-sm text-gray-500">Total Orders</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-2 flex-wrap">
            <Button
              variant={statusFilter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("all")}
            >
              All Orders
            </Button>
            <Button
              variant={statusFilter === "PENDING" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("PENDING")}
            >
              Pending
            </Button>
            <Button
              variant={statusFilter === "CONFIRMED" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("CONFIRMED")}
            >
              Confirmed
            </Button>
            <Button
              variant={statusFilter === "PREPARING" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("PREPARING")}
            >
              Preparing
            </Button>
            <Button
              variant={statusFilter === "OUT_FOR_DELIVERY" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("OUT_FOR_DELIVERY")}
            >
              Out for Delivery
            </Button>
            <Button
              variant={statusFilter === "DELIVERED" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("DELIVERED")}
            >
              Delivered
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Orders List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      ) : orders.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Truck className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Orders Found</h3>
            <p className="text-gray-500">No orders match the selected filter</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {orders.map((order) => (
            <Card key={order.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row gap-4">
                  {/* Order Info */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-lg">#{order.orderNumber}</h3>
                        <p className="text-sm text-gray-500">{formatDate(order.createdAt)}</p>
                      </div>
                      <Badge className={`${getStatusColor(order.status)} flex items-center gap-1`}>
                        {getStatusIcon(order.status)}
                        {order.status}
                      </Badge>
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <User className="h-4 w-4" />
                        <span>{order.vendor.businessName}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Phone className="h-4 w-4" />
                        <span>{order.vendor.user.phone}</span>
                      </div>
                      <div className="flex items-start gap-2 text-gray-600">
                        <MapPin className="h-4 w-4 mt-1" />
                        <span className="flex-1">
                          {typeof order.deliveryAddress === "string"
                            ? order.deliveryAddress
                            : order.deliveryAddress?.full || "Address not specified"}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t">
                      <div className="text-sm text-gray-600 mb-1">
                        {order.items.length} item(s)
                      </div>
                      <div className="font-bold text-lg text-green-700">
                        {formatPrice(order.total)}
                      </div>
                    </div>
                  </div>

                  {/* Delivery Status */}
                  <div className="md:w-64 space-y-3">
                    {order.deliveryPersonName && (
                      <div className="bg-blue-50 p-3 rounded-lg">
                        <div className="text-xs text-gray-600 mb-1">Delivery Person</div>
                        <div className="font-medium">{order.deliveryPersonName}</div>
                        {order.deliveryPersonPhone && (
                          <div className="text-sm text-blue-600">{order.deliveryPersonPhone}</div>
                        )}
                        {order.vehicleNumber && (
                          <div className="text-xs text-gray-600 mt-1">
                            Vehicle: {order.vehicleNumber}
                          </div>
                        )}
                      </div>
                    )}

                    {order.estimatedDeliveryTime && (
                      <div className="bg-yellow-50 p-3 rounded-lg">
                        <div className="text-xs text-gray-600 mb-1">Estimated Delivery</div>
                        <div className="font-medium text-sm">
                          {formatDate(order.estimatedDeliveryTime)}
                        </div>
                      </div>
                    )}

                    <Button
                      onClick={() => openUpdateDialog(order)}
                      className="w-full"
                      variant={order.status === "DELIVERED" ? "outline" : "default"}
                    >
                      <Truck className="h-4 w-4 mr-2" />
                      Update Delivery
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Update Delivery Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Update Delivery Status</DialogTitle>
            <DialogDescription>
              Update delivery information for order #{selectedOrder?.orderNumber}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Status */}
            <div>
              <Label htmlFor="status">Order Status *</Label>
              <Select
                value={deliveryData.status}
                onValueChange={(value) =>
                  setDeliveryData({ ...deliveryData, status: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                  <SelectItem value="PREPARING">Preparing</SelectItem>
                  <SelectItem value="OUT_FOR_DELIVERY">Out for Delivery</SelectItem>
                  <SelectItem value="DELIVERED">Delivered</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Delivery Person Name */}
            <div>
              <Label htmlFor="deliveryPersonName">Delivery Person Name</Label>
              <Input
                id="deliveryPersonName"
                value={deliveryData.deliveryPersonName}
                onChange={(e) =>
                  setDeliveryData({ ...deliveryData, deliveryPersonName: e.target.value })
                }
                placeholder="Enter delivery person name"
              />
            </div>

            {/* Delivery Person Phone */}
            <div>
              <Label htmlFor="deliveryPersonPhone">Delivery Person Phone</Label>
              <Input
                id="deliveryPersonPhone"
                type="tel"
                value={deliveryData.deliveryPersonPhone}
                onChange={(e) =>
                  setDeliveryData({ ...deliveryData, deliveryPersonPhone: e.target.value })
                }
                placeholder="+91 XXXXX XXXXX"
              />
            </div>

            {/* Vehicle Number */}
            <div>
              <Label htmlFor="vehicleNumber">Vehicle Number</Label>
              <Input
                id="vehicleNumber"
                value={deliveryData.vehicleNumber}
                onChange={(e) =>
                  setDeliveryData({ ...deliveryData, vehicleNumber: e.target.value })
                }
                placeholder="MH 12 AB 1234"
              />
            </div>

            {/* Estimated Delivery Time */}
            <div>
              <Label htmlFor="estimatedDeliveryTime">Estimated Delivery Time</Label>
              <Input
                id="estimatedDeliveryTime"
                type="datetime-local"
                value={deliveryData.estimatedDeliveryTime}
                onChange={(e) =>
                  setDeliveryData({ ...deliveryData, estimatedDeliveryTime: e.target.value })
                }
              />
            </div>

            {/* Tracking Notes */}
            <div>
              <Label htmlFor="trackingNotes">Tracking Notes</Label>
              <Textarea
                id="trackingNotes"
                value={deliveryData.trackingNotes}
                onChange={(e) =>
                  setDeliveryData({ ...deliveryData, trackingNotes: e.target.value })
                }
                placeholder="Add any notes about the delivery..."
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateDelivery} disabled={updating}>
              {updating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Delivery"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
