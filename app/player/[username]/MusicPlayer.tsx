"use client";

import { useCallback, useEffect, useRef, useState } from "react";

declare global {
  interface Window { YT?: any; onYouTubeIframeAPIReady?: () => void; VK?: any }
}

type Track = { id: string; title: string; artist: string; audio_url: string; cover_url: string | null };
type Source = "audio" | "youtube" | "spotify" | "vk";

const YT_HOSTS = ["youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be", "youtube-nocookie.com"];
const VK_HOSTS = ["vk.com", "m.vk.com", "vk.ru", "m.vk.ru", "vkvideo.ru", "m.vkvideo.ru"];

function getSource(raw: string): Source {
  try {
    const host = new URL(raw).hostname.toLowerCase().replace(/^www\./, "");
    if (YT_HOSTS.includes(host)) return "youtube";
    if (host === "open.spotify.com" || host === "spotify.link") return "spotify";
    if (VK_HOSTS.includes(host)) return "vk";
  } catch {}
  return "audio";
}

function parseYouTube(raw: string): { video?: string; list?: string } | null {
  try {
    const u = new URL(raw);
    const host = u.hostname.toLowerCase();
    const list = u.searchParams.get("list") || undefined;
    let video = "";
    if (host === "youtu.be") video = u.pathname.split("/").filter(Boolean)[0] || "";
    else if (host.includes("youtube")) {
      video = u.searchParams.get("v") || "";
      const parts = u.pathname.split("/").filter(Boolean);
      if (!video && ["embed", "shorts", "live"].includes(parts[0])) video = parts[1] || "";
    }
    const ok = /^[A-Za-z0-9_-]{6,20}$/.test(video);
    if (!ok && !list) return null;
    return { video: ok ? video : undefined, list: list && /^[A-Za-z0-9_-]{10,60}$/.test(list) ? list : undefined };
  } catch {}
  return null;
}

// VK Видео: vk.com/video-123_456, vk.com/clip-123_456, vkvideo.ru/video-123_456, video_ext.php?oid=..&id=..&hash=..
function parseVk(raw: string): { oid: string; id: string; hash?: string } | null {
  try {
    const u = new URL(raw);
    const hash = u.searchParams.get("hash") || undefined;
    const oid = u.searchParams.get("oid"), id = u.searchParams.get("id");
    if (oid && id && /^-?\d+$/.test(oid) && /^\d+$/.test(id)) return { oid, id, hash };
    const m = (u.pathname + " " + (u.searchParams.get("z") || "")).match(/(?:video|clip)(-?\d+)_(\d+)/);
    if (m) return { oid: m[1], id: m[2], hash };
  } catch {}
  return null;
}

function getSpotifyEmbed(raw: string): string | null {
  try {
    const u = new URL(raw);
    if (u.hostname !== "open.spotify.com") return null;
    const match = u.pathname.match(/^\/(track|album|playlist|episode|show)\/([A-Za-z0-9]+)\/?$/);
    if (!match) return null;
    return "https://open.spotify.com/embed/" + match[1] + "/" + match[2] + "?utm_source=generator&theme=0";
  } catch {}
  return null;
}

// ---- загрузчики сторонних API (один раз на страницу) ----
let ytPromise: Promise<any> | null = null;
function loadYT(): Promise<any> {
  if (typeof window === "undefined") return Promise.reject();
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!ytPromise) {
    ytPromise = new Promise(resolve => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { prev?.(); resolve(window.YT); };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.async = true;
      document.head.appendChild(s);
    });
  }
  return ytPromise;
}
let vkPromise: Promise<any> | null = null;
function loadVK(): Promise<any> {
  if (typeof window === "undefined") return Promise.reject();
  if (window.VK?.VideoPlayer) return Promise.resolve(window.VK);
  if (!vkPromise) {
    vkPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://vk.com/js/api/videoplayer.js";
      s.async = true;
      s.onload = () => resolve(window.VK);
      s.onerror = () => { vkPromise = null; reject(new Error("vk")); };
      document.head.appendChild(s);
    });
  }
  return vkPromise;
}

const fmt = (seconds: number) => {
  if (!Number.isFinite(seconds)) return "0:00";
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
};

