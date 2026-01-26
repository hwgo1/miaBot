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

  // Skip (skip current track)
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

  // Stop (stop current track and quit bot)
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

  // Play (add track to queue)
  server.post<{
    Reply: ApiResponse;
    Body: {
      guildId: string;
      query: string;
      voiceChannelId: string;
      textChannelId: string;
      userId: string;
    };
  }>("/player/play", async (request, reply) => {
    try {
      const { guildId, query, voiceChannelId, textChannelId, userId } =
        request.body;

      if (!guildId || !query || !voiceChannelId) {
        return reply.code(400).send({
          success: false,
          error: "Missing required fields: guildId, query, voiceChannelId",
        });
      }

      const { bot } = getAppState();

      // Import searchTrack
      const { searchTrack } = await import("../../bot/utils/search.js");

      // Create mock user object for search
      const mockUser = {
        id: userId || "dashboard",
        username: "Dashboard User",
        discriminator: "0000",
        avatar: null,
      };

      // Search for track
      const result = await searchTrack(bot.riffy, query, mockUser as any);

      if (!result || !result.tracks || result.tracks.length === 0) {
        return reply.code(400).send({
          success: false,
          error: `No results found for: ${query}`,
        });
      }

      // Get or create player
      let player = bot.riffy.players.get(guildId);

      if (!player) {
        const nodes = Array.from(bot.riffy.nodeMap.values());
        const node = nodes[0];

        if (!node) {
          return reply.code(503).send({
            success: false,
            error: "No Lavalink nodes available",
          });
        }

        bot.riffy.createConnection({
          guildId: guildId,
          voiceChannel: voiceChannelId,
          textChannel: textChannelId,
          deaf: true,
          mute: false,
        });

        player = bot.riffy.players.get(guildId);

        if (!player) {
          return reply.code(500).send({
            success: false,
            error: "Failed to create player",
          });
        }
      }

      // Add tracks to queue
      if (result.loadType === "PLAYLIST_LOADED" && result.playlistInfo) {
        for (const track of result.tracks) {
          if (!track) continue;
          player.queue.add(track);
        }

        // Starting playing if idle
        if (!player.playing && !player.paused) {
          player.play();
        }

        return {
          success: true,
          data: {
            type: "playlist",
            name: result.playlistInfo.name,
            trackCount: result.tracks.length,
          },
        };
      } else {
        const track = result.tracks[0];

        if (!track) {
          return reply.code(500).send({
            success: false,
            error: "Failed to load track",
          });
        }

        player.queue.add(track);

        // Start playing if idle
        if (!player.playing && !player.paused) {
          player.play();
        }

        return {
          success: true,
          data: {
            type: "track",
            track: {
              title: track.info.title,
              author: track.info.author,
              duration: track.info.length,
            },
          },
        };
      }
    } catch (error) {
      server.log.error(error);
      return reply.code(500).send({
        success: false,
        error: "Internal server error",
      });
    }
  });

  // Set volume
  server.post<{
    Reply: ApiResponse;
    Body: { guildId: string; volume: number };
  }>("/player/volume", async (request, reply) => {
    try {
      const { guildId, volume } = request.body;

      if (!guildId || volume === undefined) {
        return reply.code(400).send({
          success: false,
          error: "Missing guildId or volume",
        });
      }

      if (volume < 0 || volume > 100) {
        return reply.code(400).send({
          success: false,
          error: "Volume must be between 0 and 100",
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

      player.setVolume(volume);

      return {
        success: true,
        data: { volume },
      };
    } catch (error) {
      server.log.error(error);
      return reply.code(500).send({
        success: false,
        error: "Internal server error",
      });
    }
  });

  // Seek to position
  server.post<{
    Reply: ApiResponse;
    Body: { guildId: string; position: number };
  }>("/player/seek", async (request, reply) => {
    try {
      const { guildId, position } = request.body;

      if (!guildId || position === undefined) {
        return reply.code(400).send({
          success: false,
          error: "Missing guildId or position",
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

      player.seek(position);

      return {
        success: true,
        data: { position },
      };
    } catch (error) {
      server.log.error(error);
      return reply.code(500).send({
        success: false,
        error: "Internal server error",
      });
    }
  });
}
