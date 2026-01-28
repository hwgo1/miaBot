# MIA - Discord Music Bot

> A feature-rich Discord music bot with real-time web dashboard and advanced playback controls.

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-43853D?style=flat&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Fastify](https://img.shields.io/badge/Fastify-000000?style=flat&logo=fastify&logoColor=white)](https://www.fastify.io/)
[![Discord.js](https://img.shields.io/badge/Discord.js-5865F2?style=flat&logo=discord&logoColor=white)](https://discord.js.org/)

## Why

I built MIA to practice **backend system**, **real-time communication**, **audio streamings** and improve my RPG sessions with my friends.

## Features

### Currently Implemented

- **Multi-source playback** - YouTube, Spotify, SoundCloud support
- **Advanced controls** - Loop modes, volume, seek, queue management
- **RESTful API** - Complete player control via HTTP endpoints
- **Slash commands** - Discord's interaction system

### Coming soon...

- **Web dashboard** _(in progress)_ - React-based control panel
- **Drag-and-drop queue** - Reorder tracks visually
- **Timestamp looping** - Loop specific sections of tracks

## Tech Stack

- **Backend:** Node.js 22, TypeScript, Fastify
- **Bot Framework:** discord.js v14
- **Audio Processing:** Lavalink v4, Riffy client
- **API:** RESTful endpoints + WebSocket for real-time sync

## 📦 Installation

```bash
# Clone the repo
git clone https://github.com/yourusername/mia-bot.git
cd mia-bot

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your Discord token

# Configure Lavalink
cd lavalink
cp application.yml.example application.yml
# Add your Spotify credentials (optional)

# Download Lavalink
# Get latest from: https://github.com/lavalink-devs/Lavalink/releases

# Run Lavalink (terminal 1)
java -jar Lavalink.jar

# Run bot (terminal 2)
npm run dev
```

## Usage

**Discord Commands:**

```
/play <query>     - Play from YouTube, Spotify, or SoundCloud
/pause            - Pause playback
/resume           - Resume playback
/skip             - Skip current track
/stop             - Stop and clear queue
/volume <0-100>   - Set volume
/loop <mode>      - Set loop mode (off/track/queue)
/queue            - View current queue
```

**API Endpoints:**

```http
GET  /player/state?guildId=...    # Get player status
POST /player/play                  # Add track to queue
POST /player/pause                 # Pause playback
POST /player/resume                # Resume playback
POST /player/skip                  # Skip track
POST /player/volume                # Set volume
POST /player/seek                  # Seek to position
POST /player/loop                  # Set loop mode
```
