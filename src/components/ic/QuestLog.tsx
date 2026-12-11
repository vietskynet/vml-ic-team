const QUESTS = [
  { icon: "brain", title: "Generative A.I", state: "Đang chơi", tone: "live", body: "Trọng tâm nghiên cứu và phát triển hiện tại: công cụ nhanh nhất để đưa một ý tưởng từ trong đầu ra màn hình." },
  { icon: "controller", title: "Vibe Coding", state: "Sắp mở khóa", tone: "locked", body: "Hướng mở rộng tiếp theo: từ ý tưởng tới một sản phẩm chạy được. Trang bạn đang xem là một bản chơi thử." },
  { icon: "clapper", title: "Dự án chuyên sâu A.I", state: "Luôn bật", tone: "on", body: "Một creative team độc lập, nhận những dự án đòi hỏi chuyên môn sâu về A.I." },
  { icon: "wizardhat", title: "Hỗ trợ các team khác", state: "Gọi là có", tone: "on", body: "Tư vấn chuyên môn khi team bạn có ý tưởng nhưng chưa biết dùng A.I để xây nó thế nào." },
];

export function QuestLog() {
  return (
    <section id="nhiem-vu" className="quest" aria-labelledby="quest-title">
      <figure className="quest-art">
        <img src="/assets/portal.webp" alt="Cổng pixel phát sáng giữa thung lũng pha lê tím" className="px" />
        <span className="quest-corner tl" aria-hidden="true" />
        <span className="quest-corner br" aria-hidden="true" />
      </figure>
      <div className="quest-body">
        <h2 id="quest-title" className="quest-title">Tụi mình ra đời để xây những thế giới bạn tưởng tượng được</h2>
        <p className="quest-intro">
          Innovation Content, hay team A.I, đi tìm những format và cách kể chuyện mới hơn, hiện đại hơn, để không ý tưởng nào phải dừng lại ở dạng một chấm sáng. Bảng nhiệm vụ hiện tại:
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
