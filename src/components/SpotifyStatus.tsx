import SpotifyProgress from "@/components/SpotifyProgress";
import MarqueeText from "@/components/MarqueeText";
import type { LanyardData } from "@/hooks/useDiscordStatus";

interface Props {
  data: LanyardData | null;
}

const SpotifyStatus = ({ data }: Props) => {
  return (
    <div className="bg-greenish outline-blackish outline px-2 pb-4 shadow-brutalist min-w-0 max-w-full">
      <p className="mt-5 text-dim-black italic font-josefin text-md">Listening to...</p>

      <div className="flex">
        <img
          className="h-15 shrink-0 mr-2 shadow-brutalist-sm"
          src={data?.spotify?.album_art_url}
        />

        <div className="flex-1 min-w-0">
          <MarqueeText className="text-blackish font-krona text-2xl">
            {data?.spotify?.song ?? ""}
          </MarqueeText>
          <MarqueeText speed={40} className="text-dim-black font-josefin italic text-2xl">
            {data?.spotify?.artist ?? ""}
          </MarqueeText>
        </div>
      </div>

      <SpotifyProgress
        trackId={data?.spotify?.track_id!}
        start={data?.spotify?.timestamps.start!}
        end={data?.spotify?.timestamps.end!}
      />
    </div>
  );
};

export default SpotifyStatus;
