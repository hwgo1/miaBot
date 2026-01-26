import { Events } from "discord.js";
import { createDiscordClient } from "./bot/client";
import { createRiffy } from "./bot/player";
import { deployCommands } from "./bot/deploy-commands";
import { handleInteraction } from "./bot/events/interactionCreate";
import { env } from "./config/env.js";
import { setAppState, initialPlayerState } from "./shared/state";

async function main() {
  console.log("🚀 Starting Bot...");

  const client = createDiscordClient();
  const riffy = createRiffy(client);

  setAppState({
    bot: { client, riffy },
    player: { ...initialPlayerState },
  });

  client.on("raw", (data) => {
    riffy.updateVoiceState(data);
  });

  client.once(Events.ClientReady, async () => {
    console.log(`✅ Discord bot logged in as ${client.user?.tag}`);
    console.log(`📊 Connected to ${client.guilds.cache.size} guild(s)`);

    // Register commands
    await deployCommands();

    // Initialize Riffy
    riffy.init(client.user!.id);
  });

  // Handle slash commands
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
}

process.on("unhandledRejection", (error) => {
  console.error("Unhandled promise rejection:", error);
});

process.on("SIGINT", () => {
  console.log("\n👋 Shutting down...");
  process.exit(0);
});

main();
