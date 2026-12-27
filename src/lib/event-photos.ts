import type { EventGalleryImage } from "@/components/EventProductPage";

type Photo = { file: string; label: string; alt: string; y: number };

// The photos of the ticket pages. To add one, put the file in public/community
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
const crowds: Photo[] = [
  { file: "25", label: "hep birlikte", alt: "Gecenin sonunda çekilen toplu fotoğraf", y: 78 },
  { file: "20", label: "bahçe", alt: "Bahçede sohbet eden kalabalık", y: 83 },
  { file: "27", label: "salon", alt: "Dolu salonda gülümseyen katılımcılar", y: 85 },
  { file: "3", label: "networking", alt: "Işıkların altında sohbet eden katılımcılar", y: 30 },
  { file: "ekim/08951", label: "tanışma", alt: "Bahçede sohbet eden bir grup", y: 53 },
  { file: "ekim/09394", label: "sohbet", alt: "Salonda ayakta sohbet eden kalabalık", y: 80 },
];
const smiles: Photo[] = [
  { file: "2", label: "bar masası", alt: "Bar masasında gülen üç kişi", y: 15 },
  { file: "6", label: "masa", alt: "Masada gülümseyen iki katılımcı", y: 10 },
  { file: "9", label: "karşılama", alt: "Karşılama masasında gülen katılımcılar", y: 15 },
  { file: "ekim/08844", label: "ekip", alt: "Barın önünde gülümseyen dört kişi", y: 36 },
  { file: "ekim/08906", label: "kurabiye", alt: "Ellerinde kurabiyeyle gülen üç kişi", y: 42 },
  { file: "ekim/08923", label: "yan yana", alt: "Yan yana gülümseyen üç kişi", y: 32 },
  { file: "ekim/08953", label: "selfie", alt: "Birlikte selfie çeken üç kişi", y: 38 },
  { file: "ekim/08959", label: "kahkaha", alt: "Kurabiyelerin arkasında kahkaha atan biri", y: 47 },
  { file: "ekim/09407", label: "sohbet", alt: "Bahçede bir masada gülüşen üç kişi", y: 47 },
];

const shuffled = <T>(list: T[]) =>
  list
    .map((item) => ({ item, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);

/** Five photos for one visit: the same two openers, then two crowds and a smile, mixed. */
export const pickEventPhotos = () => [
  ...openers,
  ...shuffled([...shuffled(crowds).slice(0, 2), ...shuffled(smiles).slice(0, 1)]),
];

/** The same five every time, for search engines and link previews. */
export const fixedEventPhotos = [...openers, ...crowds.slice(0, 2), smiles[0]];

/** The photo row of a ticket page: two photos, the drawing of the night, more photos, an interview. */
export function ticketGallery(
  photos: Photo[],
  {
    opener,
    corner,
    drawing,
    interview,
  }: {
    /** Which of the two openers the page starts with. */
    opener: "22" | "8";
    corner: string;
    drawing: EventGalleryImage;
    interview: EventGalleryImage;
  },
): EventGalleryImage[] {
  const [first, second, ...rest] = [
    ...photos.filter(({ file }) => file === opener),
    ...photos.filter(({ file }) => file !== opener),
  ].map(({ file, label, alt, y }) => ({
    src: `/community/${file}.jpg`,
    label,
    alt,
    position: `50% ${y}%`,
    hideCaption: true,
    corner,
  }));
  return [first, second, drawing, ...rest, interview];
}
