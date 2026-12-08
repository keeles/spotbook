import Layout from "@/layout";
import UserCard, { User } from "@/user/user-card";

interface Props {
  users?: User[];
}

export default function Users({ users }: Props) {
  return (
    <Layout>
      <div className="p-4">
        <h1>{"The homies"}</h1>
        {users && users.length > 0 ? (
          <div className="grid grid-cols-2 gap-4">
            {users.map((user) => (
              <UserCard {...user} key={user.id} />
            ))}
          </div>
        ) : (
          <p>{"lol we have no homies..."}</p>
        )}
      </div>
    </Layout>
  );
}
