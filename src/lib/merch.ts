export type MerchProduct = {
  id: string;
  name: string;
  text: string;
  /** In lira. Without one the shop says that the price comes with the order message. */
  price?: number;
  /** `zoom` crops a shared photo to the product, `view` names the side it shows. */
  photos: { n: number; alt: string; view: string; zoom?: "key" }[];
  details: string[];
  sizes?: string[];
};

export const merch: MerchProduct[] = [
  {
    id: "tisort",
    name: "notwork Baskılı Tişört",
    text: "Gecelerde ekibin giydiği tişört. Önünde küçük notwork yazısı, sırtında çizimlerle dolu büyük baskı var.",
    photos: [
      { n: 11, view: "Arka", alt: "Masaya serilmiş, sırtı notwork baskılı beyaz tişört" },
      { n: 1, view: "Ön", alt: "Tişörtün önündeki küçük notwork baskısı" },
      { n: 9, view: "Üstte", alt: "Etkinlikte notwork tişörtü giyen biri, arkadan" },
      { n: 18, view: "Gecede", alt: "notwork tişörtü giyen biri sohbet ediyor" },
    ],
    details: ["Beyaz", "Önde küçük baskı", "Sırtta büyük baskı", "Rahat kesim"],
    sizes: ["S", "M", "L", "XL"],
  },
  {
    id: "sticker-seti",
    name: "Sticker Paketi ve Anahtarlık",
    price: 200,
    text: "Kedi, kahve, kırık kalp ve diğer notwork çizimleri. Yanında mavi notwork anahtarlığı ile gelir.",
    photos: [
      { n: 12, view: "Set", alt: "notwork sticker sayfaları ve anahtarlık" },
      { n: 10, view: "Kartta", alt: "Yaka kartında notwork çizimleri" },
    ],
    details: ["Sticker sayfası", "notwork anahtarlık"],
  },
  {
    id: "anahtarlik",
    name: "notwork Anahtarlık",
    text: "Mavi çizgili notwork yazısı, metal zinciriyle. Çantana, anahtarına ya da kartlığına takabilirsin.",
    photos: [
      { n: 12, view: "Yakın", alt: "Mavi notwork anahtarlık", zoom: "key" },
      { n: 11, view: "Masada", alt: "Etkinlik masasında asılı anahtarlıklar" },
    ],
    details: ["notwork yazısı", "Metal zincir"],
  },
];

/** Photos from the nights, with the spots (in percent) where a product can be seen. */
export const merchLooks: {
  photo: number;
  alt: string;
  spots: { x: number; y: number; id: string }[];
}[] = [
  {
    photo: 9,
    alt: "Etkinlik masasında notwork tişörtlü biri ve sticker kutusu",
    spots: [
      { x: 24, y: 56, id: "tisort" },
      { x: 88, y: 62, id: "sticker-seti" },
    ],
  },
  {
    photo: 3,
    alt: "Bahçedeki kalabalıkta notwork tişörtü",
    spots: [{ x: 80, y: 48, id: "tisort" }],
  },
  {
    photo: 11,
    alt: "Masada tişört ve anahtarlıklar",
    spots: [
      { x: 68, y: 54, id: "tisort" },
      { x: 14, y: 17, id: "anahtarlik" },
    ],
  },
];
