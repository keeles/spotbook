import { Link, usePage } from "@inertiajs/react";
import { SharedProps } from "@/types";

const links = [
  { href: "/spots", label: "Spots" },
  { href: "/homies", label: "Homies" },
];

export default function Header() {
  const { url, props } = usePage<SharedProps>();
  // NOTE: fields are on the auth value there is not a .user field
  const user = props.auth ?? null;

  return (
    <header className="sticky top-0 z-10 border-b border-ink/10 bg-paper/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-4">
        <Link
          href="/"
          className="font-semibold text-xl leading-none tracking-tight"
        >
          Spot<span className="text-brand">Book</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <ul className="flex items-center gap-1">
            {links.map((link) => {
              const active =
                url === link.href || url.startsWith(`${link.href}/`);

              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "bg-ink text-white"
                        : "text-muted hover:bg-ink/5 hover:text-ink"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2 border-l border-ink/10 pl-2">
            {user ? (
              <>
                <Link
                  href={`/homies/${user.id}`}
                  className="hidden max-w-36 truncate text-sm font-medium text-muted transition hover:text-ink sm:block"
                >
                  {user.name}
                </Link>
                <Link
                  href="/logout"
                  method="post"
                  as="button"
                  className="rounded-full border border-ink/15 px-4 py-2 text-sm font-medium transition hover:border-ink/30"
                >
                  {"Log out"}
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-full px-4 py-2 text-sm font-medium text-muted transition hover:bg-ink/5 hover:text-ink"
                >
                  {"Log in"}
                </Link>
                <Link
                  href="/register"
                  className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-white transition hover:bg-ink/90"
                >
                  {"Join"}
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
