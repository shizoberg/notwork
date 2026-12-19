import { encounters } from "./_encounters.mjs";
import { eventMatchReport } from "./_event-match-report.mjs";
import { getMatchQuality } from "./_match-quality.mjs";
import { listEvents } from "./_event-registry-store.mjs";
import { getEventReviewStore } from "./_event-review-store.mjs";
import { hasLaunchSession } from "./_launch-admin-auth.mjs";
import { createHash, timingSafeEqual } from "node:crypto";
import { readFile } from "node:fs/promises";
import type { Config, Context } from "@netlify/functions";
import {
  getEventNetworkDatasetInfo,
  createLaunchRecovery,
  retryPendingLoginEmails,
  syncEventNetworkingMembers,
  getMatchLaunchState,
  startMatchLaunch,
  processMatchLaunch,
  getEventNetworkStore,
  getNextMatchGroup,
  listActiveMatchGroups,
  listRegistrations,
  repairParticipantCodes,
  resetDemoEventNetworkDataset,
  seedSampleRegistrations,
  type NetworkAdminInput,
} from "./_event-network-store.mjs";
import {
  eventIdentifierFromRequest,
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
    const input = (await request.json()) as NetworkAdminInput;
    const eventIdentifier = eventIdentifierFromRequest(request, input);
    const scoped = !validPassword(input.password);
    if (scoped && !(await hasLaunchSession(request, eventIdentifier)))
      return new Response("Yetkisiz erişim", { status: 401 });
    if (scoped) {
      if (
        !["encounters", "syncNetworkingMembers", "retryLoginEmails", "loginMailStatus", "recoverParticipant", "matchReport", "matchReportPhoto", "list", "matchOverview", "startMatching", "processMatching", "repairCodes"].includes(
          input.action || "list",
        )
      )
        return new Response("Bu işlem için yetkin yok", { status: 403 });
      input.mode = undefined;
    }
    if (input.action === "matchQuality") {
      const result = await getMatchQuality(getEventNetworkStore(), getEventReviewStore(), await listEvents());
      return Response.json(result, { headers: { "cache-control": "no-store, private" } });
    }
    return await runWithEventRequestContext(
      eventIdentifier,
      "matchlab",
      async () => {
        const store = getEventNetworkStore();
        if (input.action === "matchReport" || input.action === "matchReportPhoto") {
          return Response.json(await eventMatchReport(store, input.datasetId, input.action === "matchReportPhoto" ? input.photoKey : undefined), { headers: { "cache-control": "no-store, private" } });
        }
        if (input.datasetId && input.datasetId !== getEventNetworkDatasetInfo().datasetId)
          return new Response("Veri seti değişti. Sayfayı yenile.", { status: 409 });
        if(input.action==="encounters"){
          const db=getEventNetworkDatasetInfo();
          if(db.eventSlug!=="19-aralik-2026")return new Response("Etkinlik geçersiz",{status:403});
          return encounters(store,db.keyPrefix,input,null);
        }
        if(input.action==="syncNetworkingMembers")return Response.json(await syncEventNetworkingMembers(store),{headers:{"cache-control":"no-store, private"}});
        if (input.action === "retryLoginEmails") return Response.json(await retryPendingLoginEmails(store),{headers:{"cache-control":"no-store, private"}});
        if (input.action === "loginMailStatus") {
          const {mailStore,gmailStatus}=await import("./_gmail.mjs");
          const mail=mailStore();const rows=[];
          for await (const page of mail.list({prefix:"outbox/",paginate:true})) for(const blob of page.blobs){const row=await mail.get(blob.key,{type:"json"}) as {id?:string;status?:string;httpStatus?:number;at?:string;startedAt?:string}|null;if(row?.id?.startsWith("event-login:"))rows.push({status:row.status,httpStatus:row.httpStatus,at:row.at||row.startedAt});}
          const quota=await mail.list({prefix:`quota/${new Date().toISOString().slice(0,10)}/`});
          return Response.json({gmail:await gmailStatus(),dailyUsed:quota.blobs.length,limit:Number(process.env.GMAIL_DAILY_LIMIT)||100,requests:rows},{headers:{"cache-control":"no-store, private"}});
        }
        if (input.action === "recoverParticipant") {
          return Response.json(await createLaunchRecovery(store, input.participantId || ""), { headers: { "cache-control": "no-store, private" } });
        }
        if (input.action === "startMatching" || input.action === "processMatching") {
          if (!eventIdentifier) return new Response("Etkinlik gerekli", { status: 400 });
          const matching =
            input.action === "startMatching"
              ? await startMatchLaunch(store, true)
              : await processMatchLaunch(store);
          return Response.json(
            {
              matching: {
                status: matching.status,
                total: matching.participantIds.length,
                processed: matching.cursor,
              },
            },
            {
              headers: { "cache-control": "no-store, private" },
            },
          );
        }
        if (input.action === "repairCodes") {
          if (!eventIdentifier) return new Response("Etkinlik gerekli", { status: 400 });
          return Response.json(await repairParticipantCodes(store), {
            headers: { "cache-control": "no-store, private" },
          });
        }
        if (input.action === "resetDemo") {
          if (getEventNetworkDatasetInfo().mode !== "demo")
            return new Response("Yalnızca demo verisi sıfırlanabilir", { status: 400 });
          await resetDemoEventNetworkDataset(store);
        }
        if (input.action === "seedSamples") {
          if (getEventNetworkDatasetInfo().mode !== "demo")
            return new Response("Sanal veri yalnızca demo alanına yazılabilir", { status: 400 });
          const samples = JSON.parse(
            await readFile(
              new URL("../data/21-agustos-network-sample.json", import.meta.url),
              "utf8",
            ),
          );
          await resetDemoEventNetworkDataset(store);
          const seeded = await seedSampleRegistrations(store, samples);
          for (const registration of seeded) {
            if (registration.accessToken) await getNextMatchGroup(store, registration.accessToken);
          }
        }
        const registrations = await listRegistrations(store);
        const matching = await getMatchLaunchState(store);
        return Response.json(
          {
            ...(input.action === "matchOverview"
              ? {
                  registeredCount: registrations.filter(
                    (row) => row.participant.status === "registered",
                  ).length,
                }
              : { registrations }),
            matching: {
              status: matching.status,
              total: matching.participantIds.length,
              processed: matching.cursor,
            },
            groups: await listActiveMatchGroups(store, registrations),
            database: getEventNetworkDatasetInfo(),
          },
          { headers: { "cache-control": "no-store, private" } },
        );
      },
      { allowDisabled: true, allowHidden: true, modeOverride: input.mode },
    );
  } catch {
    return new Response("Kayıtlar alınamadı", { status: 500 });
  }
};

export const config: Config = {
  path: ["/api/admin/events/21-agustos/network", "/api/admin/event-products/network"],
};
