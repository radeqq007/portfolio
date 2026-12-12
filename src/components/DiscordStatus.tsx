import { useDiscordStatus } from "@/hooks/useDiscordStatus";
import SpotifyStatus from "@/components/SpotifyStatus";

const DiscordStatus = () => {
  const { isLoading, data, error } = useDiscordStatus("695965239556177980");

  if (isLoading || error !== null) return <></>;

  return (
    <div className="ml-2 min-w-0">
      {data?.listening_to_spotify && <SpotifyStatus data={data} />}
    </div>
  );
};

export default DiscordStatus;
