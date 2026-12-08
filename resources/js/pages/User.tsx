import { Link } from "@inertiajs/react";
import Layout from "@/layout";
import UserCard, { User as UserType } from "@/user/user-card";

interface Props {
  user?: UserType;
}

export default function User({ user }: Props) {
  if (!user) return null;

  return (
    <Layout>
      <div className="mx-auto max-w-3xl px-6 py-12">
        <Link
          href="/homies"
          className="text-sm font-medium text-muted transition hover:text-ink"
        >
          {"← All homies"}
        </Link>

        <h1 className="mt-6 font-semibold text-4xl tracking-tight">
          {"The Good Homie"}
        </h1>

        <div className="mt-6">
          <UserCard {...user} linked={false} />
        </div>
      </div>
    </Layout>
  );
}
