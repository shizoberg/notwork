import { useState } from "react";
import { Play } from "lucide-react";
import { communityPhotos } from "@/lib/community-photos";
import nightPhotos from "@/lib/event-photos.json";
import { eventVideos } from "@/lib/event-videos";
import { photoSizes } from "@/lib/photo";

type Language = "tr" | "en" | "de";
type Photo = [src: string, width: number, height: number];

const copy = {
  tr: {
    videos: "gecenin kayıtları",
    play: "Videoyu oynat",
    photos: "o geceden kareler",
    general: "notwork gecelerinden",
    photo: "notwork gecesinden bir kare",
    all: (count: number) => `Tüm fotoğraflar (${count})`,
  },
  en: {
    videos: "watch the talks (in Turkish)",
    play: "Play video",
    photos: "photos from the night",
    general: "photos from notwork",
    photo: "Photo from a notwork night",
    all: (count: number) => `All photos (${count})`,
  },
  de: {
    videos: "die Vorträge ansehen (auf Türkisch)",
    play: "Video abspielen",
    photos: "Fotos vom Abend",
    general: "Impressionen von notwork",
    photo: "Foto von einem notwork Abend",
    all: (count: number) => `Alle Fotos (${count})`,
  },
};

/** Recordings of the night. YouTube loads only after a tap, so nobody is tracked before that. */
export function PastEventVideos({ eventId, language }: { eventId: string; language: Language }) {
  const [playing, setPlaying] = useState<string | null>(null);
  const videos = eventVideos[eventId];
  if (!videos) return null;
  const t = copy[language];
  return (
    <section className="pe-videos" aria-labelledby="pe-videos-title">
      <h2 id="pe-videos-title">{t.videos}</h2>
      <ul>
        {videos.map(({ id, title, length }) => (
          <li key={id} data-playing={playing === id}>
            {playing === id ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
                title={title}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <button
                type="button"
                onClick={() => setPlaying(id)}
                data-analytics="click"
                data-analytics-label={`Video ${title}`}
              >
                <span className="pe-cover">
                  <img
                    src={`/events/video/${id}.jpg`}
                    {...photoSizes(
                      `/events/video/${id}.jpg`,
                      "(min-width: 1152px) 360px, (min-width: 768px) 33vw, 50vw",
                    )}
                    alt=""
                    loading="lazy"
                    width={640}
                    height={360}
                  />
                  <Play size={20} fill="currentColor" aria-hidden="true" />
                  <small>{length}</small>
                </span>
                <span className="sr-only">{t.play}: </span>
                <strong>{title}</strong>
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

const FIRST = 24;

/** The night's own photos; nights without any show photos of the community, and say so. */
export function PastEventPhotos({ eventId, language }: { eventId: string; language: Language }) {
  const [all, setAll] = useState(false);
  const t = copy[language];
  const own = (nightPhotos as unknown as Record<string, Photo[]>)[eventId];
  const photos = own ?? communityPhotos.map((src): Photo => [src, 1080, 1350]);
  return (
    <section className="pe-photos" aria-labelledby="pe-photos-title">
      <h2 id="pe-photos-title">{own ? t.photos : t.general}</h2>
      <div className="columns-2 gap-3 sm:columns-3 sm:gap-4">
        {(all ? photos : photos.slice(0, FIRST)).map(([src, width, height], i) => (
          <img
            key={src}
            src={src}
            {...photoSizes(src, "(min-width: 1152px) 360px, (min-width: 640px) 33vw, 50vw")}
            alt={`${t.photo} · ${i + 1}`}
            width={width}
            height={height}
            loading={i < 2 ? "eager" : "lazy"}
            className="mb-3 h-auto w-full break-inside-avoid rounded-2xl sm:mb-4"
          />
        ))}
      </div>
      {!all && photos.length > FIRST && (
        <button type="button" className="pe-all" onClick={() => setAll(true)}>
          {t.all(photos.length)}
        </button>
      )}
    </section>
  );
}
