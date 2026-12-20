// Demo merch catalogue. Prices are not set yet; orders go by e-mail.
export type Merch = { id: string; name: string; short: string; text: string; images: string[]; sizes?: string[]; details: string[] };
export const merch: Merch[] = [
  { id: "sticker-pack", name: "Sticker pack", short: "notwork sticker seti", images: ["/community/12.jpg", "/community/16.jpg"],
    text: "Etkinliklerde dağıttığımız notwork sticker'ları tek pakette. Laptopa, telefona, mataraya.", details: ["Karışık tasarımlar", "Suya dayanıklı baskı"] },
  { id: "anahtarlik", name: "Anahtarlık", short: "notwork anahtarlık", images: ["/community/12.jpg", "/community/16.jpg"],
    text: "notwork logolu anahtarlık. Etkinlik gecelerinin küçük bir hatırası.", details: ["Tek beden", "notwork logosu"] },
  { id: "tisort", name: "Tişört", short: "NOT WORK baskılı tişört", images: ["/community/3.jpg", "/community/18.jpg", "/community/20.jpg"], sizes: ["S", "M", "L", "XL"],
    text: "Etkinliklerde ekibin giydiği NOT WORK baskılı tişört.", details: ["Beyaz, pamuklu", "Ön ve arka baskı"] },
  { id: "hoodie", name: "Hoodie", short: "notwork hoodie", images: ["/community/18.jpg", "/community/3.jpg"], sizes: ["S", "M", "L", "XL"],
    text: "Kış gecelerine notwork hoodie.", details: ["Kapüşonlu", "notwork baskı"] },
];
