import type { FastifyInstance } from "fastify";
import { WebSocket } from "ws";
import type { WebSocketMessage } from "../shared/types.js";

const connections = new Set<WebSocket>();

export async function setupWebSocket(server: FastifyInstance) {
  server.get("/ws", { websocket: true }, (socket, request) => {
    connections.add(socket);

    server.log.info("WebSocket client connected");

    socket.on("close", () => {
      connections.delete(socket);
      server.log.info("WebSocket client disconnected");
    });

    socket.on("error", (error) => {
      server.log.error({ err: error }, "WebSocket error");
      connections.delete(socket);
    });
  });
}

export function broadcast(message: WebSocketMessage) {
  const data = JSON.stringify(message);

  connections.forEach((socket) => {
    if (socket.readyState === WebSocket.OPEN) {
      socket.send(data);
    }
  });
}
