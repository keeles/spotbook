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
      <div>
        <div>
          <h1>{"SpotBook"}</h1>
          <p>
            {
              "Welcome to the spotbook, a community driven collection of skate spots for all to enjoy!"
            }
          </p>
        </div>
        <div>
          <h4>{"Meet the latest homies:"}</h4>
          <div>
            {users && users.length > 0 ? (
              <div className="flex-col">
                {users.map((u) => (
                  <UserCard {...u} />
                ))}
              </div>
            ) : (
              <p>{"we don't have any..."}</p>
            )}
          </div>
        </div>
        <div>
          <h4>{"Hot new spots!"}</h4>
          <div>
            {spots && spots.length > 0 ? (
              <div className="grid grid-cols-3 gap-4">
                {spots.map((s) => (
                  <SpotCard {...s} />
                ))}
              </div>
            ) : (
              <p>{"Everybody is gatekeeping the curbs..."}</p>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
