import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

process.env.ADMIN_PASSWORD_HASH = "0".repeat(64);
const temp = await fs.mkdtemp(path.join(os.tmpdir(), "notwork-member-test-"));
try {
  await fs.mkdir(path.join(temp, "functions"));
  await fs.mkdir(path.join(temp, "data"));
  await fs.writeFile(path.join(temp, "data/networking-seed.json"), "[]");
  await fs.copyFile(new URL('./helpers/memory-blobs.mjs', import.meta.url), path.join(temp, 'functions/mock.mjs'));
  for (const file of await fs.readdir(new URL("../src/lib/", import.meta.url))) {
    if (!file.endsWith(".ts")) continue;
    const source = await fs.readFile(new URL(`../src/lib/${file}`, import.meta.url), "utf8");
    await fs.writeFile(path.join(temp, `functions/${file.slice(0, -3)}.mjs`), ts.transpileModule(source, {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
    }).outputText.replace(/"\.\/([\w-]+)\.ts"/g, '"./$1.mjs"'));
  }
  const functionFiles = (await fs.readdir(new URL("../netlify/functions/", import.meta.url)))
    .filter((file) => file.endsWith(".mts"))
    .map((file) => file.slice(0, -4));
  for (const file of functionFiles) {
    const source = (
      await fs.readFile(new URL(`../netlify/functions/${file}.mts`, import.meta.url), "utf8")
    ).replaceAll('"@netlify/blobs"', '"./mock.mjs"')
      .replace(/"\.\.\/\.\.\/src\/lib\/([\w-]+)\.ts"/g, '"./$1.mjs"');
    const compiled = ts.transpileModule(source, {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
    });
    await fs.writeFile(path.join(temp, `functions/${file}.mjs`), compiled.outputText);
  }
  await fs.writeFile(
    path.join(temp, "functions/_event-product-context.mjs"),
    "export const getEventProductRuntimeContext = () => null;",
  );
  const load = (name) => import(pathToFileURL(path.join(temp, `functions/${name}.mjs`)));
  const { getStore } = await load("mock");
  const members = await load("_member-profile-store");
  const contacts = await load("contacts-admin");
  const profileStore = getStore({ name: "notwork-member-profiles" });
  const sourceStore = getStore({ name: "networking-members" });
  const input = {
    name: "Example Member",
    email: "Member@real-domain.org",
    headline: "Diplomat",
    bio: "Biography",
    website: "https://real-domain.org",
  };
  const created = await members.createAdminMemberProfile(input);
  assert.equal(created.created, true);
  assert.equal(created.profile.mustChangePassword, true);
  assert.equal(created.profile.verifiedMember, false);
  assert.equal("credential" in created.profile, false);
  const before = await profileStore.get("profiles/example-member.json");
  const duplicate = await members.createAdminMemberProfile({
    ...input,
    email: "member@real-domain.org",
  });
  assert.equal(duplicate.created, false);
  assert.deepEqual(duplicate.credentials, []);
  assert.deepEqual(await profileStore.get("profiles/example-member.json"), before);
  assert.equal(await members.loginMemberProfile(input.email, "wrong"), null);
  const login = await members.loginMemberProfile(
    input.email,
    created.credentials[0].temporaryPassword,
  );
  assert.ok(login.token);
  assert.equal(
    await members.updateMemberProfile(login.token, { bio: "Blocked before password change" }),
    null,
  );
  await members.changeMemberPassword(login.token, "Replacement-password-123!");
  const updated = await members.updateMemberProfile(login.token, {
    headline: "New headline",
    country: "DE",
    bio: "Updated biography",
    links: { website: "https://updated.org" },
    publicProfileEnabled: true,
  });
  assert.equal(updated.bio, "Updated biography");
  assert.equal(updated.country, "DE");
  assert.equal((await sourceStore.get("members/example-member.json")).country, "DE");
  assert.equal((await members.getPublicMemberProfile("example-member")).profile.country, "DE");
  assert.equal((await sourceStore.get("members/example-member.json")).title, "New headline");
  assert.equal(updated.links.website, "https://updated.org");
  await sourceStore.setJSON("members/real-tester.json", {
    username: "real-tester",
    name: "Real Tester",
    email: "tester@real-domain.org",
    title: "Manual test engineer",
  });
  await sourceStore.setJSON("members/fake.json", {
    username: "fake",
    email: "fake@test.notwork.local",
  });
  await profileStore.setJSON("profiles/fake.json", {
    username: "fake",
    email: "fake@test.notwork.local",
  });
  await profileStore.setJSON("sessions/fake.json", { username: "fake" });
  assert.equal((await contacts.testMembers()).members.length, 2);
  assert.ok(await profileStore.get("profiles/fake.json"));
  const eventStore = getStore({ name: "event-network" });
  await eventStore.setJSON("events/real/live/matchlab/profiles/member.json", {
    profile: { email: "MEMBER@real-domain.org", firstName: "Example", lastName: "Member" },
  });
  await eventStore.setJSON("events/real/demo/matchlab/profiles/other.json", {
    profile: { email: "other@real-domain.org" },
  });
  const exported = await contacts.collectContacts();
  assert.equal(exported.contacts.length, 2);
  const merged = exported.contacts.find((row) => row.email === "member@real-domain.org");
  assert.equal(merged.sources.length, 3);
  assert.equal(merged.announcementConsent, "unknown");
  assert.deepEqual(merged.groups, ["real"]);
  await contacts.testMembers(true);
  assert.equal(await profileStore.get("profiles/fake.json"), null);
  assert.equal(await profileStore.get("sessions/fake.json"), null);
  assert.ok(await sourceStore.get("members/real-tester.json"));
  assert.ok((await profileStore.list({ prefix: "test-cleanup-backups/" })).blobs.length);
  assert.equal((await contacts.testMembers(true)).members.length, 0);
  const author = await profileStore.get("profiles/example-member.json");
  await profileStore.setJSON("profiles/example-member.json", { ...author, verifiedMember: true });
  const invited = await members.createAdminMemberProfile({
    name: "Directory Target",
    email: "target@real-domain.org",
    headline: "Public headline",
    bio: "Directory introduction",
    website: "https://private-link.org",
  });
  const targetKey = "profiles/directory-target.json";
  const target = await profileStore.get(targetKey);
  await profileStore.setJSON(targetKey, {
    ...target,
    bio: "Unpublished private biography",
    publicProfileEnabled: false,
    experiences: [{ company: "Private company", role: "Private role" }],
  });
  const directory = await members.getPublicMemberProfile(invited.profile.username);
  assert.equal(directory.profile.bio, "Directory introduction");
  assert.equal(directory.profile.links.website, "");
  assert.deepEqual(directory.profile.experiences, []);
  assert.equal(directory.profile.photoUrl, "");
  assert.equal("email" in directory.profile, false);
  await members.submitMemberReference(
    login.token,
    invited.profile.username,
    "Collaboration",
    "We worked together and delivered a successful project.",
  );
  assert.equal(
    (await members.getPublicMemberProfile(invited.profile.username)).profile.references.length,
    0,
  );
  await members.moderateMemberReference(invited.profile.username, author.username, "approved");
  assert.equal(
    (await members.getPublicMemberProfile(invited.profile.username)).profile.references.length,
    1,
  );
  await assert.rejects(() =>
    members.submitMemberReference(
      login.token,
      author.username,
      "Collaboration",
      "This must not create a reference for myself.",
    ),
  );
  await profileStore.setJSON(targetKey, { ...target, status: "suspended" });
  assert.equal(await members.getPublicMemberProfile(invited.profile.username), null);
  await assert.rejects(() =>
    members.submitMemberReference(
      login.token,
      invited.profile.username,
      "Collaboration",
      "This suspended member must not receive a reference.",
    ),
  );
  const deleteEmail = "remove-only@real-domain.org";
  await profileStore.setJSON("profiles/remove-only.json", {
    id: "remove-only-id",
    username: "remove-only",
    email: deleteEmail,
  });
  await profileStore.setJSON("sessions/remove-only.json", { username: "remove-only" });
  await profileStore.setJSON("references/remove-only/other.json", {
    targetUsername: "remove-only",
    authorUsername: "other",
  });
  await profileStore.setJSON("photos/remove-only-id", "private-photo");
  const deletion = await contacts.deleteContact(deleteEmail);
  assert.equal(deletion.removed, 1);
  assert.equal(deletion.announcementConsent, "unsubscribed");
  assert.equal(await profileStore.get("profiles/remove-only.json"), null);
  assert.equal(await profileStore.get("sessions/remove-only.json"), null);
  assert.equal(await profileStore.get("references/remove-only/other.json"), null);
  assert.equal(await profileStore.get("photos/remove-only-id"), null);
  assert.equal((await contacts.deleteContact(deleteEmail)).removed, 0);
  const announcements = await load("_announcements");
  const personalDraft = announcements.personalizeDraft(
    { ...announcements.defaultDraft, body: "selam,\n\netkinlikte görüşelim {{isim}}" },
    "Seckin Ozbek",
  );
  assert.equal(personalDraft.greeting, "selam Seckin");
  assert.equal(personalDraft.body, "etkinlikte görüşelim Seckin");
  assert.equal(announcements.personalizeDraft(announcements.defaultDraft).greeting, "selam");
  assert.ok(
    !announcements
      .renderAnnouncement(announcements.defaultDraft, "#preview", "<script>")
      .includes("<script>"),
  );
  const subscribe = (await load("announcements-subscribe")).default;
  const subscribeInput = {
    name: "Public Member",
    email: "public@real-domain.org",
    noticeRead: true,
    marketingOptIn: true,
    version: "2026-09-09",
  };
  const subscribeRequest = (input, origin = "https://notwork.me") =>
    new Request("https://notwork.me/api/announcements/subscribe", {
      method: "POST",
      headers: { origin },
      body: JSON.stringify(input),
    });
  assert.equal(
    (await subscribe(subscribeRequest(subscribeInput, "https://bad.example"))).status,
    403,
  );
  assert.equal(
    (await subscribe(subscribeRequest({ ...subscribeInput, marketingOptIn: false }))).status,
    400,
  );
  assert.equal(
    (await subscribe(subscribeRequest({ ...subscribeInput, noticeRead: false }))).status,
    400,
  );
  assert.equal((await subscribe(subscribeRequest(subscribeInput))).status, 200);
  assert.equal((await subscribe(subscribeRequest(subscribeInput))).status, 429);
  assert.equal(await announcements.subscriptionStatus(subscribeInput.email), "unknown");
  const publicContacts = await contacts.collectContacts();
  assert.ok(
    publicContacts.contacts.some(
      (row) => row.email === subscribeInput.email && row.names.includes(subscribeInput.name),
    ),
    "public form is available for admin review",
  );
  const topControls = announcements.renderAnnouncement(
    { ...announcements.defaultDraft, body: "MAIN_CONTENT_MARKER" },
    "#preview",
    "Berk",
  );
  assert.ok(
    topControls.indexOf("Abonelikten çık</a>") < topControls.indexOf("MAIN_CONTENT_MARKER"),
  );
  assert.ok(topControls.includes("notwork community’nin parçası olmaya devam et"));
  assert.ok(topControls.includes("üyeliğini etkilemez"));
  const preferenceEmail = "preference@example.org";
  const preference = await announcements.recordMarketingPreference(preferenceEmail, true);
  assert.equal(preference.version, "2026-09-09");
  assert.equal(preference.verification, "unverified");
  assert.equal(await announcements.subscriptionStatus(preferenceEmail), "unknown");
  await announcements.recordConsent(
    preferenceEmail,
    "Independently verified email consent evidence",
  );
  await announcements.recordMarketingPreference(preferenceEmail, false);
  assert.equal(await announcements.subscriptionStatus(preferenceEmail), "unsubscribed");
  assert.equal(
    await announcements.prepareMessage(preferenceEmail, announcements.defaultDraft),
    null,
  );
  await announcements.recordMarketingPreference(preferenceEmail, true);
  assert.equal(await announcements.subscriptionStatus(preferenceEmail), "unsubscribed");
  const preferenceRows = await announcements.announcementStore().list({ prefix: "preferences/" });
  assert.equal(preferenceRows.blobs.length, 4, "preference history is append-only");
  const formSource = await fs.readFile(
    new URL("../src/components/AnnouncementConsent.tsx", import.meta.url),
    "utf8",
  );
  assert.ok(
    formSource.replace(/\s+/g, " ").includes(preference.text),
    "recorded wording matches the displayed checkbox",
  );
  const network = await load("_event-network-store");
  const registrationLoadStore = getStore({ name: "registration-concurrency-test" });
  const concurrentRegistrations = await Promise.all(
    Array.from({ length: 100 }, (_, index) =>
      network.registerNetworkProfile(registrationLoadStore, {
        firstName: "Load",
        lastName: `Tester ${index}`,
        email: `load-${index}@example.invalid`,
        offers: [index % 2 ? "tasarım" : "yazılım"],
        intro: "Yeni bağlantılar kurmak istiyorum",
        offersDetail: "Deneyimimi paylaşabilirim",
        needs: "Doğru insanlarla tanışmak istiyorum",
        needTag: "networking",
        attendedEvent: "ilk-etkinligim",
        eventConsent: true,
        generalNetworkOptIn: true,
      }),
    ),
  );
  assert.equal(
    new Set(concurrentRegistrations.map((registration) => registration.participant.publicCode))
      .size,
    100,
    "100 simultaneous registrations receive unique public codes",
  );
  assert.equal((await network.listRegistrations(registrationLoadStore)).length, 100);
  const resumedRegistration = await network.resumeNetworkProfile(
    registrationLoadStore,
    { id: "load-0", username: "", email: "load-0@example.invalid", emailVerifiedAt: "2026-01-01" },
  );
  assert.equal(
    resumedRegistration.participant.id,
    concurrentRegistrations[0].participant.id,
    "existing event registration resumes instead of creating a duplicate",
  );
  assert.ok(resumedRegistration.accessToken);
  const networkStore = getStore({ name: "consent-regression-test" });
  const networkInput = {
    firstName: "Consent",
    lastName: "Test",
    email: "network-consent@example.org",
    offers: ["tasarım"],
    intro: "a".repeat(140),
    offersDetail: "b".repeat(140),
    needs: "c".repeat(140),
    attendedEvent: "ilk-etkinligim",
    eventConsent: true,
    generalNetworkOptIn: false,
    marketingOptIn: true,
    marketingPreferenceVersion: "2026-09-09",
  };
  const optedIn = await network.registerNetworkProfile(networkStore, networkInput);
  assert.equal(optedIn.profile.marketingOptIn, true);
  assert.equal(optedIn.profile.marketingPreferenceVersion, "2026-09-09");
  const optedOut = await network.registerNetworkProfile(networkStore, {
    ...networkInput,
    accessToken: optedIn.accessToken,
    marketingOptIn: false,
  });
  assert.equal(optedOut.profile.marketingOptIn, false, "explicit false replaces a previous true");
  assert.equal(await announcements.subscriptionStatus(networkInput.email), "unsubscribed");
  const reloaded = await network.getRegistrationByToken(networkStore, optedOut.accessToken);
  assert.equal(reloaded.profile.marketingOptIn, false, "withdrawal survives a store read");
  const unsubscribeHandler = (await load("announcements-unsubscribe")).default;
  const recipient = "member@real-domain.org";
  assert.equal(await announcements.subscriptionStatus(recipient), "unknown");
  assert.equal(await announcements.prepareMessage(recipient, announcements.defaultDraft), null);
  await announcements.recordConsent(
    recipient,
    "Explicit newsletter checkbox accepted on 2026-09-09",
  );
  const preferenceTokenUrl = await announcements.createUnsubscribeUrl(recipient);
  const continueUrl = `${preferenceTokenUrl}&preference=subscribe`;
  const beforeContinue = await announcements.subscriptionStatus(recipient);
  const continuePage = await unsubscribeHandler(new Request(continueUrl));
  assert.equal(continuePage.status, 200);
  assert.equal(
    await announcements.subscriptionStatus(recipient),
    beforeContinue,
    "GET is read-only",
  );
  assert.equal(
    (
      await unsubscribeHandler(
        new Request(continueUrl, { method: "POST", body: "confirm=subscribe" }),
      )
    ).status,
    400,
  );
  assert.equal(
    (
      await unsubscribeHandler(
        new Request(continueUrl, { method: "POST", body: "confirm=subscribe&consent=2026-09-09" }),
      )
    ).status,
    200,
  );
  const prepared = await announcements.prepareMessage(recipient, announcements.defaultDraft);
  assert.deepEqual(prepared.to, [recipient]);
  assert.equal(prepared.from, "Berk · notwork <berk@notwork.me>");
  assert.equal(prepared.headers["List-Unsubscribe-Post"], "List-Unsubscribe=One-Click");
  const unsubUrl = prepared.headers["List-Unsubscribe"].slice(1, -1);
  assert.equal(unsubUrl.includes(recipient), false);
  assert.equal((await unsubscribeHandler(new Request(unsubUrl))).status, 200);
  assert.equal(await announcements.subscriptionStatus(recipient), "subscribed");
  assert.equal(
    (
      await unsubscribeHandler(
        new Request(unsubUrl, { method: "POST", body: "List-Unsubscribe=One-Click" }),
      )
    ).status,
    200,
  );
  assert.equal(await announcements.subscriptionStatus(recipient), "unsubscribed");
  assert.equal(
    (
      await unsubscribeHandler(
        new Request(continueUrl, { method: "POST", body: "confirm=subscribe&consent=2026-09-09" }),
      )
    ).status,
    409,
    "old positive link cannot reverse withdrawal",
  );

  assert.equal(await announcements.prepareMessage(recipient, announcements.defaultDraft), null);
  assert.equal(
    (
      await unsubscribeHandler(
        new Request(unsubUrl, { method: "POST", body: "confirm=unsubscribe" }),
      )
    ).status,
    200,
  );
  await assert.rejects(() =>
    announcements.recordConsent(recipient, "Attempt to overwrite a suppression record"),
  );
  const excluded = (await contacts.collectContacts()).contacts.find(
    (row) => row.email === recipient,
  );
  assert.equal(excluded.announcementConsent, "unsubscribed");
  assert.equal(
    (
      await unsubscribeHandler(
        new Request("https://notwork.me/api/announcements/unsubscribe?token=invalid"),
      )
    ).status,
    404,
  );
  const escapedHtml = announcements.renderAnnouncement(
    { ...announcements.defaultDraft, body: "<script>alert(1)</script>" },
    "#preview",
  );
  assert.equal(escapedHtml.includes("<script>"), false);
  const announcementHandler = (await load("announcements-admin")).default;
  assert.equal(
    (
      await announcementHandler(
        new Request("https://notwork.me/api/admin/announcements", { method: "POST", body: "{}" }),
      )
    ).status,
    401,
  );
  console.log(
    "PASS: one-recipient messages, consent enforcement, scanner-safe GET, RFC8058 POST, repeated unsubscribe, suppression precedence, export status, HTML escaping, draft auth.",
  );
  const endpoint = (await load("member-profiles-admin")).default;
  const unauthorized = await endpoint(
    new Request("https://notwork.me/api/admin/member-profiles", {
      method: "POST",
      body: JSON.stringify({ action: "create", member: input, password: "wrong" }),
    }),
  );
  assert.equal(unauthorized.status, 401);
  const exportUnauthorized = await contacts.default(
    new Request("https://notwork.me/api/admin/contacts", { method: "POST", body: "{}" }),
  );
  assert.equal(exportUnauthorized.status, 401);
  console.log(
    "PASS: account creation, duplicate safety, password/login/edit flow, contact deduplication, demo exclusion, test cleanup, and authorization.",
  );
  const gmail = await load("_gmail");
  const verification = await load("_email-verification");
  const verifyHandler = (await load("announcements-verify")).default;
  const originalFetch = globalThis.fetch;
  const savedEnv = { ...process.env };
  try {
    process.env.GOOGLE_CLIENT_ID = "test-client";
    process.env.GOOGLE_CLIENT_SECRET = "test-secret";
    process.env.GMAIL_TOKEN_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString("base64");
    let sentCount = 0;
    let throwOnSend = false;
    let identityEmail = "berk@notwork.me";
    let lastRaw = "";
    globalThis.fetch = async (url, options) => {
      if (String(url).includes("oauth2.googleapis.com/token"))
        return Response.json({
          access_token: "fake-access",
          refresh_token: "fake-refresh",
          scope: "openid email https://www.googleapis.com/auth/gmail.send",
        });
      if (String(url).includes("openidconnect.googleapis.com"))
        return Response.json({ email: identityEmail, email_verified: true });
      if (String(url).includes("gmail.googleapis.com")) {
        sentCount++;
        lastRaw = JSON.parse(options.body).raw;
        if (throwOnSend) throw new Error("network timeout");
        return Response.json({ id: `message-${sentCount}` });
      }
      throw new Error("Unexpected URL " + url);
    };
    const connection = await gmail.startGmailConnection();
    const state = new URL(connection.url).searchParams.get("state");
    await assert.rejects(gmail.completeGmailConnection(state, "wrong-cookie", "code"));
    await gmail.completeGmailConnection(state, state, "code");
    await assert.rejects(gmail.completeGmailConnection(state, state, "code"));
    const storedConnection = await gmail.mailStore().get("connection.json");
    assert.ok(!JSON.stringify(storedConnection).includes("fake-refresh"));
    assert.equal((await gmail.gmailStatus()).connected, true);
    const wrong = await gmail.startGmailConnection();
    identityEmail = "wrong@example.org";
    const wrongState = new URL(wrong.url).searchParams.get("state");
    await assert.rejects(gmail.completeGmailConnection(wrongState, wrongState, "code"));
    identityEmail = "berk@notwork.me";
    const mail = {
      to: ["one@example.org"],
      subject: "Türkçe konu",
      text: "merhaba",
      html: "<p>merhaba</p>",
    };
    assert.throws(() => gmail.rawMessage({ ...mail, to: ["a@example.org", "b@example.org"] }));
    assert.throws(() =>
      gmail.rawMessage({ ...mail, subject: "hello\r\nBcc: injected@example.org" }),
    );
    const concurrent = await Promise.all([
      gmail.sendGmailOnce("same-operation", mail),
      gmail.sendGmailOnce("same-operation", mail),
    ]);
    assert.equal(sentCount, 1);
    assert.ok(concurrent.some((row) => row.status === "accepted"));
    const mime = Buffer.from(lastRaw, "base64url").toString();
    assert.ok(mime.includes("To: one@example.org\r\n"));
    assert.ok(!mime.includes("Bcc:"));
    throwOnSend = true;
    assert.equal((await gmail.sendGmailOnce("uncertain-operation", mail)).status, "uncertain");
    assert.equal(
      (await gmail.sendGmailOnce("uncertain-operation", mail)).status,
      "already-attempted",
    );
    assert.equal(sentCount, 2);
    throwOnSend = false;
    const verifyToken = "z".repeat(43),
      verifyEmail = "verified-new@example.org";
    await announcements
      .announcementStore()
      .setJSON(`verification-tokens/${gmail.hash(verifyToken)}.json`, {
        email: verifyEmail,
        expiresAt: Date.now() + 60000,
        version: "2026-09-09",
      });
    const verifyUrl = `https://notwork.me/api/announcements/verify?token=${verifyToken}`;
    assert.equal((await verifyHandler(new Request(verifyUrl))).status, 200);
    assert.equal(await announcements.subscriptionStatus(verifyEmail), "unknown");
    assert.equal(
      (await verifyHandler(new Request(verifyUrl, { method: "POST", body: "confirm=verify" })))
        .status,
      200,
    );
    assert.equal(await announcements.subscriptionStatus(verifyEmail), "subscribed");
    assert.equal(
      (await verifyHandler(new Request(verifyUrl, { method: "POST", body: "confirm=verify" })))
        .status,
      409,
    );
    const deniedToken = "y".repeat(43);
    await announcements
      .announcementStore()
      .setJSON(`verification-tokens/${gmail.hash(deniedToken)}.json`, {
        email: deleteEmail,
        expiresAt: Date.now() + 60000,
        version: "2026-09-09",
      });
    await assert.rejects(verification.verifyEmail(deniedToken));
    assert.equal(
      (await gmail.sendGmailOnce("blocked-recipient", { ...mail, to: [deleteEmail] })).status,
      "skipped",
    );
    assert.equal(sentCount, 2);
    const expiryToken = "x".repeat(43);
    await announcements
      .announcementStore()
      .setJSON(`verification-tokens/${gmail.hash(expiryToken)}.json`, {
        email: verifyEmail,
        expiresAt: Date.now() - 1,
      });
    assert.equal(await verification.verificationToken(expiryToken), null);
    process.env.ADMIN_PASSWORD_HASH = gmail.hash("test-admin-password");
    const signIn = await (await load("admin-session")).default(
      new Request("https://notwork.me/api/admin/session", {
        method: "POST",
        headers: { origin: "https://notwork.me" },
        body: JSON.stringify({ action: "login", password: "test-admin-password" }),
      }),
    );
    const adminHeaders = {
      origin: "https://notwork.me",
      cookie: signIn.headers.get("set-cookie").split(";")[0],
    };
    const adminRequest = (action) =>
      new Request("https://notwork.me/api/admin/announcements", {
        method: "POST",
        headers: adminHeaders,
        body: JSON.stringify({ action }),
      });
    // The existing verified profile recipient is the only eligible contact in this fixture.
    await sourceStore.setJSON("members/campaign-recipient.json", {
      email: "campaign-recipient@example.org",
      name: "Campaign Recipient",
      username: "campaign-recipient",
    });
    await announcements.recordConsent(
      "campaign-recipient@example.org",
      "Verified test evidence for campaign",
    );
    const dispatch = await announcementHandler(adminRequest("send"));
    assert.equal(dispatch.status, 200);
    const progress = await dispatch.json();
    assert.ok(progress.progress.accepted >= 1);
    const afterCampaign = sentCount;
    await announcementHandler(adminRequest("send"));
    assert.equal(sentCount, afterCampaign, "replayed campaign never duplicates messages");
    assert.equal(
      (await announcementHandler(adminRequest("save"))).status,
      400,
      "campaign snapshot is immutable",
    );
    console.log(
      "PASS: Gmail state/cookie binding, replay protection, sender restriction, encryption, MIME, concurrent send deduplication, uncertain sends, suppression, confirmation expiry/POST, campaign replay.",
    );
  } finally {
    globalThis.fetch = originalFetch;
    for (const key of [
      "GOOGLE_CLIENT_ID",
      "GOOGLE_CLIENT_SECRET",
      "GMAIL_TOKEN_ENCRYPTION_KEY",
      "ADMIN_PASSWORD_HASH",
    ]) {
      if (savedEnv[key] === undefined) delete process.env[key];
      else process.env[key] = savedEnv[key];
    }
  }
  const germanIntro = "Ich interessiere mich für digitale Produkte und möchte mit anderen Mitgliedern Erfahrungen zu Design und Aufbau neuer Projekte austauschen. Gemeinsam lernen wir mehr.";
  const germanRegistration = await members.registerMemberProfile({
    name: "German Example",
    email: "german@example.org",
    password: "Example-password-123!",
    country: "DE",
    attendedEventClaim: "germany-community",
    introduction: germanIntro,
    lookingFor: germanIntro,
    canHelpWith: germanIntro,
    consent: true,
  });
  assert.equal(germanRegistration.profile.country, "DE");
  assert.equal(germanRegistration.profile.verifiedMember, false);
  assert.equal(germanRegistration.profile.photoUrl, "");
  assert.equal((await sourceStore.get("members/german-example.json")).country, "DE");

} finally {
  await fs.rm(temp, { recursive: true, force: true });
}
