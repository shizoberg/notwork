export const decemberExperiences = [
  {
    event: "12-aralik-2026-de", path: "/12-aralik-event", admin: "/notwork-munih",
    stage: "/12-aralik-sahne", notwork: true, title: "notwork Münih", date: "12 Aralık",
    cover: "/brand/notwork-munich-12-december.png",
    schedule: [
      { time: "17:00", label: "Açılış sunumu ve WordCloud · 17.30’a kadar" },
      { time: "17:30", label: "1. konuşmacı · 17.45’e kadar" },
      { time: "17:45", label: "2. konuşmacı · 18.00’e kadar" },
      { time: "18:00", label: "Ara ve Notwork Match · 18.45’e kadar" },
      { time: "18:45", label: "3. konuşmacı · 19.00’a kadar" },
      { time: "19:00", label: "Notwork Match · 20.00’ye kadar" },
    ],
  },
  {
    event: "14-aralik-2026", path: "/14-aralik-event", admin: "/notwork-ankara",
    stage: "/14-aralik-sahne", notwork: true, title: "notwork Ankara", date: "14 Aralık",
    cover: "/brand/notwork-event-cover.png",
    schedule: [
      { time: "13:30", label: "Açılış ve Nodes icebreaker" },
      { time: "14:00", label: "Ezgi Uluç" },
      { time: "14:30", label: "Erhan Eren ve Tuğra Barış Aşkın" },
      { time: "15:00", label: "Hilal Gedik" },
      { time: "15:30", label: "Planlanan bitiş" },
    ],
  },
  {
    event: "19-aralik-2026", path: "/19-aralik-event", admin: "/notwork-izmir",
    stage: "/19-aralik-sahne", five: "/19-aralik-five", tables: "/19-aralik-masalar", notwork: true, title: "notwork fast", date: "19 Aralık",
    cover: "/community/8.jpg",
    schedule: [
      { time: "20:30", label: "Açılış ve Wordcloud" },
      { time: "", label: "Match · tanışma ve networking" },
      { time: "", label: "Five · problem masaları" },
    ],
  },
  {
    event: "19-aralik-ankara-2026", path: "/ankara-19-notwork", admin: "/ankara-19-notwork-admin",
    stage: "/ankara-19-notwork-sahne", results: "/ankara-19-notwork-sonuclar", notwork: true, title: "notwork Ankara · 19 Aralık", date: "19 Aralık",
    cover: "/community/8.jpg",
    schedule: [
      { time: "", label: "Wordcloud · beklentiler ve kimler burada" },
      { time: "", label: "Match · tanışma ve networking" },
      { time: "", label: "Rota · birebir bağlantılar" },
    ],
  },
];

// Events that offer only Match and Rota (no Wordcloud, no Five). Anyone registers on the spot.
export const matchRouteOnlyEvents: string[] = [];
export const isMatchRouteOnlyEvent = (slug: string) => matchRouteOnlyEvents.includes(slug);
export const experienceBySlug = (slug: string) => decemberExperiences.find(item => item.event === slug)!;
