/**
 * Team portfolio reels, played through each platform's official embed player.
 * To add or swap a video, edit VIDEOS: TikTok needs the numeric video id, Facebook the full reel link.
 */
type Video = { platform: "TikTok" | "Facebook" | "YouTube"; url: string; player: string; title: string; client?: string };

const fb = (url: string) =>
  `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false&width=320&height=568&autoplay=false`;
const tt = (id: string) =>
  `https://www.tiktok.com/player/v1/${id}?controls=1&progress_bar=1&play_button=1&volume_control=1&fullscreen_button=1&timestamp=0&music_info=0&description=0&rel=0&native_context_menu=0&closed_caption=1`;

const yt = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1`;

/** Landscape film shown big above the vertical reels. */
const FEATURE: Video = {
  platform: "YouTube",
  url: "https://www.youtube.com/watch?v=gas7IWiCnQ4",
  player: yt("gas7IWiCnQ4"),
  title: "Video cho khách hàng Ahamove trên YouTube",
  client: "Ahamove",
};

const VIDEOS: Video[] = [
  {
    platform: "TikTok",
    url: "https://www.tiktok.com/@meatdeli_official/video/7715797162692447496",
    player: tt("7715797162692447496"),
    title: "Video cho khách hàng Meat Deli trên TikTok",
    client: "Meat Deli",
  },
  {
    platform: "Facebook",
    url: "https://www.facebook.com/reel/940864034936903",
    player: fb("https://www.facebook.com/reel/940864034936903"),
    title: "Reel portfolio của team Innovation Content trên Facebook",
  },
  {
    platform: "Facebook",
    url: "https://www.facebook.com/reel/1198405309020921",
    player: fb("https://www.facebook.com/reel/1198405309020921"),
    title: "Reel portfolio thứ hai của team Innovation Content trên Facebook",
  },
];

export function Portfolio() {
  return (
    <section id="portfolio" className="pf" aria-labelledby="pf-title">
      <div className="pf-copy">
        <h2 id="pf-title" className="pf-title">
          Những thế giới
          <br />
          tụi mình đã xây
        </h2>
        <p className="pf-sub">
          Mỗi video bắt đầu từ một ý tưởng. Bấm play để xem ngay tại đây.<span className="pf-swipe"> Vuốt ngang để sang video tiếp theo.</span>
        </p>
      </div>
      <figure className="pf-feature">
        <div className="pf-tv">
          <div className="pf-tv-screen">
            <iframe
              src={FEATURE.player}
              title={FEATURE.title}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </div>
        <figcaption className="pf-cap">
          <span className="pf-client pxl">Khách hàng: {FEATURE.client}</span>
          <a className="pf-link" href={FEATURE.url} target="_blank" rel="noopener noreferrer">
            <span className="pf-link-play" aria-hidden="true" />
            <span>Xem trên YouTube</span>
          </a>
        </figcaption>
      </figure>
      <ul className="pf-reel" aria-label="Video portfolio">
        {VIDEOS.map((v) => (
          <li key={v.url} className="pf-item">
            <div className="pf-device">
              <div className="pf-screen">
                <iframe
                  src={v.player}
                  title={v.title}
                  loading="lazy"
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share; fullscreen"
                  allowFullScreen
                />
              </div>
            </div>
            {v.client && <span className="pf-client pxl">Khách hàng: {v.client}</span>}
            <a className="pf-link" href={v.url} target="_blank" rel="noopener noreferrer">
              <span className="pf-link-play" aria-hidden="true" />
              <span>Xem trên {v.platform}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
