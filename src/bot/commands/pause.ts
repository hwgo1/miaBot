import { SlashCommandBuilder, ChatInputCommandInteraction } from "discord.js";
import { getAppState } from "../../shared/state";
import type { Command } from "../../shared/types";

export const pause: Command = {
  data: new SlashCommandBuilder()
    .setName("pause")
    .setDescription("Pause the current song"),

  async execute(interaction: ChatInputCommandInteraction) {
    const { bot } = getAppState();

    const player = bot.riffy.players.get(interaction.guildId!);

    if (!player) {
      await interaction.reply("❌ Nothing is playing!");
      return;
    }

    if (!player?.playing) {
      await interaction.reply("❌ Nothing is playing!");
      return;
    }

    player.pause(true);
    await interaction.reply("⏸️ Paused!");
  },
};
