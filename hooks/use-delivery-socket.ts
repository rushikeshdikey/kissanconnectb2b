"use client";

import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";

interface DeliveryUpdate {
  orderId: string;
  status: string;
  timestamp: Date;
  deliveryPersonName?: string;
  deliveryPersonPhone?: string;
  vehicleNumber?: string;
  estimatedDeliveryTime?: Date;
  trackingNotes?: string;
  confirmedAt?: Date;
  packedAt?: Date;
  dispatchedAt?: Date;
  deliveredAt?: Date;
}

interface LocationUpdate {
  orderId: string;
  latitude: number;
  longitude: number;
  timestamp: Date;
}

interface UseDeliverySocketOptions {
  orderId?: string;
  vendorId?: string;
  supplierId?: string;
  onDeliveryUpdate?: (update: DeliveryUpdate) => void;
  onLocationUpdate?: (update: LocationUpdate) => void;
}

export function useDeliverySocket({
  orderId,
  vendorId,
  supplierId,
  onDeliveryUpdate,
  onLocationUpdate,
}: UseDeliverySocketOptions) {
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<DeliveryUpdate | null>(null);
  const [lastLocation, setLastLocation] = useState<LocationUpdate | null>(null);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    // Initialize socket connection
    const initSocket = async () => {
      // Fetch to initialize Socket.IO server
      await fetch("/api/socket");

      // Create socket connection
      const socket = io({
        path: "/api/socket",
        addTrailingSlash: false,
      });

      socket.on("connect", () => {
        console.log("Socket connected:", socket.id);
        setIsConnected(true);

        // Join relevant rooms
        if (orderId) {
          socket.emit("join-order", orderId);
        }
        if (vendorId) {
          socket.emit("join-vendor", vendorId);
        }
        if (supplierId) {
          socket.emit("join-supplier", supplierId);
        }
      });

      socket.on("disconnect", () => {
        console.log("Socket disconnected");
        setIsConnected(false);
      });

      // Listen for delivery updates
      socket.on("delivery-update", (update: DeliveryUpdate) => {
        console.log("Received delivery update:", update);
        setLastUpdate(update);
        onDeliveryUpdate?.(update);
      });

      // Listen for location updates
      socket.on("location-update", (update: LocationUpdate) => {
        console.log("Received location update:", update);
        setLastLocation(update);
        onLocationUpdate?.(update);
      });

      socketRef.current = socket;
    };

    initSocket();

    // Cleanup on unmount
    return () => {
      if (socketRef.current) {
        if (orderId) {
          socketRef.current.emit("leave-order", orderId);
        }
        socketRef.current.disconnect();
      }
    };
  }, [orderId, vendorId, supplierId]);

  return {
    isConnected,
    lastUpdate,
    lastLocation,
    socket: socketRef.current,
  };
}
