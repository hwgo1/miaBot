import { SlashCommandBuilder, ChatInputCommandInteraction } from "discord.js";
import { getAppState } from "../../shared/state";
import type { Command } from "../../shared/types";

export const skip: Command = {
  data: new SlashCommandBuilder()
    .setName("skip")
    .setDescription("Skip the current song"),

  async execute(interaction: ChatInputCommandInteraction) {
    const { bot } = getAppState();
    const player = bot.riffy.players.get(interaction.guildId!);

    if (!player) {
      await interaction.reply("❌ Nothing is playing!");
      return;
    }

    if (!player.current && player.queue.size === 0) {
      await interaction.reply("❌ Queue is empty!");
      return;
    }

    const currentTitle = player.current?.info.title || "Unknown";

    player.stop();

    await interaction.reply(`⏭️ Skipped: **${currentTitle}**`);
  },
};
