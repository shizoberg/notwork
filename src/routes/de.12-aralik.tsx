import {createFileRoute} from '@tanstack/react-router';
import {EventProductPage} from '@/components/EventProductPage';import {munichTicket} from '@/lib/munich-ticket';
export const Route=createFileRoute('/de/12-aralik')({head:()=>({meta:[{title:'notwork sahne · 12 December · Munich'}]}),component:()=> <EventProductPage config={munichTicket(false)}/>});
