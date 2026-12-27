import * as Dialog from "@radix-ui/react-dialog";
import { LoaderCircle, Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { RevealText } from "@/components/HomeMotion";
import { resizedPhoto } from "@/lib/photo";

const videos = [1, 2, 3, 4].map((n) => ({
  src: `/interviews/21-agustos-roportaj-${n}.mp4`,
  poster: resizedPhoto(`/interviews/21-agustos-roportaj-${n}-poster.jpg`, 640),
}));

/** Silent loops of attendee interviews; a tap grows one into a player with sound. */
export function InterviewReels({ title = "gelenler anlatıyor" }: { title?: string }) {
  return (
    <section className="iv">
      <h2 className="ev-in">
        <RevealText text={title} effect="rise" />
      </h2>
      <ul>
        {videos.map((video, index) => (
          <li key={video.src}>
            <Reel {...video} label={`${index + 1}. röportaj`} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Reel({ src, poster, label }: { src: string; poster: string; label: string }) {
  const [start, setStart] = useState<{ style: CSSProperties; frame: string }>();

  // The player starts on the card: same place, same size, same picture.
  function measure(event: MouseEvent<HTMLButtonElement>) {
    const card = event.currentTarget.getBoundingClientRect();
    const loop = event.currentTarget.querySelector("video");
    const width = Math.min(innerWidth * 0.94, (innerHeight * 0.86 * 9) / 16);
    let frame = poster;
    if (loop && loop.readyState >= 2) {
      const canvas = document.createElement("canvas");
      canvas.width = 540;
      canvas.height = 960;
      canvas.getContext("2d")?.drawImage(loop, 0, 0, 540, 960);
      frame = canvas.toDataURL("image/jpeg", 0.8);
    }
    setStart({
      frame,
      style: {
        "--x": `${card.left + card.width / 2 - innerWidth / 2}px`,
        "--y": `${card.top + card.height / 2 - innerHeight / 2}px`,
        "--s": card.width / width,
      } as CSSProperties,
    });
  }

  return (
    <Dialog.Root>
      <Dialog.Trigger aria-label={`${label}ı sesli izle`} onClick={measure}>
        <video src={src} poster={poster} muted loop autoPlay playsInline preload="metadata" />
        <span aria-hidden="true">
          <Play size={22} fill="currentColor" />
        </span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="iv-shade" />
        <Dialog.Content className="iv-player" style={start?.style} aria-describedby={undefined}>
          <Dialog.Title className="sr-only">Katılımcı röportajı: {label}</Dialog.Title>
          <Player src={src} poster={start?.frame ?? poster} />
          <Dialog.Close className="np-close" aria-label="Kapat">
            <X size={24} aria-hidden="true" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

function Player({ src, poster }: { src: string; poster: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLInputElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [waiting, setWaiting] = useState(true);

  useEffect(() => {
    const player = video.current!;
    // A browser that refuses to start with sound leaves the play button showing.
    player.play().catch(() => {
      setPaused(player.paused);
      setWaiting(false);
    });
    // Written straight to the page on every frame, so the line glides and React stays idle.
    let frame = requestAnimationFrame(function draw() {
      const { currentTime, duration } = player;
      if (duration && bar.current && time.current) {
        bar.current.value = String((currentTime / duration) * 100);
        bar.current.style.setProperty("--p", `${(currentTime / duration) * 100}%`);
        const text = `${clock(currentTime)} / ${clock(duration)}`;
        if (time.current.textContent !== text) {
          time.current.textContent = text;
          bar.current.setAttribute("aria-valuetext", text);
        }
      }
      frame = requestAnimationFrame(draw);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  function toggle() {
    const player = video.current!;
    if (player.paused) void player.play().catch(() => setPaused(true));
    else player.pause();
  }

  return (
    <>
      <video
        ref={video}
        src={src}
        poster={poster}
        muted={muted}
        playsInline
        onClick={toggle}
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
        onWaiting={() => setWaiting(true)}
        onPlaying={() => setWaiting(false)}
      />
      {waiting && !paused ? (
        <LoaderCircle className="iv-wait animate-spin" aria-hidden="true" />
      ) : null}
      {paused ? (
        <span className="iv-paused" aria-hidden="true">
          <Play size={34} fill="currentColor" />
        </span>
      ) : null}
      <div className="iv-controls">
        <input
          ref={bar}
          type="range"
          min={0}
          max={100}
          step={0.1}
          defaultValue={0}
          aria-label="Videoda ilerle"
          onChange={(event) => {
            const player = video.current!;
            if (player.duration)
              player.currentTime = (Number(event.target.value) / 100) * player.duration;
          }}
        />
        <button type="button" onClick={toggle} aria-label={paused ? "Oynat" : "Duraklat"}>
          {paused ? (
            <Play size={22} fill="currentColor" />
          ) : (
            <Pause size={22} fill="currentColor" />
          )}
        </button>
        <span ref={time}>0:00</span>
        <button
          type="button"
          onClick={() => setMuted(!muted)}
          aria-label={muted ? "Sesi aç" : "Sesi kapat"}
        >
          {muted ? <VolumeX size={22} /> : <Volume2 size={22} />}
        </button>
      </div>
    </>
  );
}
