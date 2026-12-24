export type MerchProduct = {
  id: string;
  name: string;
  short: string;
  text: string;
  tone: "lilac" | "sand" | "mint";
  /** `zoom` crops a shared photo to the product. */
  photos: { n: number; alt: string; zoom?: "key" }[];
  details: string[];
  sizes?: string[];
};

export const merch: MerchProduct[] = [
  {
    id: "tisort",
    name: "tişört",
    short: "Önünde küçük, sırtında büyük notwork baskısı var.",
    text: "Gecelerde ekibin giydiği tişört. Önünde küçük notwork yazısı, sırtında çizimlerle dolu büyük baskı var.",
    tone: "lilac",
    photos: [
      { n: 11, alt: "Masaya serilmiş, sırtı notwork baskılı beyaz tişört" },
      { n: 1, alt: "Tişörtün önündeki küçük notwork baskısı" },
      { n: 9, alt: "Etkinlikte notwork tişörtü giyen biri, arkadan" },
      { n: 18, alt: "notwork tişörtü giyen biri sohbet ediyor" },
    ],
    details: ["Beyaz", "Önde küçük baskı", "Sırtta büyük baskı", "Rahat kesim"],
    sizes: ["S", "M", "L", "XL"],
  },
  {
    id: "sticker-seti",
    name: "sticker + anahtarlık",
    short: "notwork çizimleri ve anahtarlık bir arada.",
    text: "Kedi, kahve, kırık kalp ve diğer notwork çizimleri. Yanında mavi notwork anahtarlığı ile gelir.",
    tone: "sand",
    photos: [
      { n: 12, alt: "notwork sticker sayfaları ve anahtarlık" },
      { n: 10, alt: "Yaka kartında notwork çizimleri" },
    ],
    details: ["Sticker sayfası", "notwork anahtarlık"],
  },
  {
    id: "anahtarlik",
    name: "anahtarlık",
    short: "Çantana ya da anahtarına tak.",
    text: "Mavi çizgili notwork yazısı, metal zinciriyle. Çantana, anahtarına ya da kartlığına takabilirsin.",
    tone: "mint",
    photos: [
      { n: 12, alt: "Mavi notwork anahtarlık", zoom: "key" },
      { n: 11, alt: "Etkinlik masasında asılı anahtarlıklar" },
    ],
    details: ["notwork yazısı", "Metal zincir"],
  },
];
