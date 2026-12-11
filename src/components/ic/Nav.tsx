const LINKS: [string, string][] = [
  ["#idea", "Idea"],
  ["#world", "World"],
  ["#mission", "Mission"],
  ["#work", "Work"],
  ["#team", "Team"],
];

export function Nav() {
  return (
    <header className="nav">
      <a href="#top" className="nav-logo" aria-label="Innovation Content, back to top">
        <img className="px" src="/assets/logo.png" alt="" width={36} height={36} />
        <span>
          Innovation
          <br />
          Content
        </span>
      </a>
      <nav className="nav-links" aria-label="Page sections">
        {LINKS.map(([href, label]) => (
          <a key={href} href={href} className="nav-link">
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}
