import { Link } from "@inertiajs/react";

export interface User {
  id: string;
  name: string;
}

interface UserCardProps extends User {
  linked?: boolean;
}

export default function UserCard({ id, name, linked = true }: UserCardProps) {
  const className =
    "flex items-center gap-3 rounded-xl border border-ink/10 bg-white p-4";

  const content = (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand/10 text-sm font-semibold uppercase text-brand">
        {name.charAt(0)}
      </span>
      <span className="min-w-0">
        <span className="block truncate font-medium">{name}</span>
        <span className="block text-xs text-muted">{`Homie #${id}`}</span>
      </span>
    </>
  );

  if (!linked) {
    return <div className={className}>{content}</div>;
  }

  return (
    <Link
      href={`/homies/${id}`}
      className={`${className} transition hover:border-ink/20 hover:shadow-sm`}
    >
      {content}
    </Link>
  );
}
