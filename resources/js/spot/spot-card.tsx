import { Link } from "@inertiajs/react";

export interface SpotImage {
  id: number;
  storage_key: string;
}

export interface Spot {
  id: string;
  name: string;
  description: string;
  bust_factor?: number;
  lat: number;
  lon: number;
  created_at: string;
  user_id: number;
  images?: SpotImage[];
}

interface SpotCardProps extends Spot {
  linked?: boolean;
}

function imageUrl(image: SpotImage): string {
  const key = image.storage_key;

  if (
    key.startsWith("http://") ||
    key.startsWith("https://") ||
    key.startsWith("/storage/")
  ) {
    return key;
  }

  return `/storage/${key.replace(/^\/+/, "")}`;
}

export default function SpotCard({
  id,
  name,
  description,
  bust_factor,
  lat,
  lon,
  created_at,
  images = [],
  linked = true,
}: SpotCardProps) {
  const [cover, ...rest] = images;

  const className =
    "flex h-full flex-col overflow-hidden rounded-xl border border-ink/10 bg-white";

  const media = cover ? (
    linked ? (
      <img
        src={imageUrl(cover)}
        alt={`${name} spot`}
        loading="lazy"
        className="aspect-[16/10] w-full object-cover"
      />
    ) : (
      <div>
        <img
          src={imageUrl(cover)}
          alt={`${name} photo 1`}
          className="aspect-[16/9] w-full object-cover"
        />
        {rest.length > 0 && (
          <div className="grid grid-cols-3 gap-0.5 sm:grid-cols-4">
            {rest.map((image, index) => (
              <img
                key={image.id}
                src={imageUrl(image)}
                alt={`${name} photo ${index + 2}`}
                loading="lazy"
                className="aspect-square w-full object-cover"
              />
            ))}
          </div>
        )}
      </div>
    )
  ) : null;

  const content = (
    <>
      {media}

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold leading-tight">{name}</h3>
          {typeof bust_factor === "number" && (
            <span className="shrink-0 rounded-full bg-brand/10 px-2.5 py-1 text-xs font-medium text-brand">
              {`Bust ${bust_factor}/5`}
            </span>
          )}
        </div>

        <p className="line-clamp-2 text-sm text-muted">{description}</p>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-ink/10 pt-3 text-xs text-muted">
          <span className="font-mono">
            {`${lat.toFixed(3)}, ${lon.toFixed(3)}`}
          </span>
          <span>{`Added ${created_at}`}</span>
        </div>
      </div>
    </>
  );

  if (!linked) {
    return <div className={className}>{content}</div>;
  }

  return (
    <Link
      href={`/spots/${id}`}
      className={`${className} transition hover:-translate-y-0.5 hover:border-ink/20 hover:shadow-md`}
    >
      {content}
    </Link>
  );
}
