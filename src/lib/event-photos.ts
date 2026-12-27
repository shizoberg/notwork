import type { EventGalleryImage } from "@/components/EventProductPage";

type Photo = { file: string; label: string; alt: string; y: number };

// The photo pool of the ticket pages, from the 11 October night in İzmir. To add a photo, put the
// file in public/community/ekim and add a line. `y` keeps the faces in the wide crop on phones.
// Every photo shows someone on stage with a microphone.
const speakers: Photo[] = [
  { file: "09096", label: "hikaye", alt: "Sahnede mikrofonla hikayesini anlatan biri", y: 24 },
  { file: "09351", label: "sahne", alt: "Sahnede elinde mikrofonla konuşan biri", y: 28 },
  { file: "09391", label: "sunum", alt: "Sahnede iki kişi, biri mikrofonla konuşuyor", y: 36 },
  { file: "09402", label: "röportaj", alt: "Sahnede mikrofonla gülerek konuşan iki kişi", y: 53 },
];
const hall: Photo[] = [
  { file: "08983", label: "salon", alt: "Mikrofonla konuşan biri ve onu izleyen salon", y: 60 },
  { file: "08968", label: "ön sıra", alt: "Ön sıradan, sahnede mikrofonla konuşan biri", y: 47 },
  { file: "08967", label: "ekran", alt: "Dinleyicilerin önünde mikrofonla konuşan biri", y: 47 },
  { file: "08980", label: "dinleyiciler", alt: "Sahnede mikrofonla sunum yapan biri", y: 39 },
  { file: "08985", label: "sahne önü", alt: "Dolu salonda sahnede mikrofonla konuşan biri", y: 50 },
];

const shuffled = <T>(list: T[]) =>
  list
    .map((item) => ({ item, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);

/** Five photos for one visit: a speaker up close first, then two more and two from the hall. */
export function pickEventPhotos() {
  const [first, ...rest] = shuffled(speakers);
  return [first, ...shuffled([...rest.slice(0, 2), ...shuffled(hall).slice(0, 2)])];
}

/** The same five every time, for search engines and link previews. */
export const fixedEventPhotos = [...speakers.slice(0, 3), ...hall.slice(0, 2)];

/** The photo row of a ticket page: a photo, the drawing of the night, more photos, an interview. */
export function ticketGallery(
  photos: Photo[],
  {
    corner,
    drawing,
    interview,
  }: {
    corner: string;
    drawing: EventGalleryImage;
    interview: EventGalleryImage;
  },
): EventGalleryImage[] {
  const [first, ...rest] = photos.map(({ file, label, alt, y }) => ({
    src: `/community/ekim/${file}.jpg`,
    label,
    alt,
    position: `50% ${y}%`,
    hideCaption: true,
    corner,
  }));
  return [first, drawing, ...rest, interview];
}
