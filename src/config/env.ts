import dotenv from "dotenv";
import z from "zod";

dotenv.config();

const envSchema = z.object({
  // Discord
  DISCORD_TOKEN: z.string().min(1, "Discord token is required"),
  DISCORD_CLIENT_ID: z.string().min(1, "Discord client ID is required"),
  DISCORD_GUILD_ID: z.string().min(1, "Discord guild ID is required"),

  // Lavalink
  LAVALINK_HOST: z.string().default("localhost"),
  LAVALINK_PORT: z.coerce.number().min(1).max(65535).default(2333),
  LAVALINK_PASSWORD: z.string().default("youshallnotpass"),
  LAVALINK_SECURE: z.coerce.boolean().default(false),

  // API
  API_PORT: z.coerce.number().min(1).max(65535).default(3001),
  API_HOST: z.string().default("0.0.0.0"),

  // ENV
  NODE_ENV: z.enum(["development", "production"]).default("development"),
});

// Parse and validate
const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Invalid environment variables:");
  console.error(parsed.error.format());
  process.exit(1);
}

export const env = {
  discord: {
    token: parsed.data.DISCORD_TOKEN,
    clientId: parsed.data.DISCORD_CLIENT_ID,
    guildId: parsed.data.DISCORD_GUILD_ID,
  },
  lavalink: {
    host: parsed.data.LAVALINK_HOST,
    port: parsed.data.LAVALINK_PORT,
    password: parsed.data.LAVALINK_PASSWORD,
    secure: parsed.data.LAVALINK_SECURE,
  },
  api: {
    port: parsed.data.API_PORT,
    host: parsed.data.API_HOST,
  },
  nodeEnv: parsed.data.NODE_ENV,
} as const;

// Type inference automático!
export type Env = typeof env;
