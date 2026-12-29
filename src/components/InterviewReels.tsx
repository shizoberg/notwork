import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import { RevealText } from "@/components/HomeMotion";
import { photoSizes, resizedPhoto } from "@/lib/photo";

type Interview = {
  id: string;
  label: string;
  /** Only for wide films: where the card's upright picture sits in the film, 0 left to 100 right. */
  at?: number;
};

/** Filmed after the stage part ended, on two evenings at Rene Lokal. */
const endOfNight: Interview[] = [
  { id: "etkinlik-sonu-01", at: 50, label: "Başarısızlık hikâyelerinden öğrenmek" },
  { id: "etkinlik-sonu-02", at: 57.3, label: "Beklentilerin üzerinde, samimi bir ortam" },
  { id: "etkinlik-sonu-03", at: 79.2, label: "Komşudan yeni arkadaşa" },
  { id: "etkinlik-sonu-04", at: 48.5, label: "İkinci katılımda güçlenen arkadaşlıklar" },
  { id: "etkinlik-sonu-05", at: 38.3, label: "Yeni bakış açıları" },
  { id: "etkinlik-sonu-06", at: 60.2, label: "Organizasyona teşekkür" },
  { id: "etkinlik-sonu-07", at: 50, label: "On yıllık dostlar gibi" },
  { id: "etkinlik-sonu-08", at: 70.5, label: "Beklentiden daha samimi" },
  { id: "etkinlik-sonu-09", at: 74.8, label: "Eğlenirken öğrenmek" },
  { id: "etkinlik-sonu-10", at: 64.6, label: "İlk katılım" },
  { id: "etkinlik-sonu-11", at: 20.7, label: "Seferihisar'dan gelmeye değdi" },
  { id: "etkinlik-sonu-12", at: 55.8, label: "Yeni bağlantılardan kalıcı dostluklara" },
  { id: "etkinlik-sonu-13", at: 13.4, label: "Konuşmacılardan ilham almak" },
  { id: "etkinlik-sonu-14", at: 23.6, label: "Üçüncü katılım ve özel bir teşekkür" },
  { id: "etkinlik-sonu-15", at: 64.6, label: "Birbirini tanıştıran insanlar" },
  { id: "etkinlik-sonu-16", at: 67.5, label: "Muhabbeti ve göz göze gelmeyi hatırlamak" },
  { id: "etkinlik-sonu-17", at: 64.6, label: "Hikâyeni anlatmak ve doğru insanla buluşmak" },
  { id: "etkinlik-sonu-18", at: 41.2, label: "İş birlikleri ve dostluklar" },
  { id: "etkinlik-sonu-19", at: 70.5, label: "Kafa dengi insanlarla buluşmak" },
  { id: "etkinlik-sonu-20", at: 67.5, label: "Her etkinlikte büyüyen topluluk" },
  { id: "etkinlik-sonu-21", at: 45.6, label: "Gelişen prodüksiyon" },
  { id: "etkinlik-sonu-22", at: 35.4, label: "Muhteşem hayat hikâyeleri" },
];

const august: Interview[] = [1, 2, 3, 4].map((n) => ({
  id: `21-agustos-roportaj-${n}`,
  label: `21 Ağustos, ${n}. röportaj`,
}));

