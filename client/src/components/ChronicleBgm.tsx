import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

// 曲子放在 client/public/bgm/ 底下；檔案不存在時整個播放器不顯示。
const SRC = `${import.meta.env.BASE_URL}bgm/our-phandalin.mp3`;
const VOLUME_KEY = "chronicle-bgm-volume";
// 用 Web Audio 播：第一次從 0 秒開始，之後在 4 秒與 156 秒之間循環（<audio loop> 只能整首重來）。
const LOOP_START = 4;
const LOOP_END = 156;

type Player = { context: AudioContext; gain: GainNode };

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
  const playerRef = useRef<Player | null>(null);
  const [available, setAvailable] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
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
    if (playerRef.current) playerRef.current.gain.gain.value = volume;
    try {
      window.localStorage.setItem(VOLUME_KEY, String(volume));
    } catch {
      // 瀏覽器不給存就只在這次瀏覽有效。
    }
  }, [volume, available]);

  useEffect(() => () => {
    playerRef.current?.context.close().catch(() => {});
    playerRef.current = null;
  }, []);

  if (!available) return null;

  // 讀者按了才建立 AudioContext 並下載曲子，瀏覽器才肯出聲。
  const start = async () => {
    const context = new AudioContext();
    const gain = context.createGain();
    gain.gain.value = volume;
    gain.connect(context.destination);
    const player = { context, gain };
    playerRef.current = player;
    setLoading(true);
    try {
      await context.resume();
      const response = await fetch(SRC);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const buffer = await context.decodeAudioData(await response.arrayBuffer());
      if (playerRef.current !== player) return;
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = LOOP_START;
      source.loopEnd = LOOP_END;
      source.connect(gain);
      source.start(0, 0);
      context.onstatechange = () => setPlaying(context.state === "running");
      setPlaying(context.state === "running");
    } catch {
      context.close().catch(() => {});
      if (playerRef.current === player) playerRef.current = null;
      setPlaying(false);
    } finally {
      setLoading(false);
    }
  };

  const toggle = () => {
    const player = playerRef.current;
    if (!player) {
      void start();
      return;
    }
    const { context } = player;
    (context.state === "running" ? context.suspend() : context.resume()).catch(() => {});
  };

  return (
    <div className="chronicle-bgm" role="group" aria-label="背景音樂">
      <button type="button" onClick={toggle} disabled={loading} aria-busy={loading} aria-label={playing ? "暫停音樂" : "播放音樂"}>
        {playing ? <Pause size={14} /> : <Play size={14} />}
      </button>
      <input type="range" min={0} max={1} step={0.05} value={volume} onChange={event => setVolume(Number(event.target.value))} aria-label="音量" />
    </div>
  );
}
