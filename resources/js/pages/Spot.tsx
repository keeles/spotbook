import SpotCard, { Spot } from "@/spot/spot-card";

interface Props {
  spot: Spot;
}

export default function Spots({ spot }: Props) {
  if (!spot) return null;

  return (
    <div>
      <SpotCard {...spot} />
    </div>
  );
}
