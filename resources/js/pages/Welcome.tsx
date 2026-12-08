import { Link } from "@inertiajs/react";
import Layout from "@/layout";
import SpotCard, { Spot } from "@/spot/spot-card";
import UserCard, { User } from "@/user/user-card";

interface Props {
  users?: User[];
  spots?: Spot[];
}

export default function Welcome({ users, spots }: Props) {
  return (
    <Layout>
      <section className="mx-auto max-w-6xl px-6 pb-16 pt-16 sm:pt-24">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
          {"Community skate map"}
        </p>
        <h1 className="mt-4 max-w-2xl font-semibold text-5xl leading-[1.05] tracking-tight sm:text-6xl">
          {"Find the spots worth skating."}
        </h1>
        <p className="mt-5 max-w-xl text-lg text-muted">
          {
            "Welcome to SpotBook, a community-driven collection of skate spots for all to enjoy."
          }
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/spots"
            className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-white transition hover:bg-ink/90"
          >
            {"Browse spots"}
          </Link>
          <Link
            href="/spots/new"
            className="rounded-full border border-ink/15 bg-white px-6 py-3 text-sm font-medium transition hover:border-ink/30"
          >
            {"Add a spot"}
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-semibold text-3xl tracking-tight">
              {"Meet the latest homies"}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {"The people keeping the scene alive."}
            </p>
          </div>
          <Link
            href="/homies"
            className="text-sm font-medium text-muted transition hover:text-ink"
          >
            {"All homies →"}
          </Link>
        </div>

        {users && users.length > 0 ? (
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {users.map((user) => (
              <UserCard key={user.id} {...user} />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-dashed border-ink/15 p-8 text-center text-sm text-muted">
            {"We don't have any homies yet."}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-semibold text-3xl tracking-tight">
              {"Hot new spots"}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {"Freshly added by the community."}
            </p>
          </div>
          <Link
            href="/spots"
            className="text-sm font-medium text-muted transition hover:text-ink"
          >
            {"All spots →"}
          </Link>
        </div>

        {spots && spots.length > 0 ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {spots.map((spot) => (
              <SpotCard key={spot.id} {...spot} />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-dashed border-ink/15 p-8 text-center text-sm text-muted">
            {"Everybody is gatekeeping the curbs..."}
          </div>
        )}
      </section>
    </Layout>
  );
}
