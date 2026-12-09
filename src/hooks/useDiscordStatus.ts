import { useEffect, useState } from "react";

export type Status = "online" | "idle" | "dnd" | "offline";

export interface ActivityTimestamps {
  start?: number;
  end?: number;
}

export interface ActivityAssets {
  large_image?: string;
  large_text?: string;
  small_image?: string;
  small_text?: string;
}

export interface ActivityEmoji {
  name: string;
  id?: string;
  animated?: boolean;
}

export interface ActivityParty {
  id?: string;
  size?: [number, number];
}

export interface Activity {
  id: string;
  name: string;
  /** 0: Playing, 1: Streaming, 2: Listening, 3: Watching, 4: Custom, 5: Competing */
  type: 0 | 1 | 2 | 3 | 4 | 5;
  state?: string;
  details?: string;
  timestamps?: ActivityTimestamps;
  assets?: ActivityAssets;
  emoji?: ActivityEmoji;
  party?: ActivityParty;
  application_id?: string;
  session_id?: string;
  buttons?: string[];
  created_at: number;
}

export interface SpotifyData {
  track_id: string;
  timestamps: {
    start: number;
    end: number;
  };
  album: string;
  album_art_url: string;
  artist: string;
  song: string;
}

export interface DiscordUser {
  id: string;
  username: string;
  avatar: string;
  discriminator: string;
  bot: boolean;
  global_name: string | null;
}

export interface LanyardData {
  spotify: SpotifyData | null;
  listening_to_spotify: boolean;
  discord_user: DiscordUser;
  discord_status: Status;
  activities: Activity[];
  active_on_discord_web: boolean;
  active_on_discord_mobile: boolean;
  active_on_discord_desktop: boolean;
}

export interface UseDiscordStatusReturn {
  data: LanyardData | null;
  isLoading: boolean;
  error: string | null;
}

interface SocketMessage {
  op: number;
  t?: "INIT_STATE" | "PRESENCE_UPDATE";
  d?: unknown;
}

const SOCKET_URL = "wss://api.lanyard.rest/socket";
const OP_EVENT = 0;
const OP_HELLO = 1;
const OP_INITIALIZE = 2;
const OP_HEARTBEAT = 3;

export const useDiscordStatus = (discordId: string): UseDiscordStatusReturn => {
  const [data, setData] = useState<LanyardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let socket: WebSocket;
    let heartbeat: ReturnType<typeof setInterval>;
    let reconnect: ReturnType<typeof setTimeout>;
    let disposed = false;
    let attempts = 0;

    setData(null);
    setError(null);
    setIsLoading(true);

    const connect = () => {
      socket = new WebSocket(SOCKET_URL);

      socket.onmessage = ({ data: raw }: MessageEvent<string>) => {
        const message = JSON.parse(raw) as SocketMessage;

        if (message.op === OP_HELLO) {
          const { heartbeat_interval } = message.d as {
            heartbeat_interval: number;
          };

          attempts = 0;
          socket.send(
            JSON.stringify({
              op: OP_INITIALIZE,
              d: { subscribe_to_id: discordId },
            }),
          );

          clearInterval(heartbeat);
          heartbeat = setInterval(
            () => socket.send(JSON.stringify({ op: OP_HEARTBEAT })),
            heartbeat_interval,
          );
        } else if (message.op === OP_EVENT && message.d) {
          setData(message.d as LanyardData);
          setError(null);
          setIsLoading(false);
        }
      };

      socket.onerror = () => setError("WebSocket connection error");

      socket.onclose = () => {
        clearInterval(heartbeat);
        if (disposed) return;

        reconnect = setTimeout(connect, Math.min(1000 * 2 ** attempts++, 30000));
      };
    };

    connect();

    return () => {
      disposed = true;
      clearInterval(heartbeat);
      clearTimeout(reconnect);
      socket.close();
    };
  }, [discordId]);

  return { data, isLoading, error };
};
