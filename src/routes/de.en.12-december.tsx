import {createFileRoute} from '@tanstack/react-router';
import {EventProductPage} from '@/components/EventProductPage';import {munichTicket} from '@/lib/munich-ticket';
export const Route=createFileRoute('/de/en/12-december')({head:()=>({meta:[{title:'notwork sahne · 12 December · Munich'}]}),component:()=> <EventProductPage config={munichTicket(true)}/>});