export default function MusicPlayer({ username }: { username: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const ytHost = useRef<HTMLDivElement>(null);
  const ytRef = useRef<any>(null);
  const vkFrame = useRef<HTMLIFrameElement>(null);
  const vkRef = useRef<any>(null);
  const wantPlay = useRef(false);                  // продолжать воспроизведение при переходе к следующему треку
  const advance = useRef<() => void>(() => {});
  const volumeRef = useRef(0.8);

  const [tracks, setTracks] = useState<Track[]>([]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const track = tracks[index];
  const source: Source = track ? getSource(track.audio_url) : "audio";
  const yt = track && source === "youtube" ? parseYouTube(track.audio_url) : null;
  const vk = track && source === "vk" ? parseVk(track.audio_url) : null;
  const spotifyEmbed = track && source === "spotify" ? getSpotifyEmbed(track.audio_url) : null;
  const vkSrc = vk
    ? `https://vk.com/video_ext.php?oid=${vk.oid}&id=${vk.id}${vk.hash ? "&hash=" + encodeURIComponent(vk.hash) : ""}&hd=2&js_api=1${wantPlay.current ? "&autoplay=1" : ""}`
    : null;
  const cover = track?.cover_url || (yt?.video ? `https://i.ytimg.com/vi/${yt.video}/hqdefault.jpg` : null);
  const canControl = source === "audio" || (source === "youtube" && !!yt) || (source === "vk" && !!vk);
  const hasTimeline = source === "audio" || source === "youtube";

  const changeTrack = useCallback((next: number) => {
    if (!tracks.length) return;
    setIndex((next + tracks.length) % tracks.length);
  }, [tracks.length]);
  advance.current = () => changeTrack(index + 1);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch("/api/profile/tracks?username=" + encodeURIComponent(username))
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Не удалось загрузить музыку");
        return data.tracks as Track[];
      })
      .then(list => { if (active) { setTracks(Array.isArray(list) ? list : []); setIndex(0); setError(""); } })
      .catch((e: Error) => { if (active) setError(e.message || "Ошибка загрузки плейлиста"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [username]);

  // ---------- обычный аудиофайл ----------
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    setCurrent(0); setDuration(0);
    if (!track || source !== "audio") return;
    setPlaying(false);
    audio.volume = volumeRef.current;
    if (wantPlay.current) {
      const attempt = audio.play();
      if (attempt) attempt.then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  }, [track?.id]);

  // ---------- YouTube (IFrame API) ----------
  useEffect(() => {
    if (!track || source !== "youtube" || !yt) return;
    let cancelled = false;
    let poll: any;
    setPlaying(false); setCurrent(0); setDuration(0); setError("");
    loadYT().then(YT => {
      if (cancelled || !ytHost.current) return;
      ytHost.current.innerHTML = "";
      const el = document.createElement("div");
      ytHost.current.appendChild(el);
      const vars: any = { controls: 0, playsinline: 1, rel: 0, modestbranding: 1, disablekb: 1, origin: window.location.origin };
      if (yt.list) { vars.list = yt.list; if (!yt.video) vars.listType = "playlist"; }
      new YT.Player(el, {
        width: "100%", height: "100%", videoId: yt.video, playerVars: vars,
        events: {
          onReady: (e: any) => {
            ytRef.current = e.target;
            try { e.target.setVolume(Math.round(volumeRef.current * 100)); } catch {}
            setDuration(e.target.getDuration?.() || 0);
            if (wantPlay.current) { try { e.target.playVideo(); } catch {} }
            poll = setInterval(() => {
              const p = ytRef.current;
              if (!p?.getCurrentTime) return;
              setCurrent(p.getCurrentTime() || 0);
              const d = p.getDuration?.() || 0;
              if (d) setDuration(d);
            }, 500);
          },
          onStateChange: (e: any) => {
            const st = e.data;
            if (st === 1) { setPlaying(true); wantPlay.current = true; setDuration(e.target.getDuration?.() || 0); }
            else if (st === 2) { setPlaying(false); wantPlay.current = false; }
            else if (st === 0) {
              setPlaying(false);
              const list = e.target.getPlaylist?.();
              const idx = e.target.getPlaylistIndex?.();
              if (list && list.length && typeof idx === "number" && idx < list.length - 1) return; // внутри плейлиста YouTube сам переключит ролик
              wantPlay.current = true;
              advance.current();
            }
          },
          onError: () => { setPlaying(false); setError("YouTube не разрешает воспроизвести это видео на сайте (ограничение автора). Откройте оригинал."); },
        },
      });
    }).catch(() => setError("Не удалось загрузить плеер YouTube."));
    return () => {
      cancelled = true;
      clearInterval(poll);
      try { ytRef.current?.destroy?.(); } catch {}
      ytRef.current = null;
      if (ytHost.current) ytHost.current.innerHTML = "";
    };
  }, [track?.id, source]);

  // ---------- VK Видео (VK.VideoPlayer) ----------
  const attachVk = useCallback(() => {
    const frame = vkFrame.current;
    if (!frame) return;
    loadVK().then(VK => {
      try {
        const player = VK.VideoPlayer(frame);
        vkRef.current = player;
        player.on("started", () => { setPlaying(true); wantPlay.current = true; });
        player.on("resumed", () => { setPlaying(true); wantPlay.current = true; });
        player.on("paused", () => { setPlaying(false); wantPlay.current = false; });
        player.on("ended", () => { setPlaying(false); wantPlay.current = true; advance.current(); });
        player.on("error", () => { setPlaying(false); setError("VK не разрешает воспроизвести это видео на сайте. Проверьте, что оно открыто для всех, или используйте ссылку из «Поделиться → Экспортировать»."); });
        try { player.setVolume?.(volumeRef.current); } catch {}
      } catch { setError("Не удалось подключить плеер VK."); }
    }).catch(() => setError("Не удалось загрузить плеер VK."));
  }, []);
  useEffect(() => {
    if (source !== "vk") { vkRef.current = null; return; }
    setPlaying(false); setCurrent(0); setDuration(0); setError("");
    return () => { try { vkRef.current?.destroy?.(); } catch {} vkRef.current = null; };
  }, [track?.id, source]);

  // ---------- общее управление ----------
  const togglePlay = useCallback(async () => {
    if (!track) return;
    if (source === "audio") {
      const audio = audioRef.current;
      if (!audio) return;
      if (audio.paused) {
        try { await audio.play(); setPlaying(true); wantPlay.current = true; setError(""); }
        catch { setPlaying(false); setError("Нажми Play ещё раз: браузер заблокировал автозапуск или ссылка недоступна."); }
      } else { audio.pause(); setPlaying(false); wantPlay.current = false; }
    } else if (source === "youtube") {
      const p = ytRef.current;
      if (!p) return;
      try { playing ? p.pauseVideo() : p.playVideo(); } catch {}
    } else if (source === "vk") {
      const p = vkRef.current;
      if (!p) { setError("Плеер VK ещё загружается, попробуйте через секунду."); return; }
      try { playing ? p.pause() : p.play(); } catch {}
    }
  }, [track, source, playing]);

  const seek = (value: number) => {
    setCurrent(value);
    if (source === "audio" && audioRef.current) audioRef.current.currentTime = value;
    if (source === "youtube") { try { ytRef.current?.seekTo(value, true); } catch {} }
  };
  const changeVolume = (value: number) => {
    setVolume(value); volumeRef.current = value;
    if (audioRef.current) audioRef.current.volume = value;
    try { ytRef.current?.setVolume(Math.round(value * 100)); } catch {}
    try { vkRef.current?.setVolume?.(value); } catch {}
  };
  const pick = (i: number) => { wantPlay.current = true; changeTrack(i); };

  if (loading) return <section className="profileMusic"><div className="profileMusicLoading">Загружаем музыку…</div></section>;

  if (!tracks.length) {
    return (
      <section className="profileMusic profileMusicEmpty">
        <div className="profileMusicEyebrow">HYPEGO SOUND SYSTEM</div>
        <h2>Музыка профиля</h2>
        <p>{error || "Здесь пока нет треков. Владелец профиля сможет добавить их в настройках."}</p>
      </section>
    );
  }

  const label = source === "audio" ? "NOW PLAYING" : source === "youtube" ? "YOUTUBE" : source === "spotify" ? "SPOTIFY" : "VK ВИДЕО";

  return (
    <section className="profileMusic">
      <audio
        ref={audioRef}
        src={track && source === "audio" ? track.audio_url : undefined}
        preload="metadata"
        onTimeUpdate={e => setCurrent(e.currentTarget.currentTime)}
        onLoadedMetadata={e => setDuration(e.currentTarget.duration || 0)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => { wantPlay.current = true; changeTrack(index + 1); }}
        onError={() => { setPlaying(false); setError("Не удалось воспроизвести аудио. Проверь прямую ссылку на файл."); }}
      />

      <div className="profileMusicHeading">
        <div><div className="profileMusicEyebrow">HYPEGO SOUND SYSTEM</div><h2>Музыка профиля</h2></div>
        <span className="profileMusicCount">{index + 1} / {tracks.length}</span>
      </div>

      <div className="profileMusicBody">
        <div className="vinylDeck">
          <div className={"profileVinyl " + (playing ? "isSpinning" : "")}>
            <div className="profileVinylGrooves">
              {cover
                ? <img className="profileVinylCover" src={cover} alt={"Обложка " + track.title} />
                : <div className="profileVinylLabel">H+</div>}
            </div>
          </div>
          <div className={"vinylArm" + (playing ? " on" : "")} aria-hidden="true"><i /></div>
        </div>

        <div className="profileMusicDetails">
          <div className="profileMusicEyebrow">{label}</div>
          <h3 title={track.title}>{track.title}</h3>
          <p>{track.artist || "Неизвестный исполнитель"}</p>

          {canControl && (
            <>
              <div className="profileMusicControls">
                <button type="button" aria-label="Предыдущий трек" onClick={() => pick(index - 1)}>|◀</button>
                <button type="button" className="profileMusicPlay" aria-label={playing ? "Пауза" : "Воспроизвести"} onClick={togglePlay}>{playing ? "Ⅱ" : "▶"}</button>
                <button type="button" aria-label="Следующий трек" onClick={() => pick(index + 1)}>▶|</button>
              </div>

              {hasTimeline && (
                <div className="profileMusicTimeline">
                  <span>{fmt(current)}</span>
                  <input aria-label="Позиция воспроизведения" type="range" min={0} max={duration || 1} step={1} value={Math.min(current, duration || 1)} onChange={e => seek(Number(e.target.value))} />
                  <span>{fmt(duration)}</span>
                </div>
              )}

              <label className="profileMusicVolume">
                <span>Громкость</span>
                <input aria-label="Громкость" type="range" min={0} max={1} step={0.05} value={volume} onChange={e => changeVolume(Number(e.target.value))} />
              </label>
            </>
          )}
        </div>
      </div>

      {source === "youtube" && (yt
        ? <div className="profileMusicVideo"><div ref={ytHost} className="profileMusicVideoHost" /></div>
        : <p className="profileMusicError">Не удалось распознать ссылку YouTube. <a href={track.audio_url} target="_blank" rel="noreferrer">Открыть оригинал</a></p>)}

      {source === "vk" && (vk && vkSrc
        ? <div className="profileMusicVideo">
            <iframe key={track.id} ref={vkFrame} src={vkSrc} title={"VK: " + track.title} onLoad={attachVk}
              allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen loading="lazy" />
          </div>
        : <div className="profileMusicExternal">
            <strong>VK Музыка не поддерживает встраивание</strong>
            <p>Сайт может играть видео и клипы VK: вставьте ссылку вида vk.com/video-123_456. Для музыки используйте YouTube или прямую ссылку на MP3.</p>
            <a href={track.audio_url} target="_blank" rel="noreferrer">Открыть в VK ↗</a>
          </div>)}

      {source === "spotify" && (spotifyEmbed
        ? <div className="profileMusicEmbed profileMusicSpotify"><iframe src={spotifyEmbed} title={"Spotify: " + track.title} allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" /></div>
        : <p className="profileMusicError">Не удалось распознать ссылку Spotify. <a href={track.audio_url} target="_blank" rel="noreferrer">Открыть оригинал</a></p>)}

      <div className="profileMusicPlaylist">
        {tracks.map((item, i) => (
          <button type="button" key={item.id} className={"profileMusicTrack " + (i === index ? "active" : "")} onClick={() => pick(i)}>
            <span className="profileMusicTrackNumber">{i === index && playing ? "♫" : String(i + 1).padStart(2, "0")}</span>
            <span className="profileMusicTrackText">
              <strong>{item.title}</strong>
              <small>{item.artist || (getSource(item.audio_url) === "audio" ? "Аудиофайл" : getSource(item.audio_url) === "vk" ? "VK" : getSource(item.audio_url).toUpperCase())}</small>
            </span>
            <span className="profileMusicTrackAction">{i === index && playing ? "Ⅱ" : "▶"}</span>
          </button>
        ))}
      </div>

      {error && <p className="profileMusicError">{error}</p>}
    </section>
  );
}
