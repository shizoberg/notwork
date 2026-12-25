import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { useRef, useState, type CSSProperties } from "react";
import { roles, shortDay, type NightCard as Card } from "@/lib/night-card";

/** Letter height in percent of the card width, so that the longest word fits on its line. */
const nameSize = (name: string) =>
  Math.min(24, 88 / (Math.max(...name.split(" ").map((word) => word.length), 1) * 0.58));

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** A card laid out like a song on a phone. Play runs a guest's own words from 21 August in the cover. */
export function NightCard({ card, playable }: { card: Card; playable?: boolean }) {
  const role = roles[card.role];
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState({ now: 0, all: 0 });
  const toggle = () => {
    const clip = video.current;
    if (!clip) return;
    if (clip.paused) void clip.play().catch(() => setPlaying(false));
    else clip.pause();
  };
  return (
    <div
      className="nc"
      style={
        {
          background: role.colour,
          "--name": `${nameSize(card.name)}cqw`,
          "--played": time.all ? time.now / time.all : 0,
        } as CSSProperties
      }
    >
      <div>
        <div className="nc-cover">
          <img src={`/community/${role.photo}.jpg`} alt="" />
          {playable && (
            <video
              ref={video}
              src={`/interviews/21-agustos-roportaj-${card.role + 1}.mp4`}
              preload="none"
              playsInline
              data-on={playing || time.now > 0}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onTimeUpdate={(event) =>
                setTime({
                  now: event.currentTarget.currentTime,
                  all: event.currentTarget.duration || 0,
                })
              }
              onEnded={(event) => {
                event.currentTarget.currentTime = 0;
                setTime({ now: 0, all: 0 });
              }}
            />
          )}
        </div>
        <strong>{card.name}</strong>
        <span className="nc-job">{card.job ? `${role.name}, ${card.job}` : role.name}</span>
        <span className="nc-track" aria-hidden="true" />
        <div className="nc-foot">
          <span>
            {card.event ? (
              <>
                <b>{card.event.title}</b>
                {shortDay(card.event.dateIso)}, {card.event.city}
              </>
            ) : (
              <b>notwork</b>
            )}
          </span>
          {playable ? (
            <button
              type="button"
              aria-label={playing ? "Durdur" : "21 Ağustos'ta gelen birini dinle"}
              data-analytics-label="Kart: dinle"
              onClick={toggle}
            >
              {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
            </button>
          ) : (
            <i aria-hidden="true">
              <Play fill="currentColor" />
            </i>
          )}
        </div>
        {playable && (
          <small>
            {time.all
              ? `21 Ağustos'tan bir misafir, ${clock(time.now)} / ${clock(time.all)}`
              : "Çal, 21 Ağustos'ta gelen biri anlatsın"}
          </small>
        )}
      </div>
    </div>
  );
}

/** The four cards fanned out; every place that leads to the card page uses it. */
export function CardDeck() {
  return (
    <span className="deck" aria-hidden="true">
      {roles.map((role) => (
        <span key={role.id} style={{ background: role.colour }}>
          <img src={`/community/${role.photo}.jpg`} alt="" loading="lazy" />
          <b className="emoji">{role.emoji}</b>
        </span>
      ))}
    </span>
  );
}

export function CardInvite() {
  return (
    <section className="ci">
      <div className="ev-in">
        <div>
          <h2>sen gecede kimsin?</h2>
          <p>3 soruya cevap ver. Sana uyan geceyi söyleyelim, kartını arkadaşına at.</p>
          <Link to="/kart" data-analytics-label="Kartını yap">
            Kartını yap <ArrowUpRight size={20} aria-hidden="true" />
          </Link>
        </div>
        <Link to="/kart" tabIndex={-1} aria-hidden="true" data-analytics-label="Kartını yap">
          <CardDeck />
        </Link>
      </div>
    </section>
  );
}
