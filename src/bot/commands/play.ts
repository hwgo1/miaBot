import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  GuildMember,
} from "discord.js";
import { getAppState } from "../../shared/state.js";
import { searchTrack } from "../utils/search.js";
import type { Command } from "../../shared/types.js";

export const play: Command = {
  data: new SlashCommandBuilder()
    .setName("play")
    .setDescription("Play a song or playlist")
    .addStringOption((option) =>
      option
        .setName("query")
        .setDescription("Song name or URL (YouTube, Spotify)")
        .setRequired(true),
    ) as SlashCommandBuilder,

  async execute(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply();

    const { bot } = getAppState();
    const member = interaction.member as GuildMember;

    if (!member.voice.channel) {
      await interaction.editReply("❌ You need to be in a voice channel!");
      return;
    }

    const query = interaction.options.getString("query", true);

    // Search track
    const result = await searchTrack(bot.riffy, query, interaction.user);

    if (!result || !result.tracks || result.tracks.length === 0) {
      await interaction.editReply(`❌ No results found for: \`${query}\``);
      return;
    }

    // Get existing player
    const existingPlayer = bot.riffy.players.get(interaction.guildId!);

    let player = existingPlayer;

    // Create player if doesn't exist
    if (!player) {
      // Get first available node
      const nodes = Array.from(bot.riffy.nodeMap.values());
      const node = nodes[0];

      if (!node) {
        await interaction.editReply("❌ No Lavalink nodes available.");
        return;
      }

      // Create connection first
      await bot.riffy.createConnection({
        guildId: interaction.guildId!,
        voiceChannel: member.voice.channel.id,
        textChannel: interaction.channelId,
        deaf: true,
        mute: false,
      });

      // Now get the player that was created
      player = bot.riffy.players.get(interaction.guildId!);

      if (!player) {
        await interaction.editReply("❌ Failed to create player.");
        return;
      }
    }

    // Add tracks to queue
    if (result.loadType === "PLAYLIST_LOADED" && result.playlistInfo) {
      for (const track of result.tracks) {
        if (!track) continue;
        player.queue.add(track);
      }

      await interaction.editReply(
        `✅ Added playlist **${result.playlistInfo.name}** (${result.tracks.length} tracks)`,
      );
    } else {
      const track = result.tracks[0];

      if (!track) {
        await interaction.editReply("❌ Failed to load track.");
        return;
      }

      player.queue.add(track);

      await interaction.editReply(
        `✅ Added to queue: **${track.info.title}** by ${track.info.author}`,
      );
    }

    // Start playing if idle
    if (!player.playing && !player.paused) {
      player.play();
    }
  },
};
