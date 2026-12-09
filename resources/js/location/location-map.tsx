import { useEffect } from "react";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import type { LatLon } from "./location-picker";

export interface MapFocus extends LatLon {
  zoom: number;
}

interface LocationMapProps {
  value: LatLon | null;
  onChange: (value: LatLon) => void;
  focus: MapFocus | null;
  apiKey: string;
}

const pinIcon = new L.Icon({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const WORLD_CENTER: [number, number] = [20, 0];

function MapController({ focus }: { focus: MapFocus | null }) {
  const map = useMap();

  useEffect(() => {
    if (focus) map.flyTo([focus.lat, focus.lon], focus.zoom);
  }, [focus, map]);

  return null;
}

function MapClickHandler({ onClick }: { onClick: (value: LatLon) => void }) {
  useMapEvents({
    click: (event) => onClick({ lat: event.latlng.lat, lon: event.latlng.lng }),
  });

  return null;
}

export default function LocationMap({
  value,
  onChange,
  focus,
  apiKey,
}: LocationMapProps) {
  const retina = typeof window !== "undefined" && window.devicePixelRatio > 1;
  const center: [number, number] = value
    ? [value.lat, value.lon]
    : WORLD_CENTER;
  const tileUrl = `https://maps.geoapify.com/v1/tile/osm-bright/{z}/{x}/{y}${
    retina ? "@2x" : ""
  }.png?apiKey=${encodeURIComponent(apiKey)}`;

  return (
    <MapContainer
      center={center}
      zoom={value ? 17 : 2}
      minZoom={2}
      maxZoom={20}
      className="h-72 w-full sm:h-80"
    >
      <TileLayer
        url={tileUrl}
        maxZoom={20}
        attribution={
          'Powered by <a href="https://www.geoapify.com/" target="_blank" rel="noopener noreferrer">Geoapify</a> | <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a> | <a href="https://openmaptiles.org/" target="_blank" rel="noopener noreferrer">© OpenMapTiles</a>'
        }
      />
      <MapClickHandler onClick={onChange} />
      {value && (
        <Marker
          position={[value.lat, value.lon]}
          icon={pinIcon}
          draggable
          eventHandlers={{
            dragend: (event) => {
              const position = event.target.getLatLng();
              onChange({ lat: position.lat, lon: position.lng });
            },
          }}
        />
      )}
      <MapController focus={focus} />
    </MapContainer>
  );
}
