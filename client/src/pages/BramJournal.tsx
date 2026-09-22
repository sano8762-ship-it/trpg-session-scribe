import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BookOpenText,
  ChevronDown,
  Coins,
  Compass,
  Maximize2,
  MessageCircle,
  Music2,
  ShieldAlert,
  Users,
  X,
} from "lucide-react";
import "./BramJournal.css";

type JournalSection = {
  id: string;
  number: string;
  title: string;
  cue: string;
  paragraphs: string[];
  refrain?: string;
};

type LightboxImage = {
  src: string;
  alt: string;
  caption: string;
};

const bramPortrait = "/manus-storage/bram-tongxian-portrait_8c28a162.png";
const hankPortrait = "/manus-storage/hank-tongxian-portrait_9ca3f489.png";

const sections: JournalSection[] = [
  {
    id: "overture",
    number: "01",
    title: "凡達林的第一拍",
    cue: "行板・期待中帶點酒意",
    paragraphs: [
      "凡達林比我想像得更像一首還沒寫完的歌。鎮上有新木屋，也有搖搖欲墜的舊石牆；有農人、石匠、商人、礦工，還有每個看起來都把武器放在觸手可及處的人。這地方沒有城牆，卻有一種不肯退後的韌勁。那種韌勁很像矮人，所以我喜歡它。",
      "我和漢克在鎮長大廳外的公告欄看見消息：西南方的兩名矮人探勘者還在遺跡裡挖掘，偏偏附近出現了一頭白龍。漢克問我該不該去幫忙。我想，若有人正在山裡挖掘矮人的舊家園，至少該有人提醒他們天上有條白龍。於是我們接下了委託。",
      "鎮長哈賓・韋斯特沒有開門。他隔著門問我們是不是龍，還要我們把地圖從門縫塞進去，才肯標記目的地。若我真是龍，恐怕也會被這種待客之道氣得噴火。不過他總算指出礦工小徑的方向，也答應任務完成後給我們報酬。",
    ],
    refrain: "勇敢的人不一定沒有害怕，只是比害怕多走了一步。",
  },
  {
    id: "road",
    number: "02",
    title: "兩雙短腿的西南行",
    cue: "快板・踩著碎石前進",
    paragraphs: [
      "我們徒步離開凡達林。漢克問附近有沒有能讓矮人騎的大山羊，最好還得長著很大的角。我很支持這個想法。風笛、麥酒、巨角山羊，這三樣東西放在一起，任何旅途都會立刻變好。可惜當地只有普通山羊，沒有足以承載我們兩兄弟豪情的那一種。",
      "路上有居民認出我不是本地人。他聽說我從路斯坎來，笑著說我那雙小短腿真是走了好遠。我告訴他，打鐵的叮咚聲本來就是好樂曲，路走得越遠，能收進歌裡的節奏就越多。",
      "他告訴我們，挖掘場的兩名盾矮人叫達茲林和諾布斯。他們已經找礦脈找了很久，最近才清出一處被掩埋的古老聚落。這個消息讓我更想快些趕到。那可能是矮人大家園的一段殘頁，也可能有人知道更多關於「鐵砧沉睡之門」的故事。",
    ],
  },
  {
    id: "excavation",
    number: "03",
    title: "燒毀的家園與傳訊石",
    cue: "中板・峽谷裡的回音",
    paragraphs: [
      "挖掘場坐落在峽谷深處。黑色石牆上掛著殘破的門，門後的聚落已經安靜太久。燒成焦炭的屋架、被雪崩掩過又重新清出的石基、堆滿瓦礫的石井，都讓人看得出這裡曾經有人生活，也曾經被某種可怕的事突然打斷。",
      "達茲林和諾布斯正圍著火吃乾糧。我們一開口就把白龍的消息告訴他們。達茲林當場嚇了一跳，諾布斯卻悄悄懷疑我們是不是想把他們趕走，好獨占遺跡裡的收穫。若我真想獨占寶物，我就不會帶著風笛和漢克來了。風笛會佔位置，漢克則會把任何寶物的重量算得清清楚楚。",
      "最後，他們相信了我們，也請我們幫忙處理神殿裡的危險。達茲林交給我一顆傳訊石，說需要幫助時可以呼叫他們。這東西像一顆把遠方的聲音藏在石頭裡的耳朵。我很喜歡這個想法。也許有一天，我能把風笛聲送進去，讓它在另一座山裡響起。",
    ],
  },
  {
    id: "temple",
    number: "04",
    title: "阿巴索祭壇上的壞和弦",
    cue: "不協和・全員放低聲音",
    paragraphs: [
      "聚落後方的神殿鑿在峽谷石壁裡。門邊立著兩尊矮人石像，臉上掛著不該出現在同胞臉上的笑容。我一看就覺得不對。漢克也警戒起來，而我努力想起在酒館、手稿和舊歌謠中聽過的名字。",
      "我認出這是阿巴索的神殿，一位與貪婪相連的矮人邪神。傳說裡，祭司會在日食時獻上血與寶石；後來神明嫌祭品不夠，便用地震與雪崩毀了整個聚落。那些沒立刻死去的祭司，據說被變成朱紅色的果凍怪，永遠留在神殿裡，成為飢餓與貪婪的形狀。",
      "我把這些告訴達茲林與諾布斯。達茲林覺得可怕，諾布斯卻先想到神殿裡可能還留著寶石。這就是故事可怕的地方。同一段傳說，有人聽見的是警告，有人聽見的卻是金幣落地的聲音。",
    ],
  },
  {
    id: "jelly",
    number: "05",
    title: "知道何時收起斧頭",
    cue: "慢板・祭壇上方的紅影",
    paragraphs: [
      "神殿裡沒有光。對矮人來說，這不算什麼問題，但黑暗裡的安靜總會讓風笛手的手指有點發癢。我忍住了，因為漢克已經用那種「你要是現在吹，我就把風笛塞進你背包最底下」的眼神看著我。",
      "我摸著石牆，展開震顫感知。腳下的石頭告訴我，附近有密門，有一根石柱似乎是空心的。接著我們抬起頭，看見一團紅色果凍怪貼在祭壇天花板上。它垂下觸手，像一首不肯結束的壞和弦。",
      "漢克馬上認出這種東西常在礦坑與幽暗地域出沒，並提醒我別用劈砍武器。他看了看自己的巨斧和手斧，表情立刻變得很有教育意義。我們很快明白，只有我們兩個，而且手上多是難以發揮作用的武器，現在硬打並不叫勇敢，只叫替果凍怪準備晚餐。",
      "於是我們慢慢後退。那怪物向前蠕動了一點，又回到祭壇上方，像是守著自己的獵場。我也在另一側發現一扇暗門，卡扣藏在矮人雕刻的紋路中。那裡肯定還有更多祕密，只是今天還不是解開它的時候。",
    ],
    refrain: "勇氣不是把斧頭揮向每一道黑影，而是知道何時帶著同伴回到火光裡。",
  },
  {
    id: "return",
    number: "06",
    title: "金幣、香腸與白噪音",
    cue: "終曲・回到有火的地方",
    paragraphs: [
      "我們回到達茲林與諾布斯身邊，如實告訴他們神殿裡有什麼。達茲林很失望，諾布斯更不甘心。他們爭吵起來，怪誰要來挖神殿，怪誰耽誤了找礦脈，也怪那團果凍壞了事情。我告訴他們，這只是一次挫折，不是故事結尾。白龍在附近，神殿裡又有怪物，先回凡達林不是放棄，而是讓下一次有更多人能回來繼續唱。",
      "回到凡達林後，哈賓・韋斯特還是不肯開門。他把五十枚金幣一枚一枚從門縫滾出來。漢克大概得彎腰五十次才能全部撿完。那畫面若配上風笛，應該會是一首很有節奏感的數錢小調。我把二十五枚交給漢克，然後一起去石丘客棧。",
      "等我回到大廳，漢克已經一手拿香腸、一手拿麥酒，還趁吃東西的空檔吹風笛。我告訴他不要在吃飯時吹樂器。他說我不等他就吃。我說他給的錢甚至不夠餐點。他說可以先墊。這就是兄長。會在危險時叫你躲到他背後，也會把香腸碎屑吹進風笛裡。",
      "夜深後，我們回到同一個房間休息。漢克說早就習慣把彼此當白噪音。我想這是他能說出的最親切的話。長休過後，我們都覺得自己比前一天更有力氣，也更知道接下來該往哪裡走。",
    ],
  },
  {
    id: "coda",
    number: "07",
    title: "仍候遠行者叩響",
    cue: "尾聲・留下一個未解的音",
    paragraphs: [
      "明天，凡達林的公告欄還有兩張委託。阿巴索神殿的暗門也還在山裡等著。至於那句歌詞，我仍沒有找到答案。",
      "「鐵砧沉睡之門，仍候遠行者叩響。」",
      "我會繼續走下去。我要把這座被燒毀的聚落、那個怕龍怕得不敢開門的鎮長、神殿天花板上的紅色果凍怪，還有漢克的鼾聲，一起寫進歌裡。因為只要有人還願意唱，失落的家園就不算真的被遺忘。",
    ],
  },
];

