import { Link } from "@inertiajs/react";
import Layout from "@/layout";
import SpotCard, { Spot } from "@/spot/spot-card";

interface Props {
  spots?: Spot[];
}

export default function Spots({ spots }: Props) {
  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-6 py-12">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-semibold text-4xl tracking-tight">{"Spots"}</h1>
            <p className="mt-2 text-muted">
              {"The latest spots uploaded by members of the community."}
            </p>
          </div>
          <Link
            href="/spots/new"
            className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white transition hover:bg-ink/90"
          >
            {"Add a spot"}
          </Link>
        </header>

        {spots && spots.length > 0 ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {spots.map((spot) => (
              <SpotCard key={spot.id} {...spot} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-xl border border-dashed border-ink/15 p-10 text-center text-muted">
            {"Everybody is gatekeeping the spots..."}
          </div>
        )}
      </div>
    </Layout>
  );
}
