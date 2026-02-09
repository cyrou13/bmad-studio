import type { Server } from "socket.io";

export function getIO(): Server {
  const io = (globalThis as any).io as Server | undefined;
  if (!io) throw new Error("Socket.IO not initialized");
  return io;
}
