import { Link } from "@inertiajs/react";

export interface Spot {
  id: string;
  name: string;
  description: string;
  bust_factor?: number;
  lat: number;
  lon: number;
  created_at: string;
  user_id: number;
}

interface SpotCardProps extends Spot {
  linked?: boolean;
}

export default function SpotCard({
  id,
  name,
  description,
  bust_factor,
  lat,
  lon,
  created_at,
  linked = true,
}: SpotCardProps) {
  const className =
    "flex h-full flex-col gap-3 rounded-xl border border-ink/10 bg-white p-5";

  const content = (
    <>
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
