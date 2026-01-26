import { SlashCommandBuilder, ChatInputCommandInteraction } from "discord.js";
import { getAppState } from "../../shared/state.js";
import type { Command } from "../../shared/types.js";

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

    if (!player.current) {
      await interaction.reply("❌ No track is currently playing!");
      return;
    }

    const currentTitle = player.current.info.title;
    const hasNext = player.queue.size > 0;

    player.stop();

    if (hasNext) {
      await interaction.reply(
        `⏭️ Skipped: **${currentTitle}**\nNow playing next track...`,
      );
    } else {
      await interaction.reply(
        `⏭️ Skipped: **${currentTitle}**\nQueue is now empty.`,
      );
    }
  },
};
