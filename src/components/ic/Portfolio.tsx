/** Team portfolio reel, played through TikTok's official embed player. To swap the video, change VIDEO_ID and VIDEO_URL. */
const VIDEO_ID = "7715797162692447496";
const VIDEO_URL = "https://www.tiktok.com/@meatdeli_official/video/7715797162692447496";
const PLAYER = `https://www.tiktok.com/player/v1/${VIDEO_ID}?controls=1&progress_bar=1&play_button=1&volume_control=1&fullscreen_button=1&timestamp=0&music_info=0&description=0&rel=0&native_context_menu=0&closed_caption=1`;

export function Portfolio() {
  return (
    <section id="portfolio" className="pf" aria-labelledby="pf-title">
      <div className="pf-copy">
        <h2 id="pf-title" className="pf-title">
          Một thế giới
          <br />
          tụi mình đã xây
        </h2>
        <p className="pf-sub">
          Từ một ý tưởng tới video đang chạy trên TikTok. Bấm play để xem, hoặc mở thẳng trên ứng dụng TikTok.
        </p>
        <a className="pf-link" href={VIDEO_URL} target="_blank" rel="noopener noreferrer">
          <span className="pf-link-play" aria-hidden="true" />
          <span>Xem trên TikTok</span>
        </a>
      </div>
      <div className="pf-device">
        <div className="pf-screen">
          <iframe
            src={PLAYER}
            title="Video portfolio của team Innovation Content trên TikTok"
            loading="lazy"
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}
