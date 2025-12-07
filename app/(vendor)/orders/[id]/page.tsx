"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Package,
  MapPin,
  Phone,
  Calendar,
  Loader2,
  Download,
  Printer,
  AlertCircle,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import toast from "react-hot-toast";
import { downloadInvoice, printInvoice } from "@/lib/invoice-generator";
import { DeliveryTracker } from "@/components/delivery-tracker";
import { useDeliverySocket } from "@/hooks/use-delivery-socket";

interface OrderItem {
  id: string;
  quantity: number;
  pricePerUnit: number;
  total: number;
  // NEW: Indicative pricing fields
  indicativePricePerUnit?: number;
  indicativeSubtotal?: number;
  // NEW: Final pricing fields
  finalPricePerUnit?: number;
  finalSubtotal?: number;
  varianceApplied?: number;
  product: {
    id: string;
    name: string;
    nameHindi: string;
    image: string;
    unit: string;
    slug: string;
  };
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  subtotal: number;
  total: number;
  // NEW: Price status tracking
  priceStatus?: string;
  pricingFinalizedAt?: string;
  // NEW: Indicative pricing
  indicativeSubtotal?: number;
  indicativeTotal?: number;
  // NEW: Final pricing
  finalSubtotal?: number;
  finalTotal?: number;
  deliveryFeeApplied?: number;
  deliveryAddress: any; // JSON object
  deliveryNotes?: string;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
  confirmedAt?: string;
  packedAt?: string;
  dispatchedAt?: string;
  deliveredAt?: string;
  deliveryPersonName?: string;
  deliveryPersonPhone?: string;
  vehicleNumber?: string;
  estimatedDeliveryTime?: string;
  actualDeliveryTime?: string;
  trackingNotes?: string;
  items: OrderItem[];
  vendor: {
    businessName: string;
    address: string;
    gstNumber?: string;
    user: {
      name?: string;
      email?: string;
      phone?: string;
    };
  };
  supplier?: {
    businessName: string;
    address: string;
    gstNumber?: string;
    fssaiNumber?: string;
  } | null;
}

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  // Real-time WebSocket connection for delivery updates
  const { isConnected, lastUpdate } = useDeliverySocket({
    orderId: (params?.id as string) || "",
    onDeliveryUpdate: (update) => {
      console.log("Real-time delivery update received:", update);
      // Update order state with new delivery data
      if (order && update.orderId === order.id) {
        setOrder({
          ...order,
          status: update.status,
          deliveryPersonName: update.deliveryPersonName || order.deliveryPersonName,
          deliveryPersonPhone: update.deliveryPersonPhone || order.deliveryPersonPhone,
          vehicleNumber: update.vehicleNumber || order.vehicleNumber,
          estimatedDeliveryTime: update.estimatedDeliveryTime
            ? new Date(update.estimatedDeliveryTime).toISOString()
            : order.estimatedDeliveryTime,
          trackingNotes: update.trackingNotes || order.trackingNotes,
          confirmedAt: update.confirmedAt
            ? new Date(update.confirmedAt).toISOString()
            : order.confirmedAt,
          packedAt: update.packedAt
            ? new Date(update.packedAt).toISOString()
            : order.packedAt,
          dispatchedAt: update.dispatchedAt
            ? new Date(update.dispatchedAt).toISOString()
            : order.dispatchedAt,
          deliveredAt: update.deliveredAt
            ? new Date(update.deliveredAt).toISOString()
            : order.deliveredAt,
        });
        toast.success(`Order ${update.status.toLowerCase()} - Live update received!`);
      }
    },
  });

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
      const res = await fetch(`/api/orders/${params.id}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to fetch order");
      }

      setOrder(data.order);
    } catch (error: any) {
      console.error("Failed to fetch order:", error);
      toast.error(error.message || "Failed to load order");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Order Not Found</h1>
        <Link href="/products">
          <Button>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Products
          </Button>
        </Link>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: "bg-yellow-100 text-yellow-800",
      CONFIRMED: "bg-blue-100 text-blue-800",
      PROCESSING: "bg-purple-100 text-purple-800",
      SHIPPED: "bg-indigo-100 text-indigo-800",
      DELIVERED: "bg-green-100 text-green-800",
      CANCELLED: "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const getPriceStatusColor = (status?: string) => {
    const colors: Record<string, string> = {
      PENDING: "bg-amber-100 text-amber-800 border-amber-300",
      FINALIZED: "bg-green-100 text-green-800 border-green-300",
      LOCKED: "bg-blue-100 text-blue-800 border-blue-300",
    };
    return colors[status || "PENDING"] || "bg-gray-100 text-gray-800 border-gray-300";
  };

  const handleDownloadInvoice = () => {
    if (!order) return;

    try {
      const invoiceData = {
        orderNumber: order.orderNumber,
        createdAt: new Date(order.createdAt),
        vendor: order.vendor,
        supplier: order.supplier || undefined,
        items: order.items.map((item) => ({
          name: item.product.name,
          nameHindi: item.product.nameHindi,
          quantity: item.quantity,
          unit: item.product.unit,
          pricePerUnit: item.pricePerUnit,
          total: item.total,
        })),
        subtotal: order.subtotal || order.total,
        deliveryFee: 0,
        tax: 0,
        discount: 0,
        total: order.total,
        deliveryAddress: order.deliveryAddress,
        deliverySlot: new Date(order.createdAt),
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
        supplier: order.supplier || undefined,
        items: order.items.map((item) => ({
          name: item.product.name,
          nameHindi: item.product.nameHindi,
          quantity: item.quantity,
          unit: item.product.unit,
          pricePerUnit: item.pricePerUnit,
          total: item.total,
        })),
        subtotal: order.subtotal || order.total,
        deliveryFee: 0,
        tax: 0,
        discount: 0,
        total: order.total,
        deliveryAddress: order.deliveryAddress,
        deliverySlot: new Date(order.createdAt),
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus || "PENDING",
      };

      printInvoice(invoiceData);
      toast.success("Opening invoice for printing...");
    } catch (error) {
      console.error("Print invoice error:", error);
      toast.error("Failed to print invoice");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/products">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Products
              </Button>
            </Link>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handlePrintInvoice}>
                <Printer className="h-4 w-4 mr-2" />
                Print Invoice
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownloadInvoice}>
                <Download className="h-4 w-4 mr-2" />
                Download Invoice
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Success Message */}
      <div className="bg-green-50 border-b border-green-200">
        <div className="max-w-7xl mx-auto px-4 py-8 text-center">
          <CheckCircle2 className="h-16 w-16 text-green-600 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Placed Successfully!</h1>
          <p className="text-gray-600 mb-2">
            Your order has been confirmed and will be processed soon.
          </p>
          <p className="text-sm text-gray-500">Order #{order.orderNumber}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Order Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Delivery Tracker */}
            <DeliveryTracker
              orderNumber={order.orderNumber}
              status={order.status}
              confirmedAt={order.confirmedAt}
              packedAt={order.packedAt}
              dispatchedAt={order.dispatchedAt}
              deliveredAt={order.deliveredAt}
              deliveryPersonName={order.deliveryPersonName}
              deliveryPersonPhone={order.deliveryPersonPhone}
              vehicleNumber={order.vehicleNumber}
              estimatedDeliveryTime={order.estimatedDeliveryTime}
              actualDeliveryTime={order.actualDeliveryTime}
              trackingNotes={order.trackingNotes}
              deliveryAddress={order.deliveryAddress}
            />

            {/* Order Items */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Order Items
                  </CardTitle>
                  {order.priceStatus && (
                    <Badge className={`${getPriceStatusColor(order.priceStatus)} border`}>
                      {order.priceStatus === "PENDING" && (
                        <>
                          <AlertCircle className="h-3 w-3 mr-1" />
                          Price Pending
                        </>
                      )}
                      {order.priceStatus === "FINALIZED" && (
                        <>
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Price Finalized
                        </>
                      )}
                      {order.priceStatus === "LOCKED" && "Price Locked"}
                    </Badge>
                  )}
                </div>
                {order.priceStatus === "PENDING" && (
                  <p className="text-sm text-amber-600 mt-2 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" />
                    Final prices will be confirmed before dispatch (typically by 3:30 AM)
                  </p>
                )}
                {order.priceStatus === "FINALIZED" && order.pricingFinalizedAt && (
                  <p className="text-sm text-green-600 mt-2 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4" />
                    Prices finalized on {new Date(order.pricingFinalizedAt).toLocaleString("en-IN")}
                  </p>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                {order.items.map((item) => {
                  const hasFinalPrice = item.finalPricePerUnit && item.finalSubtotal;
                  const hasIndicativePrice = item.indicativePricePerUnit && item.indicativeSubtotal;
                  const showPriceComparison = hasFinalPrice && hasIndicativePrice;

                  return (
                    <div key={item.id} className="flex gap-4 pb-4 border-b last:border-0">
                      <Link href={`/products/${item.product.slug}`} className="flex-shrink-0">
                        <div className="relative h-20 w-20 bg-gray-100 rounded-lg overflow-hidden">
                          <Image
                            src={item.product.image}
                            alt={item.product.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                      </Link>

                      <div className="flex-1">
                        <Link href={`/products/${item.product.slug}`}>
                          <h3 className="font-semibold text-gray-900">{item.product.name}</h3>
                          <p className="text-sm text-gray-600">{item.product.nameHindi}</p>
                        </Link>

                        <div className="mt-2 space-y-1">
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span>
                              {item.quantity} {item.product.unit}
                            </span>
                            <span>×</span>
                            <span>{formatPrice(item.pricePerUnit)}</span>
                            <span className="ml-auto font-semibold text-gray-900">
                              {formatPrice(item.total)}
                            </span>
                          </div>

                          {showPriceComparison && (
                            <div className="bg-gray-50 rounded p-2 space-y-1 text-xs">
                              <div className="flex justify-between text-gray-600">
                                <span>Indicative:</span>
                                <span>{formatPrice(item.indicativeSubtotal!)}</span>
                              </div>
                              <div className="flex justify-between font-semibold">
                                <span>Final:</span>
                                <span className="text-green-700">{formatPrice(item.finalSubtotal!)}</span>
                              </div>
                              {item.varianceApplied !== undefined && item.varianceApplied !== 0 && (
                                <div className="flex justify-between items-center">
                                  <span>Variance:</span>
                                  <span className={`flex items-center gap-1 ${
                                    item.varianceApplied > 0 ? "text-red-600" : "text-green-600"
                                  }`}>
                                    {item.varianceApplied > 0 ? (
                                      <TrendingUp className="h-3 w-3" />
                                    ) : (
                                      <TrendingDown className="h-3 w-3" />
                                    )}
                                    {formatPrice(Math.abs(item.varianceApplied * item.quantity))}
                                  </span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Delivery Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Delivery Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="text-sm text-gray-600 mb-1">Delivery Address</div>
                  <div className="font-medium text-gray-900">
                    {typeof order.deliveryAddress === 'string'
                      ? order.deliveryAddress
                      : order.deliveryAddress?.full ||
                        `${order.deliveryAddress?.street || ''}, ${order.deliveryAddress?.area || ''}, ${order.deliveryAddress?.city || ''}, ${order.deliveryAddress?.state || ''} - ${order.deliveryAddress?.pincode || ''}`}
                  </div>
                </div>

                <div>
                  <div className="text-sm text-gray-600 mb-1 flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Contact Phone
                  </div>
                  <div className="font-medium text-gray-900">{order.vendor?.user?.phone || 'Not provided'}</div>
                </div>

                {order.deliveryNotes && (
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Delivery Notes</div>
                    <div className="text-gray-900">{order.deliveryNotes}</div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Order Number</span>
                    <span className="font-medium">#{order.orderNumber}</span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      Order Date
                    </span>
                    <span className="font-medium">
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Status</span>
                    <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Payment Method</span>
                    <span className="font-medium">{order.paymentMethod}</span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Payment Status</span>
                    <Badge
                      className={
                        order.paymentStatus === "PAID"
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
                      }
                    >
                      {order.paymentStatus}
                    </Badge>
                  </div>
                </div>

                <div className="border-t pt-4 space-y-2">
                  {order.priceStatus === "PENDING" && order.indicativeSubtotal && (
                    <>
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>Indicative Subtotal</span>
                        <span>{formatPrice(order.indicativeSubtotal)}</span>
                      </div>
                      {order.deliveryFeeApplied !== undefined && (
                        <div className="flex justify-between text-sm text-gray-600">
                          <span>Delivery Fee</span>
                          {order.deliveryFeeApplied === 0 ? (
                            <span className="text-green-600 font-medium">FREE</span>
                          ) : (
                            <span>{formatPrice(order.deliveryFeeApplied)}</span>
                          )}
                        </div>
                      )}
                      <div className="border-t pt-2 flex justify-between text-lg font-bold">
                        <span>Indicative Total</span>
                        <span className="text-amber-700">{formatPrice(order.indicativeTotal || order.total)}</span>
                      </div>
                      <p className="text-xs text-amber-600 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        Final price will be confirmed before dispatch
                      </p>
                    </>
                  )}

                  {order.priceStatus === "FINALIZED" && order.finalSubtotal && order.finalTotal && (
                    <>
                      <div className="bg-gray-50 rounded p-3 space-y-2 mb-2">
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>Indicative:</span>
                          <span>{formatPrice(order.indicativeSubtotal || 0)}</span>
                        </div>
                        <div className="flex justify-between text-sm font-semibold">
                          <span>Final Subtotal:</span>
                          <span className="text-green-700">{formatPrice(order.finalSubtotal)}</span>
                        </div>
                      </div>

                      {order.deliveryFeeApplied !== undefined && (
                        <div className="flex justify-between text-sm text-gray-600">
                          <span>Delivery Fee</span>
                          {order.deliveryFeeApplied === 0 ? (
                            <span className="text-green-600 font-medium">FREE</span>
                          ) : (
                            <span>{formatPrice(order.deliveryFeeApplied)}</span>
                          )}
                        </div>
                      )}

                      <div className="border-t pt-2 flex justify-between text-xl font-bold">
                        <span>Final Total</span>
                        <span className="text-green-700">{formatPrice(order.finalTotal)}</span>
                      </div>

                      {order.indicativeTotal && order.finalTotal !== order.indicativeTotal && (
                        <p className="text-xs flex items-center gap-1">
                          <span className={order.finalTotal > order.indicativeTotal ? "text-red-600" : "text-green-600"}>
                            {order.finalTotal > order.indicativeTotal ? (
                              <>
                                <TrendingUp className="h-3 w-3 inline mr-1" />
                                +{formatPrice(order.finalTotal - order.indicativeTotal)} from indicative
                              </>
                            ) : (
                              <>
                                <TrendingDown className="h-3 w-3 inline mr-1" />
                                {formatPrice(order.indicativeTotal - order.finalTotal)} saved from indicative
                              </>
                            )}
                          </span>
                        </p>
                      )}
                    </>
                  )}

                  {!order.priceStatus && (
                    <>
                      <div className="flex justify-between text-gray-600">
                        <span>Subtotal</span>
                        <span>{formatPrice(order.subtotal)}</span>
                      </div>

                      <div className="flex justify-between text-gray-600">
                        <span>Delivery</span>
                        <span className="text-green-600">Free</span>
                      </div>

                      <div className="border-t pt-2 flex justify-between text-xl font-bold">
                        <span>Total</span>
                        <span className="text-green-700">{formatPrice(order.total)}</span>
                      </div>
                    </>
                  )}
                </div>

                <div className="pt-4 space-y-3">
                  <Link href="/products">
                    <Button variant="outline" className="w-full">
                      Continue Shopping
                    </Button>
                  </Link>

                  <p className="text-xs text-gray-500 text-center">
                    You will receive updates about your order via email
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
