import { useEffect, useRef, useState } from "react";

/**
 * Team portfolio reels, played through each platform's official embed player.
 * To add or swap a video, edit VIDEOS: TikTok needs the numeric video id, Facebook the full reel link.
 */
type Video = { platform: "TikTok" | "Facebook" | "YouTube"; url: string; player: string; title: string; client?: string };

const fb = (url: string, w = 320, h = 568) =>
  `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false&width=${w}&height=${h}&autoplay=false`;

const ALLOW = "autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share; fullscreen";

/**
 * Facebook's player draws the video at the exact width/height in its URL and does not reflow,
 * so measure the phone screen and ask for that size (re-asking only when the width really changes).
 */
function FbScreen({ url, title }: { url: string; title: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let t = 0;
    const measure = () => {
      const nw = Math.round(el.clientWidth);
      setW((cur) => (Math.abs(cur - nw) > 6 ? nw : cur));
    };
    measure();
    const ro = new ResizeObserver(() => {
      window.clearTimeout(t);
      t = window.setTimeout(measure, 200);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      window.clearTimeout(t);
    };
  }, []);
  const h = Math.round((w * 16) / 9);
  return (
    <div ref={ref} className="pf-screen">
      {w > 0 && (
        <iframe key={w} src={fb(url, w, h)} title={title} loading="lazy" allow={ALLOW} allowFullScreen scrolling="no" />
      )}
    </div>
  );
}
const tt = (id: string) =>
  `https://www.tiktok.com/player/v1/${id}?controls=1&progress_bar=1&play_button=1&volume_control=1&fullscreen_button=1&timestamp=0&music_info=0&description=0&rel=0&native_context_menu=0&closed_caption=1`;

const yt = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1`;

/** Landscape film shown big above the vertical reels. */
const FEATURE: Video = {
  platform: "YouTube",
  url: "https://www.youtube.com/watch?v=gas7IWiCnQ4",
  player: yt("gas7IWiCnQ4"),
  title: "Ahamove film on YouTube",
  client: "Ahamove",
};

const VIDEOS: Video[] = [
  {
    platform: "TikTok",
    url: "https://www.tiktok.com/@meatdeli_official/video/7715797162692447496",
    player: tt("7715797162692447496"),
    title: "MEATDeli video on TikTok",
    client: "MEATDeli",
  },
  {
    platform: "Facebook",
    url: "https://www.facebook.com/reel/940864034936903",
    player: fb("https://www.facebook.com/reel/940864034936903"),
    title: "Innovation Content team reel on Facebook",
  },
  {
    platform: "Facebook",
    url: "https://www.facebook.com/reel/1198405309020921",
    player: fb("https://www.facebook.com/reel/1198405309020921"),
    title: "Second Innovation Content team reel on Facebook",
  },
];

export function Portfolio() {
  return (
    <section id="work" className="pf" aria-labelledby="pf-title">
      <div className="pf-copy">
        <h2 id="pf-title" className="pf-title">
          Worlds
          <br />
          we've built
        </h2>
        <p className="pf-sub">
          Every one of these started as a single idea. Hit play to watch right here.<span className="pf-swipe"> Swipe for the next one.</span>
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
          <span className="pf-client pxl">Client: {FEATURE.client}</span>
          <a className="pf-link" href={FEATURE.url} target="_blank" rel="noopener noreferrer">
            <span className="pf-link-play" aria-hidden="true" />
            <span>Watch on YouTube</span>
          </a>
        </figcaption>
      </figure>
      <ul className="pf-reel" aria-label="Portfolio videos">
        {VIDEOS.map((v) => (
          <li key={v.url} className="pf-item">
            <div className="pf-device">
              {v.platform === "Facebook" ? (
                <FbScreen url={v.url} title={v.title} />
              ) : (
                <div className="pf-screen">
                  <iframe src={v.player} title={v.title} loading="lazy" allow={ALLOW} allowFullScreen />
                </div>
              )}
            </div>
            {v.client && <span className="pf-client pxl">Client: {v.client}</span>}
            <a className="pf-link" href={v.url} target="_blank" rel="noopener noreferrer">
              <span className="pf-link-play" aria-hidden="true" />
              <span>Watch on {v.platform}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
