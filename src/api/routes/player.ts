import type { FastifyInstance } from "fastify";
import { getAppState } from "../../shared/state.js";
import type { ApiResponse, PlayerStateResponse } from "../../shared/types.js";

export async function playerRoutes(server: FastifyInstance) {
  // Health check
  server.get("/health", async () => {
    return { status: "ok", timestamp: new Date().toISOString() };
  });

  // Get player state
  server.get<{
    Reply: ApiResponse<PlayerStateResponse>;
    Querystring: { guildId: string };
  }>("/player/state", async (request, reply) => {
    try {
      const { bot } = getAppState();
      const { guildId } = request.query;

      if (!guildId) {
        return reply.code(400).send({
          success: false,
          error: "Missing guildId query parameter",
        });
      }

      const player = bot.riffy.players.get(guildId);

      if (!player) {
        return {
          success: true,
          data: {
            isPlaying: false,
            isPaused: false,
            currentTrack: null,
            queue: [],
            volume: 100,
            loop: "off",
            position: 0,
            voiceChannel: null,
            textChannel: null,
          },
        };
      }

      return {
        success: true,
        data: {
          isPlaying: player.playing,
          isPaused: player.paused,
          currentTrack: player.current
            ? {
                title: player.current.info.title,
                author: player.current.info.author,
                uri: player.current.info.uri,
                duration: player.current.info.length,
                thumbnail: player.current.info.thumbnail || null,
                requester: player.current.info.requester?.id || "Unknown",
              }
            : null,
          queue: Array.from(player.queue).map((track) => ({
            title: track.info.title,
            author: track.info.author,
            uri: track.info.uri,
            duration: track.info.length,
            thumbnail: track.info.thumbnail || null,
            requester: track.info.requester?.id || "Unknown",
          })),
          volume: player.volume,
          loop: "off",
          position: player.position || 0,
          voiceChannel: player.voiceChannel || null,
          textChannel: player.textChannel || null,
        },
      };
    } catch (error) {
      server.log.error(error);
      return reply.code(500).send({
        success: false,
        error: "Internal server error",
      });
    }
  });

  // Pause
  server.post<{
    Reply: ApiResponse;
    Body: { guildId: string };
  }>("/player/pause", async (request, reply) => {
    try {
      const { guildId } = request.body;

      if (!guildId) {
        return reply.code(400).send({
          success: false,
          error: "Missing guildId",
        });
      }

      const { bot } = getAppState();
      const player = bot.riffy.players.get(guildId);

      if (!player) {
        return reply.code(404).send({
          success: false,
          error: "No active player",
        });
      }

      player.pause(true);

      return { success: true };
    } catch (error) {
      server.log.error(error);
      return reply.code(500).send({
        success: false,
        error: "Internal server error",
      });
    }
  });

  // Resume
  server.post<{
    Reply: ApiResponse;
    Body: { guildId: string };
  }>("/player/resume", async (request, reply) => {
    try {
      const { guildId } = request.body;

      if (!guildId) {
        return reply.code(400).send({
          success: false,
          error: "Missing guildId",
        });
      }

      const { bot } = getAppState();
      const player = bot.riffy.players.get(guildId);

      if (!player) {
        return reply.code(404).send({
          success: false,
          error: "No active player",
        });
      }

      player.pause(false);

      return { success: true };
    } catch (error) {
      server.log.error(error);
      return reply.code(500).send({
        success: false,
        error: "Internal server error",
      });
    }
  });

  // Skip
  server.post<{
    Reply: ApiResponse;
    Body: { guildId: string };
  }>("/player/skip", async (request, reply) => {
    try {
      const { guildId } = request.body;

      if (!guildId) {
        return reply.code(400).send({
          success: false,
          error: "Missing guildId",
        });
      }

      const { bot } = getAppState();
      const player = bot.riffy.players.get(guildId);

      if (!player || !player.current) {
        return reply.code(404).send({
          success: false,
          error: "No active player or track",
        });
      }

      player.stop();

      return { success: true };
    } catch (error) {
      server.log.error(error);
      return reply.code(500).send({
        success: false,
        error: "Internal server error",
      });
    }
  });

  // Stop
  server.post<{
    Reply: ApiResponse;
    Body: { guildId: string };
  }>("/player/stop", async (request, reply) => {
    try {
      const { guildId } = request.body;

      if (!guildId) {
        return reply.code(400).send({
          success: false,
          error: "Missing guildId",
        });
      }

      const { bot } = getAppState();
      const player = bot.riffy.players.get(guildId);

      if (!player) {
        return reply.code(404).send({
          success: false,
          error: "No active player",
        });
      }

      player.queue.clear();
      player.stop();
      player.disconnect();
      bot.riffy.destroyPlayer(guildId);

      return { success: true };
    } catch (error) {
      server.log.error(error);
      return reply.code(500).send({
        success: false,
        error: "Internal server error",
      });
    }
  });
}
