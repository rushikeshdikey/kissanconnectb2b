"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Package,
  User,
  Phone,
  MapPin,
  Calendar,
  CreditCard,
  CheckCircle,
  Clock,
  XCircle,
  Loader2,
  TrendingUp,
  Download,
  Printer,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { formatPrice } from "@/lib/utils";
import toast from "react-hot-toast";
import { downloadInvoice, printInvoice } from "@/lib/invoice-generator";

interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  pricePerUnit: number;
  totalPrice: number;
  product: {
    id: string;
    name: string;
    nameHindi: string;
    unit: string;
    image: string;
  };
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  subtotal: number;
  deliveryFee: number;
  tax: number;
  discount: number;
  total: number;
  deliveryAddress: string | any;
  deliverySlot: string;
  contactPhone: string;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
  items: OrderItem[];
  vendor: {
    businessName: string;
    address: any;
    gstNumber?: string;
    user: {
      name: string;
      email: string;
      phone: string | null;
    };
  };
  supplier: {
    businessName: string;
    address: any;
    gstNumber?: string;
    fssaiNumber?: string;
  };
}

const statusColors = {
  PENDING: "bg-yellow-100 text-yellow-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  PREPARING: "bg-purple-100 text-purple-800",
  OUT_FOR_DELIVERY: "bg-indigo-100 text-indigo-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
};

const statusIcons = {
  PENDING: Clock,
  CONFIRMED: CheckCircle,
  PREPARING: Package,
  OUT_FOR_DELIVERY: TrendingUp,
  DELIVERED: CheckCircle,
  CANCELLED: XCircle,
};

const statusTimeline = [
  { key: "PENDING", label: "Order Received", icon: Clock },
  { key: "CONFIRMED", label: "Confirmed", icon: CheckCircle },
  { key: "PREPARING", label: "Preparing", icon: Package },
  { key: "OUT_FOR_DELIVERY", label: "Out for Delivery", icon: TrendingUp },
  { key: "DELIVERED", label: "Delivered", icon: CheckCircle },
];

