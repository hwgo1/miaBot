import { SlashCommandBuilder, ChatInputCommandInteraction } from "discord.js";
import { getAppState } from "../../shared/state";
import type { Command } from "../../shared/types";

export const stop: Command = {
  data: new SlashCommandBuilder()
    .setName("stop")
    .setDescription("Stop playback and clear queue"),

  async execute(interaction: ChatInputCommandInteraction) {
    const { bot } = getAppState();
    const player = bot.riffy.players.get(interaction.guildId!);

    if (!player) {
      await interaction.reply("❌ Nothing is playing!");
      return;
    }

    const queueSize = player.queue.size;

    player.queue.clear();
    player.stop();
    player.disconnect();

    bot.riffy.destroyPlayer(interaction.guildId!);

    await interaction.reply(
      `⏹️ Stopped! Cleared ${queueSize} track(s) from queue.`,
    );
  },
};
