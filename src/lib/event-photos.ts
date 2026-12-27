import type { EventGalleryImage } from "@/components/EventProductPage";

type Photo = { file: string; label: string; alt: string; y: number };

// The photos of the ticket pages, all from the stage. To add one, put the file in public/community
// and add a line. `y` keeps the faces in the wide crop on phones.
const openers: Photo[] = [
  {
    file: "22",
    label: "mikrofon",
    alt: "Sahnede tek başına duran mikrofon ve notwork afişi",
    y: 30,
  },
  { file: "8", label: "sahne", alt: "Sahnede mikrofonla sohbet eden iki kişi", y: 33 },
];
const speakers: Photo[] = [
  { file: "14", label: "hikaye", alt: "Sahnede mikrofonla hikayesini anlatan biri", y: 22 },
  { file: "24", label: "anlatım", alt: "Sahnede mikrofonla konuşan biri", y: 17 },
  { file: "ekim/09096", label: "sohbet", alt: "Sahnede mikrofonla bir şey anlatan biri", y: 24 },
  { file: "ekim/09351", label: "konuşma", alt: "Sahnede elinde mikrofonla konuşan biri", y: 28 },
  { file: "ekim/09402", label: "röportaj", alt: "Sahnede mikrofonla gülen iki kişi", y: 53 },
];
const hall: Photo[] = [
  { file: "ekim/09391", label: "sunum", alt: "Sahnede iki kişi, biri mikrofonla konuşuyor", y: 36 },
  { file: "ekim/08983", label: "salon", alt: "Mikrofonla konuşan biri ve onu izleyenler", y: 60 },
  {
    file: "ekim/08967",
    label: "ekran",
    alt: "Dinleyicilerin önünde mikrofonla konuşan biri",
    y: 47,
  },
  { file: "ekim/08985", label: "sahne önü", alt: "Dolu salonda mikrofonla konuşan biri", y: 50 },
];

const shuffled = <T>(list: T[]) =>
  list
    .map((item) => ({ item, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);

/** Five photos for one visit: always the same two first, then two speakers and one of the hall. */
export const pickEventPhotos = () => [
  ...openers,
  ...shuffled([...shuffled(speakers).slice(0, 2), ...shuffled(hall).slice(0, 1)]),
];

/** The same five every time, for search engines and link previews. */
export const fixedEventPhotos = [...openers, ...speakers.slice(0, 2), hall[0]];

/** The photo row of a ticket page: two photos, the drawing of the night, more photos, an interview. */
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
  const [first, second, ...rest] = photos.map(({ file, label, alt, y }) => ({
    src: `/community/${file}.jpg`,
    label,
    alt,
    position: `50% ${y}%`,
    hideCaption: true,
    corner,
  }));
  return [first, second, drawing, ...rest, interview];
}
