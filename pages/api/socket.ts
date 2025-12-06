import { NextApiRequest } from "next";
import { NextApiResponseServerIO } from "@/lib/websocket/socket";
import { initSocket } from "@/lib/websocket/socket";

export default function handler(
  req: NextApiRequest,
  res: NextApiResponseServerIO
) {
  if (!res.socket.server.io) {
    console.log("Initializing Socket.IO server...");
    const httpServer = res.socket.server;
    const io = initSocket(httpServer);
    res.socket.server.io = io;
    console.log("Socket.IO server initialized");
  } else {
    console.log("Socket.IO server already running");
  }

  res.end();
}
