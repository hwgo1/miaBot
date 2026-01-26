import { REST, Routes } from "discord.js";
import { env } from "../config/env";
import { commands } from "./commands";

export async function deployCommands() {
  const rest = new REST().setToken(env.discord.token);

  const commandData = commands.map((cmd) => cmd.data.toJSON());

  try {
    console.log(
      `[Commands] Registering ${commandData.length} slash commands...`,
    );

    await rest.put(
      Routes.applicationGuildCommands(
        env.discord.clientId,
        env.discord.guildId,
      ),
      {
        body: commandData,
      },
    );
  } catch (error) {
    console.error("[Commands] Failed to register:", error);
  }
}
