const QUESTS = [
  { icon: "brain", title: "Generative A.I", state: "In progress", tone: "live", body: "Our current R&D focus: the fastest way to get an idea out of someone's head and onto a screen." },
  { icon: "controller", title: "Vibe Coding", state: "Unlocking soon", tone: "locked", body: "Next on the skill tree: going from idea to a product that actually runs. This site is a demo build." },
  { icon: "clapper", title: "Deep A.I projects", state: "Always on", tone: "on", body: "An independent creative team taking on projects that need serious A.I expertise." },
  { icon: "wizardhat", title: "Backup for other teams", state: "On call", tone: "on", body: "Expert advice when your team has the idea but not yet the A.I know-how to build it." },
];

export function QuestLog() {
  return (
    <section id="mission" className="quest" aria-labelledby="quest-title">
      <figure className="quest-art">
        <img src="/assets/portal.webp" alt="A glowing pixel portal in a purple crystal valley" className="px" />
        <span className="quest-corner tl" aria-hidden="true" />
        <span className="quest-corner br" aria-hidden="true" />
      </figure>
      <div className="quest-body">
        <h2 id="quest-title" className="quest-title">We exist to build the worlds you can imagine</h2>
        <p className="quest-intro">
          Innovation Content, a.k.a. the A.I team, hunts for newer, sharper formats and ways to tell stories, so no idea stays stuck as a lonely dot. Current quest log:
        </p>
        <ul className="quest-list">
          {QUESTS.map((q) => (
            <li key={q.title} className={`quest-row is-${q.tone}`}>
              <img src={`/assets/icons/${q.icon}.png`} alt="" width={56} height={56} className="px quest-icon" />
              <div className="quest-text">
                <h3>{q.title}</h3>
                <p>{q.body}</p>
              </div>
              <span className="quest-state pxl">{q.state}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
