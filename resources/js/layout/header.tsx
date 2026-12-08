import { Link, usePage } from "@inertiajs/react";

const links = [
  { href: "/spots", label: "Spots" },
  { href: "/homies", label: "Homies" },
];

export default function Header() {
  const { url } = usePage();

  return (
    <header className="sticky top-0 z-10 border-b border-ink/10 bg-paper/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4">
        <Link
          href="/"
          className="font-semibold text-xl leading-none tracking-tight"
        >
          Spot<span className="text-brand">Book</span>
        </Link>

        <ul className="flex items-center gap-1">
          {links.map((link) => {
            const active = url === link.href || url.startsWith(`${link.href}/`);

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
      </nav>
    </header>
  );
}