export default function SupplierOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    if (params?.id) {
      fetchOrder();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params?.id]);

  const fetchOrder = async () => {
    if (!params?.id) return;

    try {
      setLoading(true);
      const res = await fetch(`/api/supplier/orders/${params.id}`);
      const data = await res.json();

      if (res.ok) {
        setOrder(data.order);
      } else {
        toast.error(data.error || "Failed to fetch order");
        router.push("/supplier/orders");
      }
    } catch (error) {
      console.error("Failed to fetch order:", error);
      toast.error("Failed to load order");
      router.push("/supplier/orders");
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (newStatus: string) => {
    if (!order) return;

    try {
      setUpdatingStatus(true);

      const res = await fetch(`/api/supplier/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to update status");
      }

      toast.success("Order status updated successfully!");
      fetchOrder();
    } catch (error: any) {
      console.error("Update status error:", error);
      toast.error(error.message || "Failed to update order status");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDownloadInvoice = () => {
    if (!order) return;

    try {
      const invoiceData = {
        orderNumber: order.orderNumber,
        createdAt: new Date(order.createdAt),
        vendor: order.vendor,
        supplier: order.supplier,
        items: order.items.map(item => ({
          name: item.product.name,
          nameHindi: item.product.nameHindi,
          quantity: item.quantity,
          unit: item.product.unit,
          pricePerUnit: item.pricePerUnit,
          total: item.totalPrice,
        })),
        subtotal: order.subtotal || order.totalAmount,
        deliveryFee: order.deliveryFee || 0,
        tax: order.tax || 0,
        discount: order.discount || 0,
        total: order.total || order.totalAmount,
        deliveryAddress: order.deliveryAddress,
        deliverySlot: new Date(order.deliverySlot || order.createdAt),
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus || "PENDING",
      };

      downloadInvoice(invoiceData);
      toast.success("Invoice downloaded successfully!");
    } catch (error) {
      console.error("Download invoice error:", error);
      toast.error("Failed to download invoice");
    }
  };

  const handlePrintInvoice = () => {
    if (!order) return;

    try {
      const invoiceData = {
        orderNumber: order.orderNumber,
        createdAt: new Date(order.createdAt),
        vendor: order.vendor,
        supplier: order.supplier,
        items: order.items.map(item => ({
          name: item.product.name,
          nameHindi: item.product.nameHindi,
          quantity: item.quantity,
          unit: item.product.unit,
          pricePerUnit: item.pricePerUnit,
          total: item.totalPrice,
        })),
        subtotal: order.subtotal || order.totalAmount,
        deliveryFee: order.deliveryFee || 0,
        tax: order.tax || 0,
        discount: order.discount || 0,
        total: order.total || order.totalAmount,
        deliveryAddress: order.deliveryAddress,
        deliverySlot: new Date(order.deliverySlot || order.createdAt),
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus || "PENDING",
      };

      printInvoice(invoiceData);
    } catch (error) {
      console.error("Print invoice error:", error);
      toast.error("Failed to print invoice");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  if (!order) {
    return null;
  }

  const StatusIcon = statusIcons[order.status as keyof typeof statusIcons];
  const currentStatusIndex = statusTimeline.findIndex(
    (s) => s.key === order.status
  );

  // Format delivery address
  const formatDeliveryAddress = (address: string | any): string => {
    try {
      // If it's already a string, try to parse it
      const addr = typeof address === 'string' ? JSON.parse(address) : address;

      // If it has a 'full' property, use that
      if (addr.full) return addr.full;

      // Otherwise construct from parts
      const parts = [
        addr.street || addr.line1,
        addr.area || addr.line2,
        addr.city,
        addr.state,
        addr.pincode || addr.zip
      ].filter(Boolean);

      return parts.length > 0 ? parts.join(', ') : 'N/A';
    } catch {
      // If parsing fails, return as is
      return typeof address === 'string' ? address : 'N/A';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link href="/supplier/orders">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Orders
          </Button>
        </Link>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Order #{order.orderNumber}
          </h1>
          <p className="text-gray-600 mt-1">
            Placed on{" "}
            {new Date(order.createdAt).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={handlePrintInvoice}>
            <Printer className="h-4 w-4 mr-2" />
            Print Invoice
          </Button>
          <Button variant="outline" size="sm" onClick={handleDownloadInvoice}>
            <Download className="h-4 w-4 mr-2" />
            Download Invoice
          </Button>
          <Badge
            className={`${
              statusColors[order.status as keyof typeof statusColors]
            } text-lg px-4 py-2`}
          >
            {StatusIcon && <StatusIcon className="h-4 w-4 mr-2" />}
            {order.status.replace(/_/g, " ")}
          </Badge>
        </div>
      </div>

      {/* Order Timeline */}
      {order.status !== "CANCELLED" && (
        <Card>
          <CardHeader>
            <CardTitle>Order Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              {statusTimeline.map((status, index) => {
                const Icon = status.icon;
                const isCompleted = index <= currentStatusIndex;
                const isCurrent = index === currentStatusIndex;

                return (
                  <div key={status.key} className="flex items-center flex-1">
                    <div className="flex flex-col items-center flex-1">
                      <div
                        className={`h-12 w-12 rounded-full flex items-center justify-center ${
                          isCompleted
                            ? "bg-green-600 text-white"
                            : "bg-gray-200 text-gray-400"
                        } ${isCurrent ? "ring-4 ring-green-200" : ""}`}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                      <div
                        className={`mt-2 text-sm font-medium text-center ${
                          isCompleted ? "text-gray-900" : "text-gray-400"
                        }`}
                      >
                        {status.label}
                      </div>
                    </div>
                    {index < statusTimeline.length - 1 && (
                      <div
                        className={`h-1 flex-1 ${
                          isCompleted ? "bg-green-600" : "bg-gray-200"
                        }`}
                      ></div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Order Actions */}
      {order.status !== "DELIVERED" && order.status !== "CANCELLED" && (
        <Card>
          <CardHeader>
            <CardTitle>Update Order Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {order.status === "PENDING" && (
                <>
                  <Button
                    onClick={() => updateOrderStatus("CONFIRMED")}
                    disabled={updatingStatus}
                  >
                    {updatingStatus ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <CheckCircle className="h-4 w-4 mr-2" />
                    )}
                    Confirm Order
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => updateOrderStatus("CANCELLED")}
                    disabled={updatingStatus}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Cancel Order
                  </Button>
                </>
              )}
              {order.status === "CONFIRMED" && (
                <Button
                  onClick={() => updateOrderStatus("PREPARING")}
                  disabled={updatingStatus}
                >
                  {updatingStatus ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Package className="h-4 w-4 mr-2" />
                  )}
                  Start Preparing
                </Button>
              )}
              {order.status === "PREPARING" && (
                <Button
                  onClick={() => updateOrderStatus("OUT_FOR_DELIVERY")}
                  disabled={updatingStatus}
                >
                  {updatingStatus ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <TrendingUp className="h-4 w-4 mr-2" />
                  )}
                  Mark as Out for Delivery
                </Button>
              )}
              {order.status === "OUT_FOR_DELIVERY" && (
                <Button
                  onClick={() => updateOrderStatus("DELIVERED")}
                  disabled={updatingStatus}
                >
                  {updatingStatus ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <CheckCircle className="h-4 w-4 mr-2" />
                  )}
                  Mark as Delivered
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Order Items */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Order Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 pb-4 border-b last:border-0 last:pb-0"
                  >
                    <div className="relative h-20 w-20 bg-gray-100 rounded flex-shrink-0">
                      <Image
                        src={item.product.image}
                        alt={item.product.name}
                        fill
                        className="object-cover rounded"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">
                        {item.product.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {item.product.nameHindi}
                      </p>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-sm text-gray-600">
                          Quantity: {item.quantity} {item.product.unit}
                        </span>
                        <span className="text-sm text-gray-600">
                          Price: {formatPrice(item.pricePerUnit)}/{item.product.unit}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-gray-900">
                        {formatPrice(item.totalPrice)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 mt-4">
                <div className="flex items-center justify-between text-lg font-bold">
                  <span>Total Amount</span>
                  <span className="text-green-700">
                    {formatPrice(order.totalAmount)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Delivery & Payment Info */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Vendor Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <div className="text-sm text-gray-600">Business Name</div>
                <div className="font-medium text-gray-900">
                  {order.vendor.businessName}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Contact Phone</div>
                <div className="font-medium text-gray-900">
                  {order.contactPhone || order.vendor.user.phone || "N/A"}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Delivery Address
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-900">{formatDeliveryAddress(order.deliveryAddress)}</p>
              <div className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                <Phone className="h-4 w-4" />
                {order.contactPhone}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Payment Method
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="font-medium text-gray-900">
                {order.paymentMethod === "COD"
                  ? "Cash on Delivery"
                  : "Online Payment"}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Order Date
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="font-medium text-gray-900">
                {new Date(order.createdAt).toLocaleDateString("en-IN", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </div>
              <div className="text-sm text-gray-600 mt-1">
                {new Date(order.createdAt).toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
