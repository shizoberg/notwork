import {hasLaunchSession} from "./_launch-admin-auth.mjs";
import {getFivePrefix} from "./_five-store.mjs";
import {readAtomicState,atomicState} from "./_atomic-state.mjs";
import {emptyTables} from "../../src/lib/five-table-model.js";
import { createHash, timingSafeEqual } from "node:crypto";
import type { Config, Context } from "@netlify/functions";

import {
  getFiveAdminSnapshot,
  getFiveDatasetInfo,
  getFiveStore,
  resetFiveDemoData,
  seedFiveDemoData,
} from "./_five-store.mjs";
import {
  eventIdentifierFromRequest,
  getEventProductRuntimeContext,
  runWithEventRequestContext,
} from "./_event-product-context.mjs";

const passwordHash = "bffc46786cfaa3b08499a75d77b037dff9a14f362ab183f72e2ea7bcce0454ee";

function validPassword(password: unknown) {
  if (typeof password !== "string") return false;
  const actual = Buffer.from(createHash("sha256").update(password).digest("hex"));
  const expected = Buffer.from(passwordHash);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export default async (request: Request, _context: Context) => {
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });

  try {
    const input = (await request.json()) as {
      id?: string; displayName?: string; discussion?: string;
      password?: string;
      action?: string;
      event?: string;
      eventId?: string;
      eventSlug?: string;
      mode?: "demo" | "live";
    };
    if(input.action==="tableNames"||input.action==="renameTable"){
      const event="19-aralik-2026";
      if(eventIdentifierFromRequest(request,input)!==event||(!validPassword(input.password)&&!await hasLaunchSession(request,event)))return new Response("Yetkisiz erişim",{status:401});
      return await runWithEventRequestContext(event,"five",async()=>{
        const store=getFiveStore(),key=getFivePrefix()+"/tables-v1.json";
        const state=input.action==="tableNames"?await readAtomicState(store,key,emptyTables):await atomicState(store,key,emptyTables,s=>{
          const table=Object.values(s.tables).find(t=>t.id===input.id&&t.phase!=="finished");
          const name=input.displayName?.trim();
          if(!table||!name||name.length>40)throw Error("Masayı ve adını kontrol et.");
          if(input.discussion!==undefined){
            if(typeof input.discussion!=="string"||input.discussion.length>240)throw Error("Masa konusu en fazla 240 karakter olabilir.");
            table.discussion=input.discussion.trim();
          }
          table.displayName=name;
          return s;
        });
        return Response.json(Object.values(state.tables).filter(t=>t.phase!=="finished").map(({id,code,title,displayName,discussion})=>({id,code,title,displayName,discussion})),{headers:{"cache-control":"no-store"}});
      });
    }
    if (!validPassword(input.password)) return new Response("Yetkisiz erişim", { status: 401 });
    const eventIdentifier = eventIdentifierFromRequest(request, input);
    return runWithEventRequestContext(
      eventIdentifier,
      "five",
      async () => {
        const store = getFiveStore();
        const database = getFiveDatasetInfo();
        const runtime = getEventProductRuntimeContext("five");
        if (input.action === "resetDemo") await resetFiveDemoData(store);
        if (
          input.action === "seedDemo" ||
          (input.action !== "resetDemo" &&
            input.action !== "peek" &&
            database.mode === "demo" &&
            runtime?.enabled)
        ) {
          await seedFiveDemoData(store);
        }
        return Response.json(await getFiveAdminSnapshot(store), {
          headers: { "cache-control": "no-store, private" },
        });
      },
      { allowDisabled: true, allowHidden: true, modeOverride: input.mode },
    );
  } catch (error) {
    return new Response(error instanceof Error ? error.message : "ntw.five verisi alınamadı", {
      status: 400,
    });
  }
};

export const config: Config = { path: "/api/admin/event-products/five" };
