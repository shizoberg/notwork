import { createFileRoute } from '@tanstack/react-router';
import type { EventProductConfig } from '@/components/EventProductPage';
import { PastEventPage } from '@/components/PastEventPage';
import { communityPhotos } from '@/lib/community-photos';
import { UsersRound, Mic2, MessagesSquare } from 'lucide-react';
import { nightBreadcrumb } from "@/lib/networking-pages";
import { createSeo } from '@/lib/seo';
import { nightSummary } from "@/lib/event-catalog";
import { eventConfig as sahne } from './22-kasim';

export const eventConfig: EventProductConfig = {
  ...sahne,
  trackingId: 'notwork-sahne-2026-12-14-ankara',
  trackingName: 'notwork sahne · Ankara',
  imageSubtitle: '14 aralık · 13.30 · atılım üniversitesi · ankara',
  date: '14 Aralık 2026', day: 'Pazartesi', time: '13.30–15.30', timeDetail: 'Başlangıç',
  venue: 'Atılım Üniversitesi', city: 'Ankara', venueAddress: undefined, venueUrl: undefined,
  titleSubtitle: 'social networking event',
  description: 'Ankara’da başarısızlık hikâyeleri ve gerçek bağlantılar. Atılım Üniversitesi’nde notwork sahne deneyimi.',
  descriptionContent: <><strong className="font-semibold text-foreground">Başarısızlık hikâyeleri ve networking.</strong> Atılım Üniversitesi’nde gerçek deneyimleri dinle, yeni insanlarla tanış. <strong className="font-semibold text-foreground">Katılım biletle değil, başvuru ile alınacak.</strong></>,
  tickets: [], ticketGift: undefined, ticketUrl: undefined,
  application: { notice: 'Başvurular yakında açılacak. Katılım başvuru ile alınacaktır; başvuru bağlantısı bu sayfada paylaşılacak.' },
  capacityLabel: 'Başvuru ile katılım',
  gallery: sahne.gallery.filter(item => item.label !== 'mekân' && item.label !== 'akış').map(item => ({...item, title: undefined, subtitle: undefined, hideSubtitle: true, alt: 'Önceki notwork etkinliklerinden ' + item.label})),
  communityEyebrow: 'Etkinlikten fazlası',
  flowLayoutClass: 'lg:grid-cols-2 xl:grid-cols-4',
  flowEyebrow: 'Taslak etkinlik akışı',
  flowTitleLines: ['notwork akış'],
  flowDescription: 'Programın 13.30–15.30 arasında, en fazla iki saat sürmesi planlanıyor. Konuşmacı sıralaması ve ayrıntılı akış değişiklik gösterebilir.',
  flow: [
    { time: '13.30–14.00', duration: 'Açılış', product: 'Nodes · icebreaker', title: 'Tanışarak başlıyoruz.', description: 'Katılımcıların yerleşmesi, notwork kurucularının sunumu ve Nodes üzerinden interaktif icebreaker etkinliği.', icon: UsersRound, accent: 'bg-[#bfeaf0] text-[#173e4c]' },
    { time: '14.00', duration: 'Konuşma ve sunum', product: 'Sahne', title: 'Ezgi Uluç', description: 'Ezgi Uluç’un konuşması ve sunumu.', icon: Mic2, accent: 'bg-[#f4c8dd] text-[#63304b]' },
    { time: '14.30', duration: 'Karşılıklı sohbet', product: 'Deneyim paylaşımı', title: 'Erhan Eren & Tuğra Barış Aşkın', description: 'Birlikte sahne alarak deneyimlerini karşılıklı sohbet ve paslaşma formatında paylaşırlar.', icon: MessagesSquare, accent: 'bg-[#d8c6ff] text-[#483561]' },
    { time: '15.00', duration: 'Konuşma', product: 'Sahne', title: 'Hilal Gedik', description: 'Hilal Gedik’in konuşması. Programın 15.30 dolaylarında tamamlanması planlanıyor.', icon: Mic2, accent: 'bg-[#ffdf95] text-[#6d5425]' },
  ],
};
export const Route = createFileRoute('/14-aralik')({
  head: () => createSeo({title:'14 Aralık notwork sahne | Ankara Networking Etkinliği',description:'14 Aralık 2026 Ankara buluşması: Atılım Üniversitesi’nde başarısızlık hikâyeleri ve networking. notwork gecelerinden fotoğraflar ve topluluk bağlantıları.',path:'/14-aralik',breadcrumb: nightBreadcrumb("Ankara", 'notwork sahne · 14 Aralık 2026', '/14-aralik'),type:'article'}),
  component: () => <PastEventPage summary={nightSummary("/14-aralik")} title="notwork sahne" date="14 Aralık 2026" venue="Atılım Üniversitesi · Ankara" photos={communityPhotos} whatsappUrl="https://chat.whatsapp.com/CT7X148PDrXLOvcU6BDgVD" />,
});
