"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  Circle,
  Package,
  Truck,
  Home,
  Clock,
  Phone,
  User,
  Car,
  MapPin,
} from "lucide-react";

interface DeliveryTrackerProps {
  orderNumber: string;
  status: string;
  confirmedAt?: Date | string | null;
  packedAt?: Date | string | null;
  dispatchedAt?: Date | string | null;
  deliveredAt?: Date | string | null;
  deliveryPersonName?: string | null;
  deliveryPersonPhone?: string | null;
  vehicleNumber?: string | null;
  estimatedDeliveryTime?: Date | string | null;
  actualDeliveryTime?: Date | string | null;
  trackingNotes?: string | null;
  deliveryAddress?: any;
}

export function DeliveryTracker({
  orderNumber,
  status,
  confirmedAt,
  packedAt,
  dispatchedAt,
  deliveredAt,
  deliveryPersonName,
  deliveryPersonPhone,
  vehicleNumber,
  estimatedDeliveryTime,
  actualDeliveryTime,
  trackingNotes,
  deliveryAddress,
}: DeliveryTrackerProps) {
  // Format date and time
  const formatDateTime = (date: Date | string | null | undefined) => {
    if (!date) return "Pending";
    const d = new Date(date);
    return d.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatTime = (date: Date | string | null | undefined) => {
    if (!date) return null;
    const d = new Date(date);
    return d.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Define delivery stages
  const stages = [
    {
      key: "CONFIRMED",
      label: "Order Confirmed",
      icon: CheckCircle2,
      timestamp: confirmedAt,
      completed: !!confirmedAt,
    },
    {
      key: "PREPARING",
      label: "Preparing Order",
      icon: Package,
      timestamp: packedAt,
      completed: !!packedAt,
    },
    {
      key: "OUT_FOR_DELIVERY",
      label: "Out for Delivery",
      icon: Truck,
      timestamp: dispatchedAt,
      completed: !!dispatchedAt,
    },
    {
      key: "DELIVERED",
      label: "Delivered",
      icon: Home,
      timestamp: deliveredAt || actualDeliveryTime,
      completed: !!deliveredAt || status === "DELIVERED",
    },
  ];

  // Get current stage index
  const currentStageIndex = stages.findIndex((stage) => stage.key === status);

  // Format delivery address
  const formatAddress = (address: any) => {
    if (!address) return "Not specified";
    if (typeof address === "string") return address;
    if (address.full) return address.full;
    return JSON.stringify(address);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Truck className="h-5 w-5 text-blue-600" />
          Delivery Tracking - {orderNumber}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Delivery Status Timeline */}
        <div className="space-y-4">
          {stages.map((stage, index) => {
            const Icon = stage.icon;
            const isCompleted = stage.completed;
            const isCurrent = index === currentStageIndex;
            const isPending = index > currentStageIndex;

            return (
              <div key={stage.key} className="flex gap-4">
                {/* Timeline Line */}
                <div className="flex flex-col items-center">
                  <div
                    className={`rounded-full p-2 ${
                      isCompleted
                        ? "bg-green-100 text-green-600"
                        : isCurrent
                        ? "bg-blue-100 text-blue-600 animate-pulse"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  {index < stages.length - 1 && (
                    <div
                      className={`w-0.5 h-12 ${
                        isCompleted ? "bg-green-300" : "bg-gray-200"
                      }`}
                    />
                  )}
                </div>

                {/* Stage Details */}
                <div className="flex-1 pb-4">
                  <div className="flex items-center justify-between">
                    <h3
                      className={`font-semibold ${
                        isCompleted
                          ? "text-green-700"
                          : isCurrent
                          ? "text-blue-700"
                          : "text-gray-500"
                      }`}
                    >
                      {stage.label}
                    </h3>
                    {isCurrent && (
                      <Badge className="bg-blue-100 text-blue-700">
                        In Progress
                      </Badge>
                    )}
                    {isCompleted && (
                      <Badge className="bg-green-100 text-green-700">
                        Completed
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    {formatDateTime(stage.timestamp)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Delivery Person Details */}
        {(deliveryPersonName || deliveryPersonPhone || vehicleNumber) && (
          <div className="bg-blue-50 p-4 rounded-lg space-y-3">
            <h4 className="font-semibold text-blue-900 flex items-center gap-2">
              <User className="h-4 w-4" />
              Delivery Personnel
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              {deliveryPersonName && (
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-blue-600" />
                  <span className="text-gray-700">{deliveryPersonName}</span>
                </div>
              )}
              {deliveryPersonPhone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-blue-600" />
                  <a
                    href={`tel:${deliveryPersonPhone}`}
                    className="text-blue-600 hover:underline"
                  >
                    {deliveryPersonPhone}
                  </a>
                </div>
              )}
              {vehicleNumber && (
                <div className="flex items-center gap-2">
                  <Car className="h-4 w-4 text-blue-600" />
                  <span className="text-gray-700 font-mono">{vehicleNumber}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Estimated Delivery Time */}
        {estimatedDeliveryTime && status !== "DELIVERED" && (
          <div className="bg-yellow-50 p-4 rounded-lg">
            <div className="flex items-center gap-2 text-yellow-900">
              <Clock className="h-4 w-4" />
              <span className="font-semibold">Estimated Delivery</span>
            </div>
            <p className="text-sm text-gray-700 mt-1">
              {formatDateTime(estimatedDeliveryTime)}
            </p>
          </div>
        )}

        {/* Delivery Address */}
        {deliveryAddress && (
          <div className="border-t pt-4">
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-gray-500 mt-1" />
              <div>
                <h4 className="font-semibold text-sm text-gray-700">
                  Delivery Address
                </h4>
                <p className="text-sm text-gray-600 mt-1">
                  {formatAddress(deliveryAddress)}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tracking Notes */}
        {trackingNotes && (
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold text-sm text-gray-700 mb-2">
              Tracking Notes
            </h4>
            <p className="text-sm text-gray-600">{trackingNotes}</p>
          </div>
        )}

        {/* Delivery Completed */}
        {status === "DELIVERED" && deliveredAt && (
          <div className="bg-green-50 p-4 rounded-lg text-center">
            <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto mb-2" />
            <h3 className="font-semibold text-green-900">Order Delivered!</h3>
            <p className="text-sm text-green-700 mt-1">
              Delivered on {formatDateTime(deliveredAt)}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
