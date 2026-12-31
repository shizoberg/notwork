/** Recordings on youtube.com/@notwork-ntw, from the playlist of each night.
    The cover of a video is public/events/video/<id>.jpg. */
export type EventVideo = { id: string; title: string; length: string };

const videos = (...rows: [id: string, title: string, length: string][]): EventVideo[] =>
  rows.map(([id, title, length]) => ({ id, title, length }));

export const eventVideos: Record<string, EventVideo[]> = {
  "22-kasim-2026": videos(
    ["a8U8QXPBhCA", "Etkinlik açılışı: notwork’ü neden kurduk?", "33:56"],
    ["DEs8GqTHxBk", "İrem, şirketim battı, ailemin yanına döndüm", "28:21"],
    ["Lfj3TqW9864", "Dr. Pelin Taşdemir, bir estetik hekimi ne zaman hayır der?", "24:01"],
    ["hK330ESCQSQ", "notvlog 2: Etkinliğe geldim, iş buldum", "23:54"],
  ),
  "11-ekim-2026": videos(
    ["rv1pqghg_C0", "Etkinlik açılışı: notwork’ü niye kurduk?", "20:12"],
    ["uTVwKxf-22Q", "Cihan Hatipoğlu, 40 yaşında nihayet kendim gibi oldum", "22:08"],
    ["VQf3Q25JP-4", "Burak, tıp okudum, bankacı oldum, şirketim battı", "25:34"],
    ["9PrEq7WyjqQ", "notvlog 1: Kurabiyelerimizi yediler", "24:27"],
  ),
  "21-agustos-2026": videos(
    ["LrnbfuAn4b0", "Etkinlik açılışı", "7:59"],
    ["2fNU383Lwx4", "WordCloud", "16:40"],
    ["JzaS89KUgmg", "Erdem, Dışarıda Top Oynamadım Bana Bir Bilgisayar Alındı", "14:01"],
    ["yISdxKX2wm0", "Nazlı, Önce Kendine Gel", "23:05"],
    ["P-dF2Ri57a4", "Müge, Full Paket Almışım Meğer!", "21:25"],
    ["8wLF4v1uWiY", "Celina, Eyvah Altıma Kaçırdım", "8:32"],
  ),
  "14-temmuz-2026": videos(
    ["ZD9pfOflUfw", "Etkinlik açılışı", "25:35"],
    ["8EksYCNGKww", "Şahika, Sevmediğimizden Değil, Konuşamadığımızdan", "16:29"],
    ["uC1naKGm3Dw", "Tülay, Yapay Zeka Yok Artık Dedi", "12:54"],
    ["BFpQX_waBtc", "Caner, Arada Kaldım", "19:00"],
    ["JQVNxhs-0Pw", "Seda, “Çıkış”", "14:08"],
  ),
  "10-nisan": videos(
    ["hpQrfdGdbD0", "Etkinlik açılışı", "29:23"],
    ["zmwUo2PTU9M", "Başak, Benim Gözümde Öylelerdi", "21:16"],
    ["wP5wMoP8fiM", "Anıl, Başarma Direnci", "19:02"],
    ["11Sh_DL7-Gs", "Melisa, Be Kim Oluyorum da Ben Olamıyorum", "12:06"],
  ),
  "8-mart": videos(
    ["KYjy3Puu0oI", "Etkinlik açılışı", "25:20"],
    ["J9A4OvvEjBg", "Berk, Başarısız İlişki Hayatım", "14:48"],
    ["Ptmh_CPdV7A", "Aslı, Olduramadım", "12:59"],
    ["50xOoMPX3nU", "Çağatay, Ahkam Kesen Adam", "25:50"],
    ["YBSsN8jsUUM", "Bilgin, Boşa Kürek Çeken Adam", "5:01"],
    ["jF6sCIMEkuw", "Ceren, İronik", "8:06"],
    ["KLb_ERn4VEs", "Özgecan, Sız’lanma Manifestosu", "11:20"],
  ),
  "16-ocak": videos(
    ["QBRDAKouLaQ", "Etkinlik açılışı", "17:31"],
    ["qKss7xKqA_I", "Ayselin, Hesapsız ama Kitaplı", "8:13"],
    ["QTzpnXVCqys", "Sinem, 1,5 Yılda Nasıl 3 Yıl Geriye Gittim", "7:28"],
    ["hL49O5wDwc8", "Oğuz, İyi Pazarlamacıyım, Ortak Seçimi Konusunda Berbatım", "10:17"],
    ["FR7My-3ZM3w", "Hilal, İyi Niyetli notwork Vakası", "10:13"],
    ["zuOa6VBai0k", "Özgecan, Çaylak", "15:37"],
    ["zc3hUaLi-PM", "Burçin, Başarısızlığı Kabul Etmek", "8:26"],
    ["ztnk47NSB1Y", "Berk, Ben Salak mıyım?", "7:19"],
  ),
  "8-aralik": videos(
    ["HHojqXCbcxA", "Etkinlik açılışı", "17:19"],
    ["vsF_0l_nAss", "Simay, Sıkıcı Bilgiler", "9:20"],
    ["griLiJKBN1A", "Emirhan, Small Girişimcilik Deneyimlerim", "3:34"],
    ["uvTP_j3o76c", "Sena, Vasıfsız", "8:53"],
    ["-prGQ3JgMz4", "Uğur, Başarısızlık Hikayesi", "17:59"],
    ["ORG-y2ebo8E", "Bilgin, Stand-up Denemesi", "11:53"],
    ["zoP3ZsgPiUE", "Berk, Bir İçeceğin Hikayesi", "8:29"],
    ["J2aQlnLjOWw", "Engin, Başar(ama)ma", "10:05"],
    ["DOsgGD-KRv4", "Ayselin, Merhaba Ben Ayselin", "7:51"],
    ["YHIUY1fnOaM", "Özgecan, Başarı Baskısı", "11:52"],
    ["OSWEYStXqb4", "Armağan, Dene(me)", "3:21"],
    ["pbzGg3Qbp3E", "Etkinlik kapanamayışı", "18:23"],
  ),
};
