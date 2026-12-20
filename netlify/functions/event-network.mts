import { launchTelegramLink,getActiveMatch} from "./_event-network-store.mjs";
import { encounters } from "./_encounters.mjs";
import { rankNetworkRoute } from "../../src/lib/network-route.ts";
import { selectEvent } from "../../src/lib/select-event.js";
import { isExperienceEvent } from "./_event-experience.mjs";
import type { Config, Context } from "@netlify/functions";
import { readFile } from "node:fs/promises";
import {
  clean,
  advanceAutomaticMatchLaunch,
  automaticMatchThreshold,
  saveLaunchGroupSelfie,
  launchSpacePeople,
  routeDirectMessages,
  launchProfilePhoto,
  editLaunchProfile,
  completeLaunchSignIn,
  requestLaunchSignIn,
  launchEmailSignIn,
  normalizeEmail,
  hashToken,
  launchIntroductionReason,
  eventChat,
  completeActiveMatchByToken,
  rateActiveMatch,
  getEventNetworkDatasetInfo,
  getEventNetworkStore,
  getNextMatchGroup,
  getRegistrationByToken,
  getSelectReturnCode,
  recoverSelectRegistration,
  registerNetworkProfile,
  rotateActiveMatchByToken,
  resumeNetworkProfile,
  resetDemoEventNetworkDataset,
  seedSampleRegistrations,
  updatePresenceByToken,
  type NetworkInput,
} from "./_event-network-store.mjs";
import {
  eventIdentifierFromRequest,
  runWithEventRequestContext,
} from "./_event-product-context.mjs";
import {
  activateEventAttendeeMember,
  getMemberProfileBySession,
} from "./_member-profile-store.mjs";

const memberSessionCookieName = "notwork_profile_session";

function json(data: unknown, init?: ResponseInit) {
  return Response.json(data, {
    ...init,
    headers: { "cache-control": "no-store", ...(init?.headers || {}) },
  });
}

function isLocalRequest(request: Request) {
  const url = new URL(request.url);
  return (
    url.hostname === "localhost" ||
    url.hostname === "127.0.0.1" ||
    process.env.NETLIFY_DEV === "true"
  );
}

function isDemoSeedAllowed(request: Request) {
  return isLocalRequest(request) || process.env.DISABLE_EVENT_DEMO_SEED !== "true";
}

