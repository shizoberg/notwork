import "./Deck.css";
import { ArrowLeft, ArrowRight, Maximize } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { SiteNav } from "@/components/SiteNav";

/** Colour pairs from the site palette, for slides without a look of their own. */
export type Tone = "coral" | "blue" | "sand" | "rose" | "lilac" | "mint" | "curtain" | "ink";

const CurrentSlide = createContext("");

/** A sideways presentation: one screen per slide, swipe or use the arrows.
    `slides` lists the id and the short name of every slide in order. */
export function DeckShell({
  slides,
  header = <SiteNav />,
  children,
}: {
  /** Replaces the site menu, for a page made for one reader. */
  header?: ReactNode;
  slides: readonly (readonly [id: string, name: string])[];
  children: ReactNode;
}) {
  const [at, setAt] = useState(0);
  const deck = useRef<HTMLElement>(null);
  const target = useRef(0);

  const goTo = useCallback((index: number) => {
    const node = deck.current;
    if (!node) return;
    target.current = Math.max(0, Math.min(node.children.length - 1, index));
    node.scrollTo({ left: target.current * node.clientWidth });
  }, []);

  useEffect(() => {
    const node = deck.current;
    if (!node) return;
    let settle = 0;
    const onScroll = () => {
      const now = Math.round(node.scrollLeft / node.clientWidth);
      setAt(now);
      clearTimeout(settle);
      settle = window.setTimeout(() => (target.current = now), 160);
    };
    // A mouse wheel turns one slide at a time, unless the slide itself still has room to scroll.
    let quietUntil = 0;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      const slide = (event.target as HTMLElement).closest<HTMLElement>(".sn-slide");
      if (slide && getComputedStyle(slide).overflowY !== "hidden") {
        const room =
          event.deltaY > 0
            ? slide.scrollHeight - slide.clientHeight - slide.scrollTop
            : slide.scrollTop;
        if (room > 2) return;
      }
      event.preventDefault();
      const turning = event.timeStamp < quietUntil;
      quietUntil = event.timeStamp + (turning ? 140 : 650);
      if (!turning && Math.abs(event.deltaY) > 4) goTo(target.current + Math.sign(event.deltaY));
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (
        (event.target as HTMLElement).closest("input, textarea, select, [role=menu], [role=dialog]")
      )
        return;
      const step = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      goTo(target.current + step);
    };
    const onResize = () =>
      node.scrollTo({ left: target.current * node.clientWidth, behavior: "instant" });
    node.addEventListener("scroll", onScroll, { passive: true });
    node.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    node.dataset.ready = "";
    onScroll();
    return () => {
      clearTimeout(settle);
      node.removeEventListener("scroll", onScroll);
      node.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [goTo]);

  return (
    <CurrentSlide.Provider value={slides[at]?.[0] ?? ""}>
      <div className="sn-page">
        {header}
        <main className="home sn" ref={deck}>
          {children}
        </main>
        <nav className="sn-bar" aria-label="Sunum">
          <button
            type="button"
            aria-label="Önceki"
            disabled={at === 0}
            onClick={() => goTo(at - 1)}
          >
            <ArrowLeft size={22} aria-hidden="true" />
          </button>
          <span className="sn-now" aria-live="polite">
            {slides[at]?.[1]}
            <i style={{ transform: `scaleX(${(at + 1) / slides.length})` }} />
          </span>
          <button
            type="button"
            aria-label="Sonraki"
            disabled={at === slides.length - 1}
            onClick={() => goTo(at + 1)}
          >
            <ArrowRight size={22} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="sn-full"
            aria-label="Tam ekran"
            onClick={() => {
              if (document.fullscreenElement) void document.exitFullscreen();
              else void document.documentElement.requestFullscreen?.().catch(() => undefined);
            }}
          >
            <Maximize size={19} aria-hidden="true" />
          </button>
        </nav>
      </div>
    </CurrentSlide.Provider>
  );
}

export function Slide({
  id,
  className = "",
  tone,
  children,
}: {
  id: string;
  className?: string;
  tone?: Tone;
  children: ReactNode;
}) {
  const on = useContext(CurrentSlide) === id;
  return (
    <section id={id} className={`sn-slide ${className}`} data-tone={tone} data-on={on || undefined}>
      <div className="ev-in">{children}</div>
    </section>
  );
}

/** Text on colour next to a tall photo; on phones the photo fills the screen behind the text. */
export function PhotoSlide({
  id,
  photo,
  title,
  intro,
  points,
  tone,
}: {
  tone?: Tone;
  id: string;
  photo: number;
  title: string;
  intro: string;
  points: string[];
}) {
  return (
    <Slide id={id} className="sn-photo" tone={tone}>
      <figure>
        <img src={`/community/${photo}.jpg`} alt="" />
      </figure>
      <div className="sn-copy">
        <h2>{title}</h2>
        <p>{intro}</p>
        <ul>
          {points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>
    </Slide>
  );
}

export function TrySlide({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <Slide id={id} className="sn-try">
      <header>
        <h2>{title}</h2>
        <p>{intro}</p>
      </header>
      {children}
    </Slide>
  );
}
