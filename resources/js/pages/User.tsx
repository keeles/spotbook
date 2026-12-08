import Layout from "@/layout";
import UserCard, { User as UserType } from "@/user/user-card";

interface Props {
  user?: UserType;
}

export default function User({ user }: Props) {
  if (!user) return null;

  return (
    <Layout>
      <div className="p-4">
        <h1>{"The Good Homie"}</h1>
        <UserCard {...user} key={user.id} />
      </div>
    </Layout>
  );
}
