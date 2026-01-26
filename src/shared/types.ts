import {
  Client,
  type VoiceBasedChannel,
  ChatInputCommandInteraction,
  SlashCommandBuilder,
} from "discord.js";
import { Riffy } from "riffy";

// Player state that will be shared between bot and API
export interface PlayerState {
  isPlaying: boolean;
  isPaused: boolean;
  currentTrack: Track | null;
  queue: Track[];
  volume: number;
  loop: LoopMode;
  voiceChannel: string | null;
  textChannel: string | null;
}

export interface Track {
  title: string;
  author: string;
  uri: string;
  duration: number; // milliseconds
  thumbnail: string | null;
  requester: string; // user ID who requested
}

export type LoopMode = "off" | "track" | "queue";

// Command structure
export interface Command {
  data: SlashCommandBuilder;
  execute: (interaction: ChatInputCommandInteraction) => Promise<void>;
}

// Global app state
export interface AppState {
  bot: {
    client: Client;
    riffy: Riffy;
  };
  player: PlayerState;
}

// API Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface PlayerStateResponse {
  isPlaying: boolean;
  isPaused: boolean;
  currentTrack: Track | null;
  queue: Track[];
  volume: number;
  loop: LoopMode;
  voiceChannel: string | null;
  textChannel: string | null;
}

export interface PlayRequest {
  query: string;
  guildId: string;
  voiceChannelId: string;
  textChannelId: string;
}

export interface WebSocketMessage {
  type: "player:update" | "track:start" | "track:end" | "queue:update";
  data: any;
}
