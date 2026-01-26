import { SlashCommandBuilder, ChatInputCommandInteraction } from "discord.js";
import { getAppState } from "../../shared/state";
import type { Command } from "../../shared/types";

export const resume: Command = {
  data: new SlashCommandBuilder()
    .setName("resume")
    .setDescription("Resume playback"),

  async execute(interaction: ChatInputCommandInteraction) {
    const { bot } = getAppState();
    const player = bot.riffy.players.get(interaction.guildId!);

    if (!player) {
      await interaction.reply("❌ Nothing is playing!");
      return;
    }

    if (!player.paused) {
      await interaction.reply("▶️ Already playing!");
      return;
    }

    player.pause(false);
    await interaction.reply("▶️ Resumed!");
  },
};
