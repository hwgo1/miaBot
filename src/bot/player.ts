import { Client } from "discord.js";
import { Riffy } from "riffy";
import { env } from "../config/env.js";

let broadcastFn: ((message: any) => void) | null = null;

export function setBroadcast(fn: (message: any) => void) {
  broadcastFn = fn;
}

export function createRiffy(client: Client): Riffy {
  const riffy = new Riffy(
    client,
    [
      {
        host: env.lavalink.host,
        port: env.lavalink.port,
        password: env.lavalink.password,
        secure: false,
      },
    ],
    {
      send: (payload) => {
        const guild = client.guilds.cache.get(payload.d.guild_id);
        if (guild) guild.shard.send(payload);
      },
      defaultSearchPlatform: "ytmsearch",
      restVersion: "v4",
      reconnectTries: 5,
      reconnectTimeout: 5000,
      bypassChecks: {
        nodeFetchInfo: false,
      },
    },
  );

  riffy.on("nodeConnect", (node) => {
    console.log(`[Riffy] Node ${node.name} connected`);
  });

  riffy.on("nodeError", (node, error) => {
    console.error(`[Riffy] Node ${node.name} error:`, error);
  });

  riffy.on("trackStart", (player, track) => {
    console.log(`[Player] Now playing: ${track.info.title}`);

    // Broadcast to WebSocket clients
    if (broadcastFn) {
      broadcastFn({
        type: "track:start",
        data: {
          guildId: player.guildId,
          track: {
            title: track.info.title,
            author: track.info.author,
            uri: track.info.uri,
            duration: track.info.length,
            thumbnail: track.info.thumbnail || null,
          },
        },
      });
    }
  });

  riffy.on("queueEnd", (player) => {
    console.log(`[Player] Queue ended`);

    // Broadcast to WebSocket clients
    if (broadcastFn) {
      broadcastFn({
        type: "queue:update",
        data: {
          guildId: player.guildId,
          queue: [],
        },
      });
    }
  });

  riffy.on("playerUpdate", (player) => {
    if (broadcastFn) {
      broadcastFn({
        type: "player:update",
        data: {
          guildId: player.guildId,
          position: player.position,
          isPlaying: player.playing,
          isPause: player.paused,
          volume: player.volume,
          loop: player.loop === "none" ? "off" : player.loop,
        },
      });
    }
  });

  return riffy;
}