const notes = [
  { icon: ShieldAlert, label: "完成委託", value: "警告達茲林與諾布斯，並護送兩人返回凡達林" },
  { icon: Coins, label: "兄弟報酬", value: "50 GP，平分後各得 25 GP" },
  { icon: MessageCircle, label: "新得物品", value: "傳訊石一顆，可呼叫矮人探勘者" },
  { icon: Compass, label: "未完線索", value: "阿巴索神殿、祭壇密門與鐵砧沉睡之門" },
];

export default function BramJournal() {
  const [activeId, setActiveId] = useState(sections[0].id);
  const [progress, setProgress] = useState(0);
  const [partyOpen, setPartyOpen] = useState(false);
  const [lightbox, setLightbox] = useState<LightboxImage | null>(null);

  useEffect(() => {
    document.title = "《鐵砧沉睡之門》｜布拉姆・銅弦";
    const updateProgress = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(height > 0 ? Math.min(100, Math.max(0, (window.scrollY / height) * 100)) : 0);
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveId(visible.target.id);
      },
      { rootMargin: "-28% 0px -58% 0px", threshold: [0.01, 0.3, 0.6] },
    );
    sections.forEach(section => {
      const element = document.getElementById(section.id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!partyOpen && !lightbox) return;
    const originalOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPartyOpen(false);
        setLightbox(null);
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [partyOpen, lightbox]);

  const goTo = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 88, behavior: "smooth" });
  };

  return (
    <main className="bram-shell">
      <div className="bram-progress" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>

      <header className="bram-topbar">
        <a href="/" className="bram-back"><ArrowLeft size={15} /><span>團務記錄室</span></a>
        <p className="bram-topbar-title"><Music2 size={15} /> 布拉姆・銅弦的樂譜日記</p>
        <button type="button" className="bram-party-trigger" onClick={() => setPartyOpen(true)}>
          <Users size={15} /><span>銅弦兄弟</span>
        </button>
      </header>

      <section className="bram-hero" aria-labelledby="bram-title">
        <div className="bram-hero-frame">
          <div className="bram-portrait-frame">
            <button
              type="button"
              className="bram-portrait-button"
              onClick={() => setLightbox({ src: bramPortrait, alt: "布拉姆・銅弦的角色肖像", caption: "布拉姆・銅弦，風笛永不離手" })}
              aria-label="放大布拉姆・銅弦肖像"
            >
              <img src={bramPortrait} alt="火紅捲髮、紅鬍子，抱著風笛的矮人吟遊詩人布拉姆・銅弦" />
              <span className="bram-zoom-hint"><Maximize2 size={13} /> 點擊放大</span>
            </button>
          </div>
          <div className="bram-hero-copy">
            <p className="bram-kicker"><span /> 風笛、紅鬍子與失落的矮人歌謠 <span /></p>
            <h1 id="bram-title">鐵砧沉睡之<br /><em>門</em></h1>
            <div className="bram-score-mark" aria-hidden="true"><i /><Music2 size={19} /><i /></div>
            <p className="bram-deck">布拉姆・銅弦抵達凡達林後寫下的第一頁。這不是戰報，而是一首尚未完成的歌。</p>
            <div className="bram-meta"><span>凡達林開篇</span><b>・</b><span>銅弦兄弟</span><b>・</b><span>完成委託後的長夜</span></div>
          </div>
        </div>
      </section>

      <nav className="bram-mobile-nav" aria-label="日記段落導覽">
        <label htmlFor="bram-section-select">段落</label>
        <div>
          <select id="bram-section-select" value={activeId} onChange={event => goTo(event.target.value)}>
            {sections.map(section => <option key={section.id} value={section.id}>{section.number}・{section.title}</option>)}
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </div>
      </nav>

      <div className="bram-layout">
        <aside className="bram-toc" aria-label="日記段落導覽">
          <div className="bram-toc-head"><BookOpenText size={17} /><span>曲目</span></div>
          <ol>
            {sections.map(section => (
              <li key={section.id} className={activeId === section.id ? "is-active" : ""}>
                <a href={`#${section.id}`} onClick={event => { event.preventDefault(); goTo(section.id); }}>
                  <b>{section.number}</b><span>{section.title}</span>
                </a>
              </li>
            ))}
          </ol>
          <p className="bram-toc-note">下一句尚未寫定</p>
        </aside>

        <article className="bram-score-paper" aria-label="《鐵砧沉睡之門》日記正文">
          <header className="bram-paper-head">
            <span>布拉姆・銅弦</span>
            <span className="bram-tempo">♩ = 以勇氣前行</span>
            <span>凡達林・第一頁</span>
          </header>

          {sections.map(section => (
            <section className="bram-movement" id={section.id} key={section.id} aria-labelledby={`${section.id}-title`}>
              <header className="bram-movement-head">
                <span className="bram-number">{section.number}</span>
                <div>
                  <p>{section.cue}</p>
                  <h2 id={`${section.id}-title`}>{section.title}</h2>
                </div>
              </header>
              <div className="bram-prose">
                {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
              </div>
              {section.refrain && <blockquote><Music2 size={18} /><span>{section.refrain}</span></blockquote>}
            </section>
          ))}

          <section className="bram-notes" aria-labelledby="bram-notes-title">
            <header><span>尾頁註記</span><h2 id="bram-notes-title">今日收進背包的事</h2></header>
            <div className="bram-note-grid">
              {notes.map(note => {
                const Icon = note.icon;
                return (
                  <div className="bram-note" key={note.label}>
                    <Icon size={18} aria-hidden="true" />
                    <div><b>{note.label}</b><p>{note.value}</p></div>
                  </div>
                );
              })}
            </div>
            <div className="bram-level-note"><span>長休後</span><strong>布拉姆・銅弦與漢克・銅弦升至 2 級</strong></div>
          </section>

          <footer className="bram-continuation">
            <p>「鐵砧沉睡之門，仍候遠行者叩響。」</p>
            <span>下一頁等下一段傳說來填滿</span>
          </footer>
        </article>
      </div>

      {partyOpen && (
        <div className="bram-panel-overlay" role="dialog" aria-modal="true" aria-labelledby="bram-party-title" onMouseDown={() => setPartyOpen(false)}>
          <section className="bram-party-panel" onMouseDown={event => event.stopPropagation()}>
            <header>
              <div><p>第一頁的兩個聲部</p><h2 id="bram-party-title">銅弦兄弟</h2></div>
              <button type="button" onClick={() => setPartyOpen(false)} aria-label="關閉銅弦兄弟面板"><X size={20} /></button>
            </header>
            <article className="bram-brother-card">
              <button type="button" onClick={() => setLightbox({ src: bramPortrait, alt: "布拉姆・銅弦的角色肖像", caption: "布拉姆・銅弦" })} aria-label="放大布拉姆肖像"><img src={bramPortrait} alt="布拉姆・銅弦" /></button>
              <div><p>吟遊詩人・弟弟</p><h3>布拉姆・銅弦</h3><span>風笛從不離手。想把失落的矮人大家園寫成一首不會被忘記的歌。</span></div>
            </article>
            <article className="bram-brother-card">
              <button type="button" onClick={() => setLightbox({ src: hankPortrait, alt: "漢克・銅弦的角色肖像", caption: "漢克・銅弦，布拉姆的兄長" })} aria-label="放大漢克肖像"><img src={hankPortrait} alt="身穿重甲、持戰斧的矮人戰士漢克・銅弦" /></button>
              <div><p>戰士・兄長</p><h3>漢克・銅弦</h3><span>擅長在危險面前判斷何時該舉斧，何時該帶著弟弟撤回火光裡。</span></div>
            </article>
            <p className="bram-brother-coda">一個記得旋律，一個記得回家的路。</p>
          </section>
        </div>
      )}

      {lightbox && (
        <div className="bram-lightbox" role="dialog" aria-modal="true" aria-label="放大檢視肖像" onMouseDown={() => setLightbox(null)}>
          <div className="bram-lightbox-panel" onMouseDown={event => event.stopPropagation()}>
            <button type="button" onClick={() => setLightbox(null)} aria-label="關閉放大檢視"><X size={21} /></button>
            <img src={lightbox.src} alt={lightbox.alt} />
            <p>{lightbox.caption}</p>
          </div>
        </div>
      )}

      <footer className="bram-footer"><span>布拉姆・銅弦</span><i /><span>《鐵砧沉睡之門》</span><i /><span>持續寫作中</span></footer>
    </main>
  );
}
