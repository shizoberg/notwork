// Demo data for the new-design event pages. Photos and videos come from the site's existing media.
export type DemoEvent = {
  id: string; date: string; year: string; long: string; name: string; kind: string;
  venue: string; city: string; maps: string; cover: string; photos: string[]; video?: string; videoPoster?: string;
  text: string; live: string;
};

export const demoEvents: DemoEvent[] = [
 {
  "id": "19-aralik",
  "date": "19 ARA",
  "year": "2026",
  "long": "19 Aralık 2026",
  "name": "notwork fast",
  "kind": "FAST",
  "venue": "Sosyal Sahne",
  "city": "İzmir",
  "maps": "Sosyal Sahne Bornova İzmir",
  "cover": "/community/17.jpg",
  "photos": [
   "/community/17.jpg",
   "/community/1.jpg",
   "/community/2.jpg",
   "/community/3.jpg",
   "/community/4.jpg",
   "/community/4.jpg"
  ],
  "text": "Match, Five ve DJ ile hızlı networking. 84 kişi, 130 Match grubu, 14 Five takımı; 390 farklı ikili tanıştı.",
  "live": "/19-aralik"
 },
 {
  "id": "14-aralik",
  "date": "14 ARA",
  "year": "2026",
  "long": "14 Aralık 2026",
  "name": "notwork sahne",
  "kind": "SAHNE",
  "venue": "Atılım Üniversitesi",
  "city": "Ankara",
  "maps": "Atılım Üniversitesi Ankara",
  "cover": "/community/4.jpg",
  "photos": [
   "/community/4.jpg",
   "/community/4.jpg",
   "/community/6.jpg",
   "/community/7.jpg",
   "/community/9.jpg",
   "/community/10.jpg"
  ],
  "text": "Ankara'daki ilk notwork sahne: başarısızlık hikayeleri ve networking.",
  "live": "/14-aralik"
 },
 {
  "id": "22-kasim",
  "date": "22 KAS",
  "year": "2026",
  "long": "22 Kasım 2026",
  "name": "notwork sahne",
  "kind": "SAHNE",
  "venue": "Rene Lokal",
  "city": "İzmir",
  "maps": "Rene Lokal Bornova İzmir",
  "cover": "/community/14.jpg",
  "photos": [
   "/community/14.jpg",
   "/community/7.jpg",
   "/community/9.jpg",
   "/community/10.jpg",
   "/community/11.jpg",
   "/community/12.jpg"
  ],
  "text": "Başarısızlık hikayeleri, interaktif WordCloud ve notwork match ile networking.",
  "live": "/22-kasim"
 },
 {
  "id": "11-ekim",
  "date": "11 EKİ",
  "year": "2026",
  "long": "11 Ekim 2026",
  "name": "notwork sahne",
  "kind": "SAHNE",
  "venue": "Rene Lokal",
  "city": "İzmir",
  "maps": "Rene Lokal Bornova İzmir",
  "cover": "/community/8.jpg",
  "photos": [
   "/community/8.jpg",
   "/community/11.jpg",
   "/community/12.jpg",
   "/community/13.jpg",
   "/community/14.jpg",
   "/community/15.jpg"
  ],
  "text": "Dört ilham veren başarısızlık hikayesi, canlı WordCloud ve iki networking arasında match deneyimi.",
  "live": "/11-ekim"
 },
 {
  "id": "9-ekim",
  "date": "09 EKİ",
  "year": "2026",
  "long": "9 Ekim 2026",
  "name": "notwork",
  "kind": "NOTWORK",
  "venue": "Rene Lokal",
  "city": "İzmir",
  "maps": "Rene Lokal Bornova İzmir",
  "cover": "/events/9-ekim/classic-son-video-poster.jpg",
  "photos": [
   "/events/9-ekim/classic-son-video-poster.jpg",
   "/community/14.jpg",
   "/community/15.jpg",
   "/community/16.jpg",
   "/community/17.jpg",
   "/community/18.jpg"
  ],
  "text": "Sohbet, hikayeler ve yeni bağlantılarla bir notwork gecesi.",
  "live": "/9-ekim",
  "video": "/events/9-ekim/classic-son-video.mp4",
  "videoPoster": "/events/9-ekim/classic-son-video-poster.jpg"
 },
 {
  "id": "17-eylul",
  "date": "17 EYL",
  "year": "2026",
  "long": "17 Eylül 2026",
  "name": "notwork fast",
  "kind": "FAST",
  "venue": "Köşk Alsancak",
  "city": "İzmir",
  "maps": "Köşk Alsancak İzmir",
  "cover": "/events/17-eylul/alsancak-kosk-poster.jpg",
  "photos": [
   "/events/17-eylul/alsancak-kosk-poster.jpg",
   "/community/17.jpg",
   "/community/18.jpg",
   "/community/19.jpg",
   "/community/20.jpg",
   "/community/22.jpg"
  ],
  "text": "Match, Five ve DJ deneyimini aynı akışta birleştiren yeni nesil notwork gecesi.",
  "live": "/17-eylul",
  "video": "/events/17-eylul/alsancak-kosk.mp4",
  "videoPoster": "/events/17-eylul/alsancak-kosk-poster.jpg"
 },
 {
  "id": "21-agustos",
  "date": "21 AĞU",
  "year": "2026",
  "long": "21 Ağustos 2026",
  "name": "notwork",
  "kind": "NOTWORK",
  "venue": "House of Rene Lokal",
  "city": "İzmir",
  "maps": "House of Rene Lokal Bornova İzmir",
  "cover": "/community/25.jpg",
  "photos": [
   "/community/25.jpg",
   "/community/20.jpg",
   "/community/22.jpg",
   "/community/23.jpg",
   "/community/26.jpg",
   "/community/27.jpg"
  ],
  "text": "Match, WordCloud, röportajlar ve etkinlik sonrası networking akışıyla büyüyen notwork gecesi.",
  "live": "/21agustos",
  "video": "/interviews/21-agustos-roportaj-1.mp4"
 },
 {
  "id": "14-temmuz",
  "date": "14 TEM",
  "year": "2026",
  "long": "14 Temmuz 2026",
  "name": "notwork",
  "kind": "NOTWORK",
  "venue": "Mahal Bomonti",
  "city": "İzmir",
  "maps": "Mahal Bomonti İzmir",
  "cover": "/community/26.jpg",
  "photos": [
   "/community/26.jpg",
   "/community/25.jpg",
   "/community/27.jpg",
   "/community/1.jpg",
   "/community/2.jpg",
   "/community/3.jpg"
  ],
  "text": "İnteraktif sahne, 4 sunucu, networking ve topluluk ağıyla ilerleyen özel notwork gecesi.",
  "live": "/14temmuz"
 },
 {
  "id": "22-mayis",
  "date": "22 MAY",
  "year": "2026",
  "long": "22 Mayıs 2026",
  "name": "notwork",
  "kind": "NOTWORK",
  "venue": "İstinyeArt",
  "city": "İzmir",
  "maps": "İstinyeArt İzmir",
  "cover": "/community/14.jpg",
  "photos": [
   "/community/14.jpg",
   "/community/1.jpg",
   "/community/2.jpg",
   "/community/3.jpg",
   "/community/4.jpg",
   "/community/4.jpg"
  ],
  "text": "Kariyer ve üretim süreçlerinde olduramadıklarımızı, sonra kurulan yeni yolları konuştuğumuz samimi gece.",
  "live": ""
 },
 {
  "id": "10-nisan",
  "date": "10 NİS",
  "year": "2026",
  "long": "10 Nisan 2026",
  "name": "notwork",
  "kind": "NOTWORK",
  "venue": "İstinyeArt",
  "city": "İzmir",
  "maps": "İstinyeArt İzmir",
  "cover": "/community/27.jpg",
  "photos": [
   "/community/27.jpg",
   "/community/4.jpg",
   "/community/4.jpg",
   "/community/6.jpg",
   "/community/7.jpg",
   "/community/9.jpg"
  ],
  "text": "İletişim, iş birlikleri ve yeni başlangıçlar üzerine hatalardan öğrenilenleri sahneye taşıyan akşam.",
  "live": ""
 },
 {
  "id": "8-mart",
  "date": "08 MAR",
  "year": "2026",
  "long": "8 Mart 2026",
  "name": "notwork",
  "kind": "NOTWORK",
  "venue": "İstinyeArt",
  "city": "İzmir",
  "maps": "İstinyeArt İzmir",
  "cover": "/community/13.jpg",
  "photos": [
   "/community/13.jpg",
   "/community/7.jpg",
   "/community/9.jpg",
   "/community/10.jpg",
   "/community/11.jpg",
   "/community/12.jpg"
  ],
  "text": "Farklı hayat deneyimlerinden gelen cesaret, kırılma noktaları ve yeniden başlama hikayeleri.",
  "live": ""
 },
 {
  "id": "10-subat",
  "date": "10 ŞUB",
  "year": "2026",
  "long": "10 Şubat 2026",
  "name": "notwork",
  "kind": "NOTWORK",
  "venue": "İstinyeArt",
  "city": "İzmir",
  "maps": "İstinyeArt İzmir",
  "cover": "/community/23.jpg",
  "photos": [
   "/community/23.jpg",
   "/community/11.jpg",
   "/community/12.jpg",
   "/community/13.jpg",
   "/community/14.jpg",
   "/community/15.jpg"
  ],
  "text": "Yanlış kararlar, yarım kalan işler ve onları dönüştüren derslerin konuşulduğu kış buluşması.",
  "live": ""
 },
 {
  "id": "16-ocak",
  "date": "16 OCA",
  "year": "2026",
  "long": "16 Ocak 2026",
  "name": "notwork",
  "kind": "NOTWORK",
  "venue": "İstinyeArt",
  "city": "İzmir",
  "maps": "İstinyeArt İzmir",
  "cover": "/community/20.jpg",
  "photos": [
   "/community/20.jpg",
   "/community/14.jpg",
   "/community/15.jpg",
   "/community/16.jpg",
   "/community/17.jpg",
   "/community/18.jpg"
  ],
  "text": "Planların tutmadığı, yolların değiştiği ve buna rağmen yeni kapıların açıldığı hikayeler.",
  "live": ""
 },
 {
  "id": "8-aralik",
  "date": "08 ARA",
  "year": "2025",
  "long": "8 Aralık 2025",
  "name": "notwork",
  "kind": "NOTWORK",
  "venue": "İstinyeArt",
  "city": "İzmir",
  "maps": "İstinyeArt İzmir",
  "cover": "/community/8.jpg",
  "photos": [
   "/community/8.jpg",
   "/community/17.jpg",
   "/community/18.jpg",
   "/community/19.jpg",
   "/community/20.jpg",
   "/community/22.jpg"
  ],
  "text": "notwork ruhunu taşıyan ilk buluşmalardan biri; başarısızlık hikayeleriyle tanışmayı kolaylaştıran sıcak akşam.",
  "live": ""
 }
];

