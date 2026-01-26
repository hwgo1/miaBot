import { Events } from "discord.js";
import { createDiscordClient } from "./bot/client.js";
import { createRiffy, setBroadcast } from "./bot/player.js";
import { deployCommands } from "./bot/deploy-commands.js";
import { handleInteraction } from "./bot/events/interactionCreate.js";
import { createServer } from "./api/server.js";
import { playerRoutes } from "./api/routes/player.js";
import { setupWebSocket, broadcast } from "./api/websocket.js";
import { env } from "./config/env.js";
import { setAppState, initialPlayerState } from "./shared/state.js";

async function main() {
  console.log("🚀 Starting Bot...");

  const client = createDiscordClient();
  const riffy = createRiffy(client);

  // Setup broadcast for player events
  setBroadcast(broadcast);

  setAppState({
    bot: { client, riffy },
    player: { ...initialPlayerState },
  });

  // Voice state handler for Riffy
  client.on("raw", (data) => {
    riffy.updateVoiceState(data);
  });

  client.once(Events.ClientReady, async () => {
    console.log(`✅ Discord bot logged in as ${client.user?.tag}`);
    console.log(`📊 Connected to ${client.guilds.cache.size} guild(s)`);

    await deployCommands();
    riffy.init(client.user!.id);
  });

  client.on("interactionCreate", async (interaction) => {
    if (interaction.isChatInputCommand()) {
      await handleInteraction(interaction);
    }
  });

  try {
    await client.login(env.discord.token);
    console.log("✅ Bot is ready!");
  } catch (error) {
    console.error("❌ Failed to login:", error);
    process.exit(1);
  }

  // Start API server
  const server = createServer();

  // Register routes
  await server.register(playerRoutes);
  await setupWebSocket(server);

  try {
    await server.listen({ port: env.api.port, host: "0.0.0.0" });
    console.log(`🌐 API server running on http://localhost:${env.api.port}`);
  } catch (error) {
    server.log.error(error);
    process.exit(1);
  }
}

process.on("unhandledRejection", (error) => {
  console.error("Unhandled promise rejection:", error);
});

process.on("SIGINT", () => {
  console.log("\n👋 Shutting down gracefully...");
  process.exit(0);
});

main();
