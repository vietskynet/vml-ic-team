const LINKS: [string, string][] = [
  ["#khoi-tao", "Ý tưởng"],
  ["#the-gioi", "Thế giới"],
  ["#nhiem-vu", "Sứ mệnh"],
  ["#portfolio", "Video"],
  ["#party", "Team"],
];

export function Nav() {
  return (
    <header className="nav">
      <a href="#top" className="nav-logo" aria-label="Innovation Content, về đầu trang">
        <img className="px" src="/assets/logo.png" alt="" width={36} height={36} />
        <span>
          Innovation
          <br />
          Content
        </span>
      </a>
      <nav className="nav-links" aria-label="Các phần của trang">
        {LINKS.map(([href, label]) => (
          <a key={href} href={href} className="nav-link">
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}