export const mapsEmbed = (q: string, z = 14) => `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=${z}&output=embed`;
export const mapsLink = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

// Upcoming events (demo). İzmir: 850₺ with a beer (or coffee); pair ticket 200₺ off.
export type Upcoming = {
  id: string; date: string; day: string; long: string; name: string; kind: string; city: string;
  venue: string; maps: string; cover: string; time: string; media: string[]; ticker: string[];
  tickets: { id: string; name: string; price: string; note: string; perks: string[] }[];
};
export const upcomingEvents: Upcoming[] = [
  {
    id: "17-ocak-izmir", date: "17 OCA", day: "Pazar", long: "17 Ocak 2027", name: "notwork sahne", kind: "SAHNE", city: "İzmir",
    venue: "Sosyal Sahne", maps: "Sosyal Sahne Bornova İzmir", cover: "/community/14.jpg", time: "20.00",
    media: ["/events/9-ekim/classic-son-video.mp4", "/community/14.jpg", "/events/9-ekim/rene-lokal-1.mp4", "/community/1.jpg", "/community/10.jpg", "/events/9-ekim/rene-lokal-2.mp4", "/community/13.jpg"],
    ticker: ["BİRA DAHİL", "BİRA İÇMEYENE KAHVE", "ÇİFT BİLET 1.500₺", "17 OCAK · SOSYAL SAHNE", "SAHNE", "MATCH"],
    tickets: [
      { id: "tek", name: "Tek kişilik", price: "850₺", note: "Bira dahil · bira içmeyenlere kahve", perks: ["Etkinliğe giriş", "1 bira ya da kahve", "Match ile eşleşme"] },
      { id: "cift", name: "Çift kişilik", price: "1.500₺", note: "2 kişi · 200₺ indirimli", perks: ["2 kişi giriş", "2 bira ya da kahve", "Match ile eşleşme"] },
    ],
  },
  {
    id: "20-ocak-ankara", date: "20 OCA", day: "Çarşamba", long: "20 Ocak 2027", name: "notwork sahne", kind: "SAHNE", city: "Ankara",
    venue: "El Paso Batıkent", maps: "El Paso Batıkent Ankara", cover: "/community/4.jpg", time: "20.00",
    media: ["/community/4.jpg", "/community/22.jpg", "/community/9.jpg", "/community/14.jpg"],
    ticker: ["TEK BİLET 600₺", "ÇİFT BİLET 1.100₺", "20 OCAK · ANKARA", "SAHNE", "MATCH"],
    tickets: [
      { id: "tek", name: "Tek kişilik", price: "600₺", note: "Tek kişi giriş", perks: ["Etkinliğe giriş", "Match ile eşleşme"] },
      { id: "cift", name: "Çift kişilik", price: "1.100₺", note: "2 kişi · 100₺ indirimli", perks: ["2 kişi giriş", "Match ile eşleşme"] },
    ],
  },
];
