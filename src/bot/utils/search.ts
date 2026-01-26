import { Riffy } from "riffy";
import type { User } from "discord.js";

export async function searchTrack(riffy: Riffy, query: string, user: User) {
  try {
    // Direct URL
    if (query.startsWith("http://") || query.startsWith("https://")) {
      const result = await riffy.resolve({ query, requester: user });
      return result;
    }

    const cleanQuery = query.replace(/^ytmsearch:/i, "");

    // Search on YouTube Music
    const result = await riffy.resolve({
      query: `ytmsearch:${cleanQuery}`,
      requester: user,
    });
    return result;
  } catch (error) {
    console.error("[Search] Error searching track:", error);
    return null;
  }
}
