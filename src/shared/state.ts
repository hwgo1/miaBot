import type { PlayerState, AppState } from "./types";

// Initialize empty player state
export const initialPlayerState: PlayerState = {
  isPlaying: false,
  isPaused: false,
  currentTrack: null,
  queue: [],
  volume: 100,
  loop: "off",
  voiceChannel: null,
  textChannel: null,
};

// Global state
export let appState: AppState | null = null;

export function setAppState(state: AppState): void {
  appState = state;
}

export function getAppState(): AppState {
  if (!appState) {
    throw new Error("App state not initialized");
  }
  return appState;
}
