import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/24-ocak")({beforeLoad:()=>{throw redirect({href:"/23-ocak",statusCode:301})}});
