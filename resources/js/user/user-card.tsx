export interface User {
  id: string;
  name: string;
}

export default function UserCard({ id, name }: User) {
  return (
    <div className="p-2 flex-col">
      <h3>{name}</h3>
      <p>{`ID: ${id}`}</p>
    </div>
  );
}
