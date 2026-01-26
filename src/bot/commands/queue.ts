import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
} from "discord.js";
import { getAppState } from "../../shared/state.js";
import type { Command } from "../../shared/types.js";

export const queue: Command = {
  data: new SlashCommandBuilder()
    .setName("queue")
    .setDescription("Show the current queue"),

  async execute(interaction: ChatInputCommandInteraction) {
    const { bot } = getAppState();
    const player = bot.riffy.players.get(interaction.guildId!);

    if (!player) {
      await interaction.reply("❌ Nothing is playing!");
      return;
    }

    const current = player.current;
    const queue = player.queue;

    if (!current && queue.size === 0) {
      await interaction.reply("Queue is empty!");
      return;
    }

    const embed = new EmbedBuilder()
      .setColor("#5865F2")
      .setTitle("🎵 Music Queue")
      .setTimestamp();

    // Now playing
    if (current) {
      const duration = current.info.length
        ? formatDuration(current.info.length)
        : "Live";

      embed.addFields({
        name: "▶️ Now Playing",
        value: `**${current.info.title}**\nby ${current.info.author}\nDuration: ${duration}`,
      });
    }

    // Queue
    if (queue.size > 0) {
      const tracks = Array.from(queue);
      const queueList = tracks
        .slice(0, 10)
        .map((track, index) => {
          const duration = track.info.length
            ? formatDuration(track.info.length)
            : "Live";
          return `${index + 1}. **${track.info.title}** (${duration})`;
        })
        .join("\n");

      embed.addFields({
        name: `Up Next (${queue.size} track${queue.size > 1 ? "s" : ""})`,
        value: queueList || "Empty",
      });

      if (queue.size > 10) {
        embed.setFooter({ text: `... and ${queue.size - 10} more` });
      }
    }

    await interaction.reply({ embeds: [embed] });
  },
};

function formatDuration(ms: number): string {
  const seconds = Math.floor((ms / 1000) % 60);
  const minutes = Math.floor((ms / (1000 * 60)) % 60);
  const hours = Math.floor(ms / (1000 * 60 * 60));

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}
