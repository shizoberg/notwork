import { createFileRoute } from '@tanstack/react-router';
import { EventProductPage, type EventProductConfig } from '@/components/EventProductPage';
import { createSeo } from '@/lib/seo';
import { eventConfig as sahne } from './22-kasim';

export const eventConfig: EventProductConfig = {
  ...sahne,
  trackingId: 'notwork-sahne-2026-12-14-ankara',
  trackingName: 'notwork sahne · Ankara',
  imageSubtitle: '14 aralık · 13.00 · atılım üniversitesi · ankara',
  date: '14 Aralık 2026', day: 'Pazartesi', time: '13.00', timeDetail: 'Başlangıç',
  venue: 'Atılım Üniversitesi', city: 'Ankara', venueAddress: undefined, venueUrl: undefined,
  titleSubtitle: 'social networking event',
  description: 'Ankara’da başarısızlık hikâyeleri ve gerçek bağlantılar. Atılım Üniversitesi’nde notwork sahne deneyimi.',
  descriptionContent: <><strong className="font-semibold text-foreground">Başarısızlık hikâyeleri ve networking.</strong> Atılım Üniversitesi’nde gerçek deneyimleri dinle, yeni insanlarla tanış. <strong className="font-semibold text-foreground">Katılım biletle değil, başvuru ile alınacak.</strong></>,
  tickets: [], ticketGift: undefined, ticketUrl: undefined,
  application: { notice: 'Başvurular yakında açılacak. Katılım başvuru ile alınacaktır; başvuru bağlantısı bu sayfada paylaşılacak.' },
  capacityLabel: 'Başvuru ile katılım',
  gallery: sahne.gallery.filter(item => item.label !== 'mekân').map(item => ({...item, title: undefined, subtitle: undefined, hideSubtitle: true, alt: 'Önceki notwork etkinliklerinden ' + item.label})),
  communityEyebrow: 'Etkinlikten fazlası',
  flow: sahne.flow.map(step => ({...step, time: undefined, title: step.title.replace('Gece gerçek', 'Etkinlik gerçek')})),
};
export const Route = createFileRoute('/14-aralik')({
  head: () => createSeo({title:'14 Aralık notwork Sahne · Atılım Üniversitesi, Ankara',description:'14 Aralık 2026 saat 13.00 · Atılım Üniversitesi, Ankara. Başarısızlık hikâyeleri ve networking. Katılım başvuru ile alınacaktır.',path:'/14-aralik'}),
  component: () => <EventProductPage config={eventConfig}/>,
});
