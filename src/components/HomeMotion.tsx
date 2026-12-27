import { useEffect, useRef, useState } from "react";
import { resizedPhoto } from "@/lib/photo";

const clips = [3, 2, 1];
/** The first thing seen on the homepage; its route asks the browser to load it early. */
export const heroPoster = resizedPhoto(`/home/notwork-crowd-${clips[0]}.jpg`, 828);

/** The three nodes-app.com crowd clips, one after another. Still image when motion is reduced. */
export function HeroVideo() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLVideoElement | null)[]>([]);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const video = refs.current[active];
    if (!video) return;
    video.currentTime = 0;
    void video.play().catch(() => undefined);
    const next = refs.current[(active + 1) % clips.length];
    if (next) next.preload = "auto";
  }, [active]);
  return (
    <div className="hh-stage" aria-hidden="true">
      {clips.map((n, index) => (
        <video
          key={n}
          ref={(node) => {
            refs.current[index] = node;
          }}
          src={`/home/notwork-crowd-${n}.mp4`}
          poster={index === 0 ? heroPoster : undefined}
          data-active={index === active}
          muted
          playsInline
          // Started by the effect above: the poster and the page's own files come first.
          preload="none"
          onEnded={() => setActive((index + 1) % clips.length)}
        />
      ))}
    </div>
  );
}

type Effect = "type" | "brush" | "rise";
export type RotatingWord = { text: string; effect: Effect };

/** Cycles through short phrases; each one arrives with its own effect. */
export function RotatingWords({ words }: { words: RotatingWord[] }) {
  const [index, setIndex] = useState(0);
  const [still, setStill] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStill(true);
      return;
    }
    const timer = window.setTimeout(() => setIndex((index + 1) % words.length), 3400);
    return () => window.clearTimeout(timer);
  }, [index, words.length]);
  const word = words[index];
  return (
    <span className="hh-words" aria-hidden="true">
      <span key={index} data-effect={still ? "none" : word.effect}>
        {word.effect === "type" && !still ? (
          <Typed text={word.text} />
        ) : word.effect === "rise" ? (
          <Letters text={word.text} />
        ) : (
          <>
            {word.effect === "brush" && <BrushStroke />}
            <span className="brush-text">{word.text}</span>
          </>
        )}
      </span>
    </span>
  );
}

/** Typed by CSS alone, so the server-rendered first phrase plays before any script has loaded. */
function Typed({ text }: { text: string }) {
  return (
    <>
      {[...text].map((letter, index) => (
        <span
          key={index}
          className="type-letter"
          style={{ animationDelay: `${(index + 1) * 62}ms` }}
        >
          {letter === " " ? "\u00a0" : letter}
        </span>
      ))}
      <i className="hh-caret" style={{ animationDelay: `${text.length * 62}ms` }} />
    </>
  );
}

function Letters({ text }: { text: string }) {
  return [...text].map((letter, index) => (
    <span key={index} className="rise-letter">
      <span style={{ animationDelay: `${index * 32}ms`, transitionDelay: `${index * 26}ms` }}>
        {letter === " " ? "\u00a0" : letter}
      </span>
    </span>
  ));
}

/** A dry-brush stroke: rough edges come from a noise filter, the paint is drawn left to right. */
function BrushStroke() {
  return (
    <svg className="brush" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
      <filter id="dry-brush" filterUnits="userSpaceOnUse" x="-20" y="-30" width="440" height="160">
        <feTurbulence type="fractalNoise" baseFrequency=".012 .24" numOctaves="3" seed="7" />
        <feDisplacementMap in="SourceGraphic" scale="16" />
      </filter>
      <path
        d="M8 55 C 90 38, 180 66, 262 48 S 372 50, 392 54"
        pathLength={1}
        filter="url(#dry-brush)"
      />
    </svg>
  );
}

/** Section heading that plays its effect once when it scrolls into view. Plain text without JavaScript. */
export function RevealText({
  text,
  effect,
}: {
  text: string;
  effect: "brush" | "underline" | "rise";
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState<"plain" | "waiting" | "in">("plain");
  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (node.getBoundingClientRect().top > window.innerHeight * 0.9) setState("waiting");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setState("in");
        observer.disconnect();
      },
      { rootMargin: "0px 0px -18% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <span ref={ref} className={`reveal reveal-${effect}`} data-state={state}>
      {effect === "rise" ? (
        <>
          <span className="sr-only">{text}</span>
          <span aria-hidden="true">
            {text.split(" ").map((word, index) => (
              <span key={index} className="rise-word">
                <Letters text={word} />{" "}
              </span>
            ))}
          </span>
        </>
      ) : (
        <>
          <BrushStroke />
          <span className="brush-text">{text}</span>
        </>
      )}
    </span>
  );
}
