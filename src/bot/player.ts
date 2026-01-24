import { Client } from "discord.js";
import { Riffy } from "riffy";
import { env } from "../config/env.js";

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
      defaultSearchPlatform: "ytmsearch", // YouTube Music search
      restVersion: "v4",
      reconnectTries: 5,
      reconnectTimeout: 5000,
      bypassChecks: {
        nodeFetchInfo: false,
      },
    },
  );

  // Event listeners for Riffy
  riffy.on("nodeConnect", (node) => {
    console.log(`[Riffy] Node ${node.name} connected`);
  });

  riffy.on("nodeError", (node, error) => {
    console.error(`[Riffy] Node ${node.name} error:`, error);
  });

  riffy.on("trackStart", (player, track) => {
    console.log(`[Player] Now playing: ${track.info.title}`);
  });

  riffy.on("queueEnd", (player) => {
    console.log(`[Player] Queue ended`);
    // Auto-leave after queue ends (later we'll add config for this)
  });

  return riffy;
}
