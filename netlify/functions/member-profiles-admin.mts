import type { Config, Context } from "@netlify/functions";
import { adminError, adminRequest } from "./_admin-auth.mjs";
import {
  createAdminMemberProfile,
  type AdminMemberInput,
  getMemberProfileDatabaseInfo,
  getMemberProfileStore,
  importTemporaryCredentials,
  issueTemporaryCredentials,
  listMemberReferences,
  listMemberProfiles,
  moderateMemberProfile,
  moderateMemberReference,
  resetMemberCredential,
  syncVerifiedEventMembers,
  type ImportedMemberCredential,
} from "./_member-profile-store.mjs";

type AdminInput = {
  action?:
    | "create"
    | "list"
    | "syncMembers"
    | "issueCredentials"
    | "resetCredential"
    | "importCredentials"
    | "moderateProfile"
    | "moderateReference";
  member?: AdminMemberInput;
  credentials?: ImportedMemberCredential[];
  targetUsername?: string;
  authorUsername?: string;
  referenceStatus?: "approved" | "rejected";
  profileStatus?: "approved" | "rejected";
};

export default async (request: Request, _context: Context) => {
  try {
    const input = await adminRequest<AdminInput>(request, ({ action, targetUsername }) =>
      action === "create"
        ? "Geçici şifreyle üye hesabı açıldı"
        : action === "issueCredentials"
          ? "Üyelere geçici şifre üretildi"
          : action === "resetCredential"
            ? `Üye şifresi sıfırlandı: ${String(targetUsername).slice(0, 80)}`
            : action === "importCredentials" && "Geçici şifre paketi yüklendi",
    );
    if (input instanceof Response) return input;
    const store = getMemberProfileStore();
    const action = input.action || "list";

    if (action === "create") {
      const result = await createAdminMemberProfile(input.member || {}, store);
      return Response.json(result, { headers: { "cache-control": "no-store, private" } });
    }

    if (action === "syncMembers") {
      const syncResult = await syncVerifiedEventMembers(store);
      return Response.json(
        {
          database: getMemberProfileDatabaseInfo(),
          profiles: await listMemberProfiles(store),
          references: await listMemberReferences(store),
          ...syncResult,
        },
        { headers: { "cache-control": "no-store, private" } },
      );
    }

    if (action === "issueCredentials") {
      const credentials = await issueTemporaryCredentials(store);
      return Response.json(
        {
          database: getMemberProfileDatabaseInfo(),
          profiles: await listMemberProfiles(store),
          references: await listMemberReferences(store),
          credentials,
        },
        { headers: { "cache-control": "no-store, private" } },
      );
    }

    if (action === "resetCredential") {
      const credential = await resetMemberCredential(input.targetUsername || "", store);
      return Response.json(
        {
          database: getMemberProfileDatabaseInfo(),
          profiles: await listMemberProfiles(store),
          references: await listMemberReferences(store),
          credentials: [credential],
        },
        { headers: { "cache-control": "no-store, private" } },
      );
    }

    if (action === "importCredentials") {
      if (!Array.isArray(input.credentials)) {
        return new Response("Geçici şifre paketi gerekli", { status: 400 });
      }
      const result = await importTemporaryCredentials(input.credentials, store);
      return Response.json(
        {
          database: getMemberProfileDatabaseInfo(),
          profiles: await listMemberProfiles(store),
          references: await listMemberReferences(store),
          ...result,
        },
        { headers: { "cache-control": "no-store, private" } },
      );
    }

    if (action === "moderateReference") {
      if (input.referenceStatus !== "approved" && input.referenceStatus !== "rejected") {
        return new Response("Geçersiz referans durumu", { status: 400 });
      }
      await moderateMemberReference(
        input.targetUsername || "",
        input.authorUsername || "",
        input.referenceStatus,
        store,
      );
      return Response.json(
        {
          database: getMemberProfileDatabaseInfo(),
          profiles: await listMemberProfiles(store),
          references: await listMemberReferences(store),
        },
        { headers: { "cache-control": "no-store, private" } },
      );
    }

    if (action === "moderateProfile") {
      if (input.profileStatus !== "approved" && input.profileStatus !== "rejected") {
        return new Response("Geçersiz profil durumu", { status: 400 });
      }
      await moderateMemberProfile(input.targetUsername || "", input.profileStatus, store);
      return Response.json(
        {
          database: getMemberProfileDatabaseInfo(),
          profiles: await listMemberProfiles(store),
          references: await listMemberReferences(store),
        },
        { headers: { "cache-control": "no-store, private" } },
      );
    }

    return Response.json(
      {
        database: getMemberProfileDatabaseInfo(),
        profiles: await listMemberProfiles(store),
        references: await listMemberReferences(store),
      },
      { headers: { "cache-control": "no-store, private" } },
    );
  } catch (error) {
    return adminError(error, "Profil kayıtları alınamadı");
  }
};

export const config: Config = { path: "/api/admin/member-profiles" };
