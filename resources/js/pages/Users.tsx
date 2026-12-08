import Layout from "@/layout";
import UserCard, { User } from "@/user/user-card";

interface Props {
  users?: User[];
}

export default function Users({ users }: Props) {
  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-6 py-12">
        <header>
          <h1 className="font-semibold text-4xl tracking-tight">
            {"The homies"}
          </h1>
          <p className="mt-2 text-muted">
            {"The people building and sharing the scene."}
          </p>
        </header>

        {users && users.length > 0 ? (
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {users.map((user) => (
              <UserCard key={user.id} {...user} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-xl border border-dashed border-ink/15 p-10 text-center text-muted">
            {"Lol we have no homies..."}
          </div>
        )}
      </div>
    </Layout>
  );
}
