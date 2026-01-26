import Fastify from "fastify";
import cors from "@fastify/cors";
import websocket from "@fastify/websocket";
import { env } from "../config/env";

export function createServer() {
  const server = Fastify({
    logger: {
      level: env.nodeEnv === "development" ? "info" : "error",
    },
  });

  // CORS
  server.register(cors, {
    origin: true, //Allow all origins
    credentials: true,
  });

  // Websocket
  server.register(websocket);

  return server;
}
