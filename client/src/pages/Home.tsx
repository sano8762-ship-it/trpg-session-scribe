import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { BookOpen, ChevronRight, CircleStop, FileAudio, Flame, Headphones, Loader2, LogIn, Mic, Plus, Radio, Sparkles, Square, Upload, Users, WandSparkles } from "lucide-react";
import { Link } from "wouter";

type Notes = {
  summary?: string;
  timeline?: string[];
  npcs?: string[];
  locations?: string[];
  clues?: string[];
  loot?: string[];
  characterMoments?: string[];
  followUps?: string[];
};

const noteLabels: Record<keyof Omit<Notes, "summary">, string> = {
  timeline: "TIMELINE",
  npcs: "NPC",
  locations: "LOCATIONS",
  clues: "CLUES",
  loot: "LOOT",
  characterMoments: "CHARACTER MOMENTS",
  followUps: "FOLLOW-UP",
};

function formatTime(total: number) {
  const seconds = Math.max(0, Math.floor(total / 1000));
  return `${String(Math.floor(seconds / 3600)).padStart(2, "0")}:${String(Math.floor((seconds % 3600) / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function parseNotes(raw?: string | null): Notes | null {
  if (!raw) return null;
  try { return JSON.parse(raw) as Notes; } catch { return null; }
}

export default function Home() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const sessions = trpc.sessions.list.useQuery(undefined, { enabled: Boolean(isAuthenticated) });
  const [activeId, setActiveId] = useState<number | null>(null);
  const [recording, setRecording] = useState(false);
  const [recordingMs, setRecordingMs] = useState(0);
  const [busy, setBusy] = useState<"uploading" | "summarizing" | null>(null);
  const [authWaitExpired, setAuthWaitExpired] = useState(false);
  const [message, setMessage] = useState("");
  const [localTranscript, setLocalTranscript] = useState("");
  const [localNotes, setLocalNotes] = useState<Notes | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordingSessionRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedAtRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  const activeSession = trpc.sessions.get.useQuery({ id: activeId || 0 }, { enabled: Boolean(activeId && isAuthenticated) });
  const createSession = trpc.sessions.create.useMutation({
    onSuccess: created => { if (created?.id) { setActiveId(created.id); void sessions.refetch(); } },
  });
  const transcribe = trpc.sessions.transcribeChunk.useMutation();
  const summarize = trpc.sessions.summarize.useMutation();
  const transcript = localTranscript || activeSession.data?.transcript || "";
  const notes = useMemo(() => localNotes || parseNotes(activeSession.data?.notes), [activeSession.data?.notes, localNotes]);

  useEffect(() => {
    if (!activeId && sessions.data?.[0]?.id) setActiveId(sessions.data[0].id);
  }, [activeId, sessions.data]);

  useEffect(() => {
    const timer = window.setTimeout(() => setAuthWaitExpired(true), 1200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    streamRef.current?.getTracks().forEach(track => track.stop());
  }, []);

  async function getSessionId() {
    if (activeId) return activeId;
    const created = await createSession.mutateAsync({ title: `凡達林團務 · ${new Date().toLocaleDateString("zh-TW")}` });
    if (!created?.id) throw new Error("無法建立團務場次");
    setActiveId(created.id);
    return created.id;
  }

  async function startRecording() {
    setMessage("");
    try {
      const sessionId = await getSessionId();
      recordingSessionRef.current = sessionId;
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg"].find(type => MediaRecorder.isTypeSupported(type)) || "";
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = [];
      startedAtRef.current = Date.now();
      recorder.ondataavailable = event => { if (event.data.size) chunksRef.current.push(event.data); };
      recorder.onstop = () => { void finishRecording(recorder.mimeType || "audio/webm"); };
      // Keep valid local WebM segments; upload/transcription still wait for Stop.
      recorder.start(300000);
      recorderRef.current = recorder;
      setRecording(true);
      setRecordingMs(0);
      timerRef.current = window.setInterval(() => setRecordingMs(Date.now() - startedAtRef.current), 250);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "無法取得麥克風權限");
    }
  }

  function stopRecording() {
    if (!recorderRef.current || recorderRef.current.state === "inactive") return;
    recorderRef.current.stop();
    recorderRef.current = null;
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    setRecording(false);
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
  }

  async function finishRecording(mimeType: string) {
    const id = recordingSessionRef.current || activeId;
    const parts = chunksRef.current.filter(part => part.size > 0);
    if (!id || !parts.length) return;
    setBusy("uploading");
    setMessage("錄音已保存，正在轉錄……");
    try {
      let combined = "";
      for (let index = 0; index < parts.length; index += 1) {
        if (parts[index].size > 15 * 1024 * 1024) throw new Error("其中一段錄音超過轉錄上限，請將瀏覽器錄音品質調低後重試。");
        const part = new Uint8Array(await parts[index].arrayBuffer());
        let binary = "";
        for (let offset = 0; offset < part.length; offset += 0x8000) {
          const slice = part.subarray(offset, Math.min(offset + 0x8000, part.length));
          for (let byteIndex = 0; byteIndex < slice.length; byteIndex += 1) binary += String.fromCharCode(slice[byteIndex]);
        }
        const result = await transcribe.mutateAsync({
          sessionId: id,
          fileName: `session-${Date.now()}-${index + 1}.webm`,
          mimeType,
          audioBase64: btoa(binary),
        });
        if (result.text) combined += `${combined ? "\n\n" : ""}${result.text}`;
      }
      setLocalTranscript(`${activeSession.data?.transcript || ""}${combined ? `\n\n${combined}` : ""}`.trim());
      setMessage(parts.length > 1 ? `已完成 ${parts.length} 段錄音轉錄。` : "已完成錄音轉錄。");
      void sessions.refetch();
      void activeSession.refetch();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "轉錄失敗，請稍後再試");
    } finally {
      setBusy(null);
      chunksRef.current = [];
      recordingSessionRef.current = null;
    }
  }

  async function summarizeSession() {
    if (!activeId) return;
    setBusy("summarizing");
    setMessage("正在整理事件、NPC、線索與待辦事項……");
    try {
      const result = await summarize.mutateAsync({ sessionId: activeId });
      setLocalNotes(result.notes as Notes);
      setMessage("團務紀錄已整理完成，請先核對內容再匯出。");
      void activeSession.refetch();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "整理失敗");
    } finally { setBusy(null); }
  }

  function exportMarkdown() {
    if (!notes) return;
    const lines = [
      `# ${activeSession.data?.title || "TRPG 團務紀錄"}`,
      "", notes.summary || "", "", "## 事件時間線",
      ...(notes.timeline || []).map(item => `- ${item}`), "", "## NPC",
      ...(notes.npcs || []).map(item => `- ${item}`), "", "## 地點",
      ...(notes.locations || []).map(item => `- ${item}`), "", "## 線索",
      ...(notes.clues || []).map(item => `- ${item}`), "", "## 戰利品",
      ...(notes.loot || []).map(item => `- ${item}`), "", "## 角色時刻",
      ...(notes.characterMoments || []).map(item => `- ${item}`), "", "## 待確認事項",
      ...(notes.followUps || []).map(item => `- ${item}`), "", "## 原始逐字稿", transcript,
    ];
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${activeSession.data?.title || "trpg-session"}.md`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (loading && !authWaitExpired) return <div className="min-h-screen bg-[#121110] text-[#eee8da] grid place-items-center"><Loader2 className="animate-spin" /></div>;
  if (!isAuthenticated) return <main className="min-h-screen bg-[#121110] text-[#eee8da] grid place-items-center p-6"><section className="max-w-lg text-center space-y-6"><div className="mx-auto size-16 rounded-2xl bg-[#d78b38] text-[#1a120b] grid place-items-center shadow-[0_0_50px_rgba(215,139,56,.25)]"><Flame /></div><p className="eyebrow">TRPG SESSION SCRIBE</p><h1 className="font-display text-5xl leading-tight">把每一場冒險<br /><span className="text-[#d78b38]">鍛造成記憶</span></h1><p className="text-[#aaa297] leading-7">錄下團務，結束後再轉錄。讓冒險先發生，讓整理稍後完成。</p><div className="flex flex-col items-center gap-4"><Button onClick={() => startLogin()} className="bg-[#d78b38] text-[#1a120b] hover:bg-[#efaa57] rounded-full px-6"><LogIn className="mr-2 size-4" />登入並開始</Button><Link href="/chronicle" className="text-sm text-[#c9a271] underline decoration-[#d78b38]/45 underline-offset-4 transition-colors hover:text-[#f0cf9d]">查看《我們的凡達林》網頁試作 →</Link></div></section></main>;

  return <main className="min-h-screen bg-[#121110] text-[#eee8da] selection:bg-[#d78b38] selection:text-[#1a120b]">
    <header className="h-20 border-b border-white/10 px-5 lg:px-8 flex items-center justify-between"><div className="flex items-center gap-3"><div className="size-9 rounded-xl bg-[#d78b38] text-[#1a120b] grid place-items-center"><Flame className="size-5" /></div><div><p className="font-display text-lg">團務記錄室</p><p className="text-[10px] tracking-[.2em] uppercase text-[#817a70]">Forge the session</p></div></div><div className="flex items-center gap-4 text-xs text-[#817f77]"><span>{user?.name || "冒險者"}</span><button onClick={() => logout()} className="hover:text-[#d78b38] transition-colors">登出</button></div></header>
    <div className="grid lg:grid-cols-[260px_minmax(0,1fr)_330px] min-h-[calc(100vh-5rem)]">
      <aside className="border-r border-white/10 p-5 hidden lg:flex flex-col"><div className="flex items-center justify-between mb-6"><div><p className="eyebrow">ARCHIVE</p><h2 className="font-display text-xl">冒險場次</h2></div><button onClick={() => createSession.mutate({ title: `新團務 · ${new Date().toLocaleDateString("zh-TW")}` })} className="size-8 rounded-lg border border-white/15 grid place-items-center hover:border-[#d78b38] hover:text-[#d78b38]"><Plus className="size-4" /></button></div><div className="space-y-2 overflow-auto">{sessions.data?.map(session => <button key={session.id} onClick={() => { setActiveId(session.id); setLocalTranscript(""); setLocalNotes(null); }} className={`w-full text-left rounded-xl p-3 transition-colors ${session.id === activeId ? "bg-[#2b241d] border border-[#d78b38]/50" : "border border-transparent hover:bg-white/5"}`}><div className="flex items-start justify-between gap-2"><span className="text-sm truncate">{session.title}</span><ChevronRight className="size-3 mt-1 text-[#82786a]" /></div><div className="text-[11px] text-[#82786a] mt-2">{session.status === "ready" ? "已整理" : session.status === "processing" ? "整理中" : "待處理"}</div></button>)}</div><div className="mt-auto pt-5 text-xs text-[#655f58] leading-5">錄音會在你按下停止後才上傳與轉錄。請先取得所有玩家同意。</div></aside>
      <section className="p-5 sm:p-8 lg:p-12 max-w-4xl w-full mx-auto"><div className="flex items-center gap-2 text-[#817a70] text-xs mb-8"><Radio className={`size-3 ${recording ? "text-[#e56645] animate-pulse" : ""}`} />{recording ? "RECORDING LOCALLY" : "READY TO RECORD"}<span className="mx-2 text-white/15">/</span><span>{activeSession.data?.title || "尚未選擇場次"}</span></div><div className="min-h-[420px] rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_50%_38%,rgba(215,139,56,.12),transparent_38%),#1a1816] flex flex-col items-center justify-center relative overflow-hidden"><div className="absolute inset-x-8 top-8 flex justify-between text-[10px] tracking-[.22em] uppercase text-[#716a62]"><span>Session recorder</span><span>{recording ? "● live" : "offline"}</span></div><div className={`size-44 rounded-full border border-[#d78b38]/30 grid place-items-center ${recording ? "recording-pulse" : ""}`}><div className="size-32 rounded-full bg-[#d78b38] text-[#1a120b] grid place-items-center shadow-[0_0_70px_rgba(215,139,56,.22)]">{recording ? <CircleStop className="size-12" /> : <Mic className="size-12" />}</div></div><div className="mt-8 text-center"><p className="font-mono text-5xl tracking-tight">{formatTime(recordingMs)}</p><p className="text-sm text-[#817a70] mt-3">{recording ? "麥克風正在本機錄音" : "錄音結束後再開始轉錄"}</p></div><button disabled={Boolean(busy)} onClick={recording ? stopRecording : startRecording} className={`mt-8 rounded-full px-7 py-3 text-sm font-medium transition-all active:scale-95 ${recording ? "bg-[#e56645] text-white hover:bg-[#f07855]" : "bg-[#eee8da] text-[#1a1816] hover:bg-white"}`}>{recording ? <><Square className="inline size-4 mr-2 fill-current" />停止錄音</> : <><Headphones className="inline size-4 mr-2" />開始錄音</>}</button></div><div className="grid sm:grid-cols-3 gap-3 mt-4"><div className="stat-card"><FileAudio className="size-4 text-[#d78b38]" /><span>音檔</span><strong>{busy === "uploading" ? "轉錄中" : transcript ? "已保存" : "等待錄音"}</strong></div><div className="stat-card"><WandSparkles className="size-4 text-[#d78b38]" /><span>整理</span><strong>{notes ? "已完成" : "停止後可用"}</strong></div><div className="stat-card"><Users className="size-4 text-[#d78b38]" /><span>資料狀態</span><strong>{activeSession.data ? "已登入保存" : "建立場次中"}</strong></div></div>{message && <div className="mt-5 rounded-xl border border-[#d78b38]/20 bg-[#2b241d] px-4 py-3 text-sm text-[#d9b27d]">{message}</div>}{transcript && <div className="mt-6 rounded-2xl border border-white/10 bg-[#181715] p-5"><div className="flex items-center justify-between mb-3"><p className="eyebrow">TRANSCRIPT</p><span className="text-xs text-[#716a62]">原始逐字稿保留供核對</span></div><p className="text-sm text-[#b9b1a5] whitespace-pre-wrap leading-7 max-h-44 overflow-auto">{transcript}</p></div>}</section>
      <aside className="border-l border-white/10 bg-[#171615] p-5 sm:p-8 lg:p-6"><div className="flex items-start justify-between gap-4 mb-7"><div><p className="eyebrow">FIELD NOTES</p><h2 className="font-display text-2xl">團務整理</h2></div><BookOpen className="size-5 text-[#d78b38]" /></div>{notes ? <div className="space-y-6 text-sm"><div><p className="note-label">SUMMARY</p><p className="text-[#c7c0b5] leading-6">{notes.summary}</p></div>{(Object.keys(noteLabels) as Array<keyof typeof noteLabels>).map(key => <div key={key}><p className="note-label">{noteLabels[key]}</p><ul className="space-y-2 text-[#aaa297]">{(notes[key] || []).slice(0, 6).map((item, index) => <li key={`${key}-${index}`} className="flex gap-2"><span className="text-[#d78b38]">·</span><span>{item}</span></li>)}</ul></div>)}</div> : <div className="min-h-[300px] grid place-items-center text-center text-[#716a62] text-sm leading-6"><div><Sparkles className="size-6 mx-auto mb-3 text-[#d78b38]" /><p>停止錄音並完成轉錄後，<br />這裡會出現可核對的團務紀錄。</p></div></div>}<div className="mt-8 pt-5 border-t border-white/10 space-y-2"><Button disabled={!transcript || Boolean(busy)} onClick={summarizeSession} className="w-full bg-[#d78b38] text-[#1a120b] hover:bg-[#efaa57]">{busy === "summarizing" ? <Loader2 className="mr-2 size-4 animate-spin" /> : <WandSparkles className="mr-2 size-4" />}{busy === "summarizing" ? "整理中…" : "整理這場團務"}</Button><Button disabled={!notes} onClick={exportMarkdown} variant="outline" className="w-full border-white/15 text-[#c8c0b5] hover:bg-white/5"><Upload className="mr-2 size-4" />匯出 Markdown</Button></div></aside>
    </div>
  </main>;
}
