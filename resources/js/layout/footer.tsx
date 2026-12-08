export default function Footer() {
  return (
    <footer className="border-t border-ink/10">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-6 py-6 text-sm text-muted">
        <span>
          &copy; {new Date().getFullYear()} {"SpotBook"}
        </span>
        <span>{"Built by skaters, for skaters."}</span>
      </div>
    </footer>
  );
}
