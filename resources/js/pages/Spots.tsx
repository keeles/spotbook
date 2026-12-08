import Layout from "@/layout";
import SpotCard, { Spot } from "@/spot/spot-card";

interface Props {
  spots?: Spot[];
}

export default function Spots({ spots }: Props) {
  return (
    <Layout>
      <div className="p-4">
        <h1>{"Recently added spots"}</h1>
        <p>{"The latest spots uploaded by members of the community"}</p>
        {spots && spots.length > 0 ? (
          <div className="grid grid-cols-3 gap-4">
            {spots.map((spot) => (
              <SpotCard {...spot} key={spot.id} />
            ))}
          </div>
        ) : (
          <p>{"Everybody is gatekeeping the spots..."}</p>
        )}
      </div>
    </Layout>
  );
}
