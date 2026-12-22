import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

// 曲子放在 client/public/bgm/ 底下；檔案不存在時整個播放器不顯示。
const SRC = `${import.meta.env.BASE_URL}bgm/our-phandalin.mp3`;
const VOLUME_KEY = "chronicle-bgm-volume";

function storedVolume(): number {
  try {
    const raw = window.localStorage.getItem(VOLUME_KEY);
    const value = raw === null ? NaN : Number(raw);
    return value >= 0 && value <= 1 ? value : 0.5;
  } catch {
    return 0.5;
  }
}

export default function ChronicleBgm() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [available, setAvailable] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(storedVolume);

  useEffect(() => {
    let cancelled = false;
    // 有些主機找不到檔案時仍回 200 與首頁，所以要一併檢查內容類型。
    fetch(SRC, { method: "HEAD" })
      .then(response => {
        const isAudio = response.ok && (response.headers.get("content-type") ?? "").startsWith("audio/");
        if (!cancelled) setAvailable(isAudio);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
    try {
      window.localStorage.setItem(VOLUME_KEY, String(volume));
    } catch {
      // 瀏覽器不給存就只在這次瀏覽有效。
    }
  }, [volume, available]);

  if (!available) return null;

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play().catch(() => setPlaying(false));
    else audio.pause();
  };

  return (
    <div className="chronicle-bgm" role="group" aria-label="背景音樂">
      <audio ref={audioRef} src={SRC} loop preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button type="button" onClick={toggle} aria-label={playing ? "暫停音樂" : "播放音樂"}>
        {playing ? <Pause size={14} /> : <Play size={14} />}
      </button>
      <input type="range" min={0} max={1} step={0.05} value={volume} onChange={event => setVolume(Number(event.target.value))} aria-label="音量" />
    </div>
  );
}
