export default function Header() {
  return (
    <header>
      <nav>
        <ul className="flex gap-2">
          <li>
            <a href="/spots">{"Spots"}</a>
          </li>
          <li>
            <a href="/homies">{"Homies"}</a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