function readMemberSessionCookie(request: Request) {
  const cookie = request.headers.get("cookie") || "";
  const row = cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${memberSessionCookieName}=`));
  return row ? decodeURIComponent(row.slice(memberSessionCookieName.length + 1)) : "";
}

function validOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return !origin || origin === new URL(request.url).origin;
}

async function readSampleData() {
  const fileUrl = new URL("../data/21-agustos-network-sample.json", import.meta.url);
  return JSON.parse(await readFile(fileUrl, "utf8")) as Array<{
    firstName: string;
    lastName: string;
    email: string;
    offers: string[];
    needs: string;
    needTag: string;
  }>;
}

export default async (request: Request, _context: Context) => {
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
  if (!validOrigin(request)) return new Response("Geçersiz istek kaynağı", { status: 403 });
  if (Number(request.headers.get("content-length") || 0) > 1_400_000) {
    return new Response("Payload too large", { status: 413 });
  }

  try {
    const input = (await request.json()) as NetworkInput;
    const eventIdentifier = eventIdentifierFromRequest(request, input);
    const selectEntry = [selectEvent.slug, "evt_12_aralik_2026_select"].some(id => id === eventIdentifier);
    if (selectEntry && !["launchGuest", "launchDeviceResume", "launchProfile", "launchProfileUpdate", "people", "selectReturnCode", "selectRecover"].includes(clean(input.action, 30)))
      return new Response("Select etkinliğinde yalnızca Five kullanılabilir.", { status: 403 });
    return await runWithEventRequestContext(eventIdentifier, "matchlab", async () => {
      const database = getEventNetworkDatasetInfo();
      if (input.datasetId && input.datasetId !== database.datasetId)
        return new Response("Veri seti değişti. Sayfayı yenile.", { status: 409 });
      const launchDemo = isExperienceEvent(database.eventSlug) && database.mode === "demo";
      const launchOnly =
        launchDemo ||
        (isExperienceEvent(database.eventSlug) &&
          database.datasetId &&
          !database.datasetId.startsWith("legacy-"));
      const action = clean(input.action, 30);
      const cookieName = `launch_device_${database.eventSlug}`;
      const secureCookie = isLocalRequest(request) ? "" : "; Secure";
      const deviceCookie = (token: string) =>
        `${cookieName}=${token}; Path=/api/event-products/network; HttpOnly; SameSite=Lax; Max-Age=604800${secureCookie}`;

      const store = getEventNetworkStore();
      // Matching/chat authenticate with the event token; only registration/resume need the profile cookie.
      const memberSession =
        action === "register" || action === "resume"
          ? await getMemberProfileBySession(readMemberSessionCookie(request))
          : null;

      if (selectEntry && action === "selectReturnCode") {
        const code = await getSelectReturnCode(store, clean(input.accessToken, 100));
        return code ? json({ code }) : new Response("Etkinlik oturumu gerekli", { status: 401 });
      }
      if (selectEntry && action === "selectRecover") {
        const code = clean((input as NetworkInput & { returnCode?: string }).returnCode, 100);
        const registration = await recoverSelectRegistration(store, clean(input.firstName, 100), code, _context.ip || "unknown");
        return registration
          ? json(registration, { headers: { "Set-Cookie": deviceCookie(registration.accessToken) } })
          : new Response("Ad soyad veya dönüş kodu eşleşmedi.", { status: 401 });
      }

      if (action === "launchDeviceResume") {
        if (!selectEntry && !isExperienceEvent(database.eventSlug)) return new Response("Geçersiz etkinlik", { status: 403 });
        const cookies = (request.headers.get("cookie") || "").split(";").map(part => part.trim());
        const cookieToken = [cookieName, "launch_device"].map(name =>
          cookies.find(part => part.startsWith(name + "="))?.slice(name.length + 1),
        ).filter(value => value && /^[a-f0-9-]{36}$/.test(value));
        const restoreFromCode = selectEntry && (input as NetworkInput & { recoveryOnly?: boolean }).recoveryOnly === true;
        const tokens = [...new Set([clean(input.accessToken, 100), ...(restoreFromCode ? [] : cookieToken)].filter(Boolean))] as string[];
        for (const token of tokens) {
          const registration = await getRegistrationByToken(store, token);
          if (!registration || registration.participant.status !== "registered") continue;
          const contact = await store.get(`${database.keyPrefix}/guest-contacts/${registration.participant.id}.json`,
            { type: "json", consistency: "strong" }) as { email?: string } | null;
          const email = contact?.email || registration.profile.email;
          if (input.email && normalizeEmail(email) !== normalizeEmail(clean(input.email, 120))) continue;
          return json({ ...registration, accessToken: token }, { headers: {
            "Set-Cookie": deviceCookie(token),
          } });
        }
        return new Response("Bu cihazdaki oturum bulunamadı. Kayıt olduğun tarayıcıyı kullan veya etkinlik ekibinden mevcut kaydını geri açmasını iste. Yeniden kayıt oluşturma.", { status: 401 });
      }

      if (action === "launchEmailSignIn") {
        if (!isExperienceEvent(database.eventSlug)) return new Response("Geçersiz etkinlik", { status: 403 });
        const registration = await launchEmailSignIn(store, clean(input.email, 120), _context.ip || "unknown");
        return registration
          ? json(registration, { headers: { "Set-Cookie": deviceCookie(registration.accessToken) } })
          : new Response("Bu e-postayla bu etkinlikte kayıt bulunamadı. Kayıt olurken yazdığın e-postayı kontrol et veya yeni kayıt oluştur.", { status: 404 });
      }
      if (action === "launchSignIn" || action === "launchSignInComplete") {
        if (!isExperienceEvent(database.eventSlug)) return new Response("Geçersiz etkinlik", { status: 403 });
        if (action === "launchSignIn") {
          await requestLaunchSignIn(store, clean(input.email,120), _context.ip || "unknown");
          return json({ok:true});
        }
        const registration = await completeLaunchSignIn(store, clean(input.accessToken, 100));
        return registration ? json(registration, { headers: { "Set-Cookie": deviceCookie(registration.accessToken) } }) : new Response("Bağlantı geçersiz veya süresi dolmuş.", { status: 401 });
      }
      if (action === "launchProfile" || action === "launchProfileUpdate") {
        if (!selectEntry && !isExperienceEvent(database.eventSlug)) return new Response("Geçersiz etkinlik", { status: 403 });
        return json(await editLaunchProfile(store, selectEntry ? { ...input, email: undefined, offers: undefined, aiAnalysisConsent: false } : input, { requireTitle: !selectEntry }));
      }
      if (action === "launchProfilePhoto") {
        if (!isExperienceEvent(database.eventSlug))
          return new Response("Bu alan etkinliğe özel", { status: 403 });
        return json(await launchProfilePhoto(store, input, clean((input as NetworkInput & { targetId?: string }).targetId, 100) || undefined));
      }
      if (action === "launchGuest" || action === "groupSelfie") {
        if (!selectEntry && !isExperienceEvent(database.eventSlug))
          return new Response("Bu işlem etkinliğe özel", { status: 403 });
        if (action === "groupSelfie") {
          await saveLaunchGroupSelfie(store, input);
          return json({ ok: true });
        }
        const name = clean(input.firstName, 100);
        if (selectEntry && !clean(input.intro, 500))
          return new Response("Kendini kısaca tanıt.", { status: 400 });
        if (!name || input.eventConsent !== true)
          return new Response("İsim ve etkinlik onayı gerekli", { status: 400 });
        const contactEmail = clean(input.email, 120);
        const indexKey = `${database.keyPrefix}/guest-email-index/${hashToken(normalizeEmail(contactEmail))}.json`;
        if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail))
          return new Response("Geçerli bir e-posta adresi yaz.", { status: 400 });
        if (contactEmail && await store.get(indexKey, { consistency: "strong" }))
          return new Response("Bu e-postayla etkinlik kaydı var. İlk kayıt yaptığın tarayıcıdan dön veya etkinlik ekibine danış.", { status: 409 });
        const [firstName, ...rest] = name.split(/\s+/);
        const registration = await registerNetworkProfile(store, {
          firstName,
          lastName: rest.join(" "),
          email: `guest-${crypto.randomUUID()}@launchspace.invalid`,
          offers: input.offers?.length ? input.offers : ["networking"],
          intro: input.intro,
          jobTitle: input.jobTitle,
          offersDetail: input.offersDetail,
          needs: input.needs,
          aiAnalysisConsent: input.aiAnalysisConsent === true,
          needTag: "networking",
          attendedEvent: database.eventSlug,
          eventConsent: true,
        }, { allowSingleName: true });
        if (contactEmail) {
          await store.setJSON(`${database.keyPrefix}/guest-contacts/${registration.participant.id}.json`, { email: contactEmail });
          await store.setJSON(
            indexKey,
            { id: registration.participant.id }, { onlyIfNew: true },
          );
        }
        if (automaticMatchThreshold()) {
          try {
            const launch = await advanceAutomaticMatchLaunch(store);
            if (launch.status === "open") await getNextMatchGroup(store, registration.accessToken!);
          } catch (error) { console.error("Otomatik eşleşme sonraki istekte sürdürülecek", error); }
        }
        return json(registration, { status: 201, headers: {
          "Set-Cookie": deviceCookie(registration.accessToken!),
        } });
      }

      if (action === "register") {
        if (
          memberSession &&
          clean(input.email, 120).toLocaleLowerCase("tr-TR") !== memberSession.profile.email
        ) {
          return new Response("Açık profil oturumundaki e-posta ile devam etmelisin", {
            status: 403,
          });
        }
        const registration = await registerNetworkProfile(store, {
          ...input,
          memberUsername: memberSession?.profile.username || input.memberUsername,
          ...(launchOnly
            ? {
                marketingPreferenceVersion: undefined,
                marketingOptIn: false,
                generalNetworkOptIn: false,
                modelImprovementConsent: false,
              }
            : {}),
        });
        const membership = launchOnly ? undefined : await activateEventAttendeeMember(registration);
        return json({ ...registration, membership }, { status: 201 });
      }

      if (action === "resume") {
        if (!memberSession) return new Response("Profil oturumu bulunamadı", { status: 401 });
        const registration = await resumeNetworkProfile(
          store,
          memberSession.profile.email,
          memberSession.profile.username,
        );
        if (!registration)
          return new Response("Bu etkinlik için kayıt bulunamadı", { status: 404 });
        return json(registration);
      }

      if(action==="encounters"){
        const r=await getRegistrationByToken(store,clean(input.accessToken,100));
        if(database.eventSlug!=="19-aralik-2026"||r?.participant.status!=="registered")return new Response("Etkinlik kaydını kontrol et",{status:403});
        const id=r.participant.id;
        return encounters(store,database.keyPrefix,input,{id,publicCode:r.participant.publicCode,jobTitle:r.jobTitle,intro:r.intro,name:[r.profile.firstName,r.profile.lastName].join(" ").trim(),group:(input as {op?:string}).op==="answer"?(await getActiveMatch(store,id))||undefined:undefined});
      }
      if (action === "rateMatch") {
        const saved = await rateActiveMatch(store, clean(input.accessToken, 100), input);
        return saved ? json({ ok: true }) : new Response("Aktif grup bulunamadı", { status: 403 });
      }

      if (action === "me") {
        const registration = await getRegistrationByToken(store, clean(input.accessToken, 100));
        if (!registration) return new Response("Kayıt bulunamadı", { status: 404 });
        // A removed registration must not look signed in on an old phone.
        if (registration.participant.status !== "registered")
          return new Response("Etkinlik oturumu gerekli", { status: 401 });
        return json(registration, isExperienceEvent(database.eventSlug) ? { headers: {
          "Set-Cookie": deviceCookie(clean(input.accessToken, 100)),
        } } : undefined);
      }

      if (action === "introductionReason") {
        if (!isExperienceEvent(database.eventSlug))
          return new Response("Bu alan etkinliğe özel", { status: 403 });
        const reason = await launchIntroductionReason(
          store, clean(input.accessToken, 100),
          clean((input as NetworkInput & { targetId?: string }).targetId, 100),
        );
        return json({ reason });
      }

      if (action === "routeChat" || action === "routeInbox") {
        if (!isExperienceEvent(database.eventSlug)) return new Response("Bu alan etkinliğe özel", { status: 403 });
        const fields = input as NetworkInput & { targetId?: string; clientMessageId?: string; markRead?: boolean };
        if (action === "routeChat" && !clean(fields.targetId, 100)) return new Response("Kişi seçmelisin", { status: 400 });
        return json(await routeDirectMessages(store, clean(input.accessToken, 100),
          action === "routeChat" ? clean(fields.targetId, 100) : undefined,
          clean(input.message, 1000), clean(fields.clientMessageId, 80), fields.markRead === true));
      }

      if (action === "telegramLink")
        return json(await launchTelegramLink(store, clean(input.accessToken, 100)));

      if (action === "people" || action === "introduce") {
        if (!selectEntry && !isExperienceEvent(database.eventSlug))
          return new Response("Bu alan etkinliğe özel", { status: 403 });
        if (
          action === "introduce" &&
          !clean((input as NetworkInput & { targetId?: string }).targetId, 100)
        )
          return new Response("Kişi seçmelisin", { status: 400 });
        const result = await launchSpacePeople(
            store,
            clean(input.accessToken, 100),
            action === "introduce"
              ? clean((input as NetworkInput & { targetId?: string }).targetId, 100)
              : undefined,
            action === "introduce" ? input : undefined,
          );
        return json({ ...result, routeIds: rankNetworkRoute(result.people, 3).map(person => person.id) });
      }

      if (action === "presence") {
        const result = await updatePresenceByToken(
          store,
          clean(input.accessToken, 100),
          input.presence || "open",
        );
        if (!result) return new Response("Kayıt bulunamadı", { status: 404 });
        return json(result);
      }

      if (action === "match") {
        const result = await getNextMatchGroup(store, clean(input.accessToken, 100));
        if (!result) return new Response("Kayıt bulunamadı", { status: 404 });
        // Organizer's "everyone to a new group" call; phones show it as a pop-up.
        const call = await store.get(`${database.keyPrefix}/rematch-call.json`, { type: "json", consistency: "strong" }) as { at?: number } | null;
        return json({ ...result, rematchCallAt: call?.at || 0 });
      }

      if (action === "chatRead" || action === "chatSend")
        return json(await eventChat(store, clean(input.accessToken, 100), input));

      if (action === "completeMatch") {
        const result = await completeActiveMatchByToken(
          store,
          clean(input.accessToken, 100),
          input,
        );
        if (!result) return new Response("Kayıt bulunamadı", { status: 404 });
        return json(result);
      }

      if (action === "rotateMatch") {
        return json(
          await rotateActiveMatchByToken(
            store,
            clean(input.accessToken, 100),
            clean(input.groupId, 100),
          ),
        );
      }

      if (action === "seedSamples") {
        // Public demo access must never authorize resetting the hosted event dataset.
        if (isExperienceEvent(database.eventSlug) && !isLocalRequest(request))
          return new Response("Canlı etkinlik demosu buradan sıfırlanamaz", { status: 403 });
        if (!isDemoSeedAllowed(request))
          return new Response("Demo seed şu anda kapalı", { status: 403 });
        if (getEventNetworkDatasetInfo().mode !== "demo")
          return new Response("Seed sadece demo database üzerinde çalışır", { status: 403 });
        await resetDemoEventNetworkDataset(store);
        const registrations = await seedSampleRegistrations(store, await readSampleData());
        return json({ registrations }, { status: 201 });
      }

      return new Response("Geçersiz işlem", { status: 400 });
    }, { allowDisabled: selectEntry, allowHidden: selectEntry });
  } catch (error) {
    return new Response(error instanceof Error ? error.message : "Kayıt alınamadı", {
      status: 400,
    });
  }
};

export const config: Config = {
  path: ["/api/events/21-agustos/network", "/api/event-products/network"],
};
