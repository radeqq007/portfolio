import { cn } from "@/utils";
import { useEffect, useMemo, useState } from "react";

interface SpotifyProgressProps {
  trackId: string;
  start: number;
  end: number;
  bars?: number;
}

const MIN_HEIGHT = 0.20;
const DEFAULT_BARS = 30;
const TICK_MS = 250;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const formatTime = (ms: number) => {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
};

const hashString = (value: string) => {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

const createRandom = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const buildWave = (seed: number, count: number) => {
  const random = createRandom(seed);

  const slowFreq = 0.2 + random() * 0.2;
  const slowPhase = random() * Math.PI * 2;
  const fastFreq = 0.8 + random() * 0.6;
  const fastPhase = random() * Math.PI * 2;

  return Array.from({ length: count }, (_, i) => {
    const slow = Math.abs(Math.sin(i * slowFreq + slowPhase));
    const fast = Math.abs(Math.sin(i * fastFreq + fastPhase));
    const jitter = 0.85 + random() * 0.15;
    return (0.3 + 0.7 * (0.6 * slow + 0.4 * fast)) * jitter;
  });
};

const useNow = (intervalMs: number) => {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return now;
};

const SpotifyProgress = ({
  trackId,
  start,
  end,
  bars = DEFAULT_BARS,
}: SpotifyProgressProps) => {
  const now = useNow(TICK_MS);
  const wave = useMemo(() => buildWave(hashString(trackId), bars), [trackId, bars]);

  const duration = Math.max(end - start, 1);
  const elapsed = clamp(now - start, 0, duration);
  const progress = elapsed / duration;

  return (
    <div
      className="mt-2 flex items-center gap-3"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={Math.round(duration / 1000)}
      aria-valuenow={Math.floor(elapsed / 1000)}
      aria-valuetext={`${formatTime(elapsed)} of ${formatTime(duration)}`}
    >
      <div className="flex h-12 flex-1 items-center gap-0.5" aria-hidden="true">
        {wave.map((peak, i) => {
          const fill = clamp(progress * bars - i, 0, 1);
          const height = MIN_HEIGHT + (peak - MIN_HEIGHT) * fill;

          return (
            <div
              key={i}
              className={cn(
                "flex-1 rounded-full transition-[height] duration-300 ease-linear motion-reduce:transition-none",
                fill > 0 ? "bg-blackish" : "bg-blackish/50",
              )}
              style={{ height: `${height * 100}%` }}
            />
          );
        })}
      </div>

      <span className="shrink-0 font-josefin text-sm italic tabular-nums text-dim-black">
        {formatTime(elapsed)} / {formatTime(duration)}
      </span>
    </div>
  );
};

export default SpotifyProgress;
