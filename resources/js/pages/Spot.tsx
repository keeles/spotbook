import { Link } from "@inertiajs/react";
import Layout from "@/layout";
import SpotCard, { Spot } from "@/spot/spot-card";

interface Props {
  spot: Spot;
}

export default function SpotPage({ spot }: Props) {
  if (!spot) return null;
  console.log(spot);

  return (
    <Layout>
      <div className="mx-auto max-w-3xl px-6 py-12">
        <Link
          href="/spots"
          className="text-sm font-medium text-muted transition hover:text-ink"
        >
          {"← All spots"}
        </Link>

        <div className="mt-6">
          <SpotCard {...spot} linked={false} />
        </div>
      </div>
    </Layout>
  );
}
