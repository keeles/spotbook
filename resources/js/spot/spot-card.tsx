export interface Spot {
  id: string;
  name: string;
  description: string;
  lat: number;
  lon: number;
  created_at: string;
  user_id: number;
}

export default function SpotCard({
  id,
  name,
  description,
  lat,
  lon,
  created_at,
}: Spot) {
  return (
    <div className="border border-black rounded-sm p-2 flex-col">
      <h3>{name}</h3>
      <p>{`ID: ${id}`}</p>
      <p>{`Posted: ${created_at}`}</p>
      <p>{description}</p>
      <ul>
        <li key={lat}>{`Latitude: ${lat}`}</li>
        <li key={lon}>{`Longitude: ${lon}`}</li>
      </ul>
    </div>
  );
}
