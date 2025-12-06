import { Server as NetServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import { NextApiResponse } from "next";

export type NextApiResponseServerIO = NextApiResponse & {
  socket: {
    server: NetServer & {
      io?: SocketIOServer;
    };
  };
};

let io: SocketIOServer | null = null;

export const initSocket = (httpServer: NetServer): SocketIOServer => {
  if (io) {
    return io;
  }

  io = new SocketIOServer(httpServer, {
    path: "/api/socket",
    addTrailingSlash: false,
    cors: {
      origin: process.env.NEXTAUTH_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);

    // Join room for specific order tracking
    socket.on("join-order", (orderId: string) => {
      socket.join(`order-${orderId}`);
      console.log(`Socket ${socket.id} joined order-${orderId}`);
    });

    // Leave order room
    socket.on("leave-order", (orderId: string) => {
      socket.leave(`order-${orderId}`);
      console.log(`Socket ${socket.id} left order-${orderId}`);
    });

    // Join room for vendor's orders
    socket.on("join-vendor", (vendorId: string) => {
      socket.join(`vendor-${vendorId}`);
      console.log(`Socket ${socket.id} joined vendor-${vendorId}`);
    });

    // Join room for supplier's deliveries
    socket.on("join-supplier", (supplierId: string) => {
      socket.join(`supplier-${supplierId}`);
      console.log(`Socket ${socket.id} joined supplier-${supplierId}`);
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected:", socket.id);
    });
  });

  return io;
};

export const getIO = (): SocketIOServer | null => {
  return io;
};

export const emitDeliveryUpdate = (data: {
  orderId: string;
  vendorId: string;
  supplierId: string;
  status: string;
  timestamp: Date;
  deliveryData?: any;
}) => {
  if (!io) {
    console.warn("Socket.IO not initialized");
    return;
  }

  // Emit to specific order room
  io.to(`order-${data.orderId}`).emit("delivery-update", {
    orderId: data.orderId,
    status: data.status,
    timestamp: data.timestamp,
    ...data.deliveryData,
  });

  // Emit to vendor room
  io.to(`vendor-${data.vendorId}`).emit("delivery-update", {
    orderId: data.orderId,
    status: data.status,
    timestamp: data.timestamp,
    ...data.deliveryData,
  });

  // Emit to supplier room
  io.to(`supplier-${data.supplierId}`).emit("delivery-update", {
    orderId: data.orderId,
    status: data.status,
    timestamp: data.timestamp,
    ...data.deliveryData,
  });

  console.log(`Emitted delivery update for order ${data.orderId}`);
};

export const emitLocationUpdate = (data: {
  orderId: string;
  vendorId: string;
  latitude: number;
  longitude: number;
  timestamp: Date;
}) => {
  if (!io) {
    console.warn("Socket.IO not initialized");
    return;
  }

  // Emit to specific order room
  io.to(`order-${data.orderId}`).emit("location-update", {
    orderId: data.orderId,
    latitude: data.latitude,
    longitude: data.longitude,
    timestamp: data.timestamp,
  });

  // Emit to vendor room
  io.to(`vendor-${data.vendorId}`).emit("location-update", {
    orderId: data.orderId,
    latitude: data.latitude,
    longitude: data.longitude,
    timestamp: data.timestamp,
  });

  console.log(`Emitted location update for order ${data.orderId}`);
};
