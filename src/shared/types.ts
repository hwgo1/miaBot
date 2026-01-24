import { Client, type VoiceBasedChannel } from "discord.js";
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
  durantion: number; // milliseconds
  thumbnail: string | null;
  requester: string; // user ID who requested
}

export type LoopMode = "off" | "track" | "queue";

// Global app state
export interface AppState {
  bot: {
    client: Client;
    riffy: Riffy;
  };
  player: PlayerState;
}
