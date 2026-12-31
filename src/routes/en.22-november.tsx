import { eventStats } from "@/lib/event-stats";
import {createFileRoute} from "@tanstack/react-router";
import {PastEventPage} from "@/components/PastEventPage";
export const Route=createFileRoute("/en/22-november")({head:()=>({meta:[{title:"22 November notwork Stage · Past event"}]}),component:()=> <PastEventPage stats={eventStats["2026-11-22"]} english title="notwork stage" date="22 November 2026" venue="Rene Lokal · İzmir" eventId="22-kasim-2026"/>});
