import { createDiscordClient } from "./bot/client";
import { createRiffy } from "./bot/player";
import { env } from "./config/env";
import { setAppState, initialPlayerState } from "./shared/state";

async function main() {
  console.log("🚀 Starting Bot...");

  // Create Discord client
  const client = createDiscordClient();

  // Setup ready event
  client.once("ready", () => {
    console.log(`✅ Discord bot logged in as ${client.user?.tag}`);
    console.log(`✅ Connected to ${client.guilds.cache.size} guild(s)`);
  });

  // Create Riffy instance
  const riffy = createRiffy(client);

  // Initialize app state
  setAppState({
    bot: { client, riffy },
    player: { ...initialPlayerState },
  });

  // Login to Discord
  try {
    await client.login(env.discord.token);
  } catch (error) {
    console.error("❌ Failed to login to Discord:", error);
    process.exit(1);
  }

  // Initialize Riffy after Discord is ready
  client.once("ready", () => {
    riffy.init(client.user!.id);
  });

  console.log("✅ Bot is ready!");
}

// Handle errors
process.on("unhandledRejection", (error) => {
  console.error("Unhandled promise rejection:", error);
});

process.on("SIGINT", () => {
  console.log("\n👋 Shutting down...");
  process.exit(0);
});

main();
