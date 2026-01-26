import { ChatInputCommandInteraction } from "discord.js";
import { commands } from "../commands";

export async function handleInteraction(
  interaction: ChatInputCommandInteraction,
) {
  if (!interaction.isChatInputCommand()) return;

  const command = commands.find(
    (cmd) => cmd.data.name === interaction.commandName,
  );

  if (!command) {
    console.warn(`[Interaction] Unknown command: ${interaction.commandName}`);
    return;
  }

  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(
      `[Interaction] Error executing ${interaction.commandName}:`,
      error,
    );

    const reply = {
      content: "❌ An error occurred while executing this command!",
      ephemeral: true,
    };

    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(reply);
    } else {
      await interaction.reply(reply);
    }
  }
}
