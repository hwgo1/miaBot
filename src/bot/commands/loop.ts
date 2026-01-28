import { SlashCommandBuilder, ChatInputCommandInteraction } from "discord.js";
import { getAppState } from "../../shared/state";
import type { Command, LoopMode } from "../../shared/types";

export const loop: Command = {
  data: new SlashCommandBuilder()
    .setName("loop")
    .setDescription("Set loop mode")
    .addStringOption((option) =>
      option
        .setName("mode")
        .setDescription("Loop mode")
        .setRequired(true)
        .addChoices(
          { name: "🔁 Queue - Loop entire queue", value: "queue" },
          { name: "🔂 Track - Loop current track", value: "track" },
          { name: "➡️ Off - No loop", value: "off" },
        ),
    ) as SlashCommandBuilder,

  async execute(interaction: ChatInputCommandInteraction) {
    const { bot } = getAppState();
    const player = bot.riffy.players.get(interaction.guildId!);

    if (!player) {
      await interaction.reply("❌ Nothing is playing!");
      return;
    }

    const mode = interaction.options.getString("mode", true) as LoopMode;

    // Set loop mode on player
    switch (mode) {
      case "off":
        player.setLoop("none");
        await interaction.reply("➡️ Loop disabled");
        break;
      case "track":
        player.setLoop("track");
        await interaction.reply("🔂 Looping current track");
        break;
      case "queue":
        player.setLoop("queue");
        await interaction.reply("🔁 Looping queue");
        break;
    }
  },
};
