import type { EventGalleryImage } from "@/components/EventProductPage";

type Photo = { file: string; label: string; alt: string; y: number };

// The photo pool of the ticket pages, from the 11 October night in İzmir. To add a photo, put the
// file in public/community/ekim and add a line. `y` keeps the faces in the wide crop on phones.
const smiles: Photo[] = [
  { file: "08844", label: "ekip", alt: "Barın önünde gülümseyen dört kişi", y: 36 },
  { file: "08906", label: "kurabiye", alt: "Ellerinde kurabiyeyle gülen üç kişi", y: 42 },
  { file: "08923", label: "hep birlikte", alt: "Yan yana gülümseyen üç kişi", y: 32 },
  { file: "08953", label: "selfie", alt: "Birlikte selfie çeken üç kişi", y: 38 },
  { file: "08959", label: "kahkaha", alt: "Kurabiyelerin arkasında kahkaha atan biri", y: 47 },
  { file: "09402", label: "röportaj", alt: "Sahne önünde gülerek röportaj veren iki kişi", y: 53 },
  { file: "09407", label: "masa", alt: "Bahçede bir masada gülüşen üç kişi", y: 47 },
  { file: "09453", label: "notcookies", alt: "Elinde fırın eldiveniyle gülümseyen biri", y: 26 },
];
const crowds: Photo[] = [
  { file: "08922", label: "bahçe", alt: "Bahçede masa etrafında oturan katılımcılar", y: 47 },
  { file: "08951", label: "tanışma", alt: "Bahçede sohbet eden kalabalık bir grup", y: 53 },
  { file: "08992", label: "salon", alt: "Salonu dolduran dinleyiciler", y: 75 },
  {
    file: "09394",
    label: "networking",
    alt: "Salonda ayakta ve oturarak sohbet eden kalabalık",
    y: 80,
  },
];

const shuffled = <T>(list: T[]) =>
  list
    .map((item) => ({ item, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);

/** Five photos for one visit: a smile first, then two more smiles and two crowds, mixed. */
export function pickEventPhotos() {
  const [first, ...rest] = shuffled(smiles);
  return [first, ...shuffled([...rest.slice(0, 2), ...shuffled(crowds).slice(0, 2)])];
}

/** The same five every time, for search engines and link previews. */
export const fixedEventPhotos = [...smiles.slice(1, 4), ...crowds.slice(1, 3)];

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