/** Silent loops of attendee interviews; a tap grows one into a player with sound. */
export function InterviewReels({ title = "gelenler anlatıyor" }: { title?: string }) {
  const row = useRef<HTMLUListElement>(null);
  const slide = (step: 1 | -1) =>
    row.current?.scrollBy({ left: step * (row.current.clientWidth - 44) });
  return (
    <section className="iv">
      <div className="ev-in iv-head">
        <h2>
          <RevealText text={title} effect="rise" />
        </h2>
        <div>
          <button type="button" aria-label="Önceki röportajlar" onClick={() => slide(-1)}>
            <ArrowLeft size={22} aria-hidden="true" />
          </button>
          <button type="button" aria-label="Sonraki röportajlar" onClick={() => slide(1)}>
            <ArrowRight size={22} aria-hidden="true" />
          </button>
        </div>
      </div>
      <ul ref={row}>
        {[...endOfNight, ...august].map((video) => (
          <li key={video.id}>
            <Reel {...video} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Lets an upright player grow out of the card that opened it. */
const growFrom = (card: DOMRect) =>
  ({
    "--x": `${card.left + card.width / 2 - innerWidth / 2}px`,
    "--y": `${card.top + card.height / 2 - innerHeight / 2}px`,
    "--s": card.width / Math.min(innerWidth * 0.94, (innerHeight * 0.86 * 9) / 16),
  }) as CSSProperties;

/** An upright card that opens its video in the notwork player, with sound. */
export function VideoPopup({
  src,
  poster,
  title,
  className,
  children,
}: {
  src: string;
  poster: string;
  title: string;
  className: string;
  children: ReactNode;
}) {
  const [style, setStyle] = useState<CSSProperties>();
  return (
    <Dialog.Root>
      <Dialog.Trigger
        className={className}
        onClick={(event) => setStyle(growFrom(event.currentTarget.getBoundingClientRect()))}
      >
        {children}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="iv-shade" />
        <Dialog.Content className="iv-player" style={style} aria-describedby={undefined}>
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          <Player src={src} poster={resizedPhoto(poster, 640)} />
          <Dialog.Close className="np-close" aria-label="Kapat">
            <X size={24} aria-hidden="true" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Height of the control bar under a wide film; the same number is in `.iv-wide` in glass.css. */
const BAR = 104;

function Reel({ id, label, at }: Interview) {
  const [start, setStart] = useState<{ style: CSSProperties; frame: string }>();
  const loop = useRef<HTMLVideoElement>(null);
  const picture = `/interviews/${id}-poster.jpg`;
  const poster = resizedPhoto(picture, 640);

  // A loop is downloaded and played only while its card is on screen.
  useEffect(() => {
    const video = loop.current!;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  // The player starts on the card: same place, same size, same picture.
  function measure(event: MouseEvent<HTMLButtonElement>) {
    const card = event.currentTarget.getBoundingClientRect();
    const video = loop.current;
    let frame = poster;
    if (video && video.readyState >= 2) {
      const canvas = document.createElement("canvas");
      canvas.width = 540;
      canvas.height = 960;
      canvas.getContext("2d")?.drawImage(video, 0, 0, 540, 960);
      frame = canvas.toDataURL("image/jpeg", 0.8);
    }
    if (at === undefined) {
      setStart({ frame, style: growFrom(card) });
      return;
    }
    // A wide film opens from the upright part that the card shows.
    const x = card.left + card.width / 2 - innerWidth / 2;
    const y = card.top + card.height / 2 - innerHeight / 2;
    const width = Math.min(innerWidth * 0.94, ((innerHeight * 0.86 - BAR) * 16) / 9);
    const height = (width * 9) / 16;
    const part = (height * 9) / 16;
    const left = ((width - part) * at) / 100;
    const scale = card.height / height;
    setStart({
      frame,
      style: {
        "--x": `${x - scale * (left + part / 2 - width / 2)}px`,
        "--y": `${y + (scale * BAR) / 2}px`,
        "--s": scale,
        "--l": `${left}px`,
        "--r": `${width - part - left}px`,
        "--at": `${at}%`,
      } as CSSProperties,
    });
  }

  return (
    <Dialog.Root>
      <Dialog.Trigger aria-label={`Sesli izle: ${label}`} onClick={measure}>
        <img
          src={picture}
          {...photoSizes(picture, "(min-width: 768px) 25vw, 40vw")}
          alt=""
          loading="lazy"
        />
        <video
          ref={loop}
          src={`/interviews/${id}-loop.mp4`}
          muted
          loop
          playsInline
          preload="none"
        />
        <span aria-hidden="true">
          <Play size={22} fill="currentColor" />
        </span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="iv-shade" />
        <Dialog.Content
          className={at === undefined ? "iv-player" : "iv-player iv-wide"}
          style={start?.style}
          aria-describedby={undefined}
        >
          <Dialog.Title className="sr-only">Katılımcı röportajı: {label}</Dialog.Title>
          <Player src={`/interviews/${id}.mp4`} poster={start?.frame ?? poster} />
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
