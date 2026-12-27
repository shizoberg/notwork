import {useEncounters,Pool,Cards,Round} from "@/components/launch-space/Encounters";
import { FiveTables } from "@/components/FiveTables";
import { useExperience } from "@/lib/event-experience";
import { isMatchRouteOnlyEvent } from "@/lib/experience-events";
import { CommunityInvite } from "@/components/launch-space/CommunityInvite";
import { Games } from "@/components/launch-space/Games";
import { ExperienceWordcloud } from "@/components/launch-space/ExperienceWordcloud";
import { MatchRating } from "@/components/launch-space/MatchRating";
import { LaunchAvatar } from "@/components/launch-space/LaunchAvatar";
import { fetchActiveLaunchDataset, type ActiveLaunchDataset } from "@/lib/launch-dataset";
import { defaultExperienceFlow, getLaunchFlow } from "@/lib/launch-flow";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Camera,
  Layers,
  MessageCircle,
  Network,
  Radio,
  Send,
  Sparkles,
  UserRound,
  Route as RouteIcon,
} from "lucide-react";
import { createNoIndexSeo } from "@/lib/seo";
import {
  getEventNetworkMe,
  getEventNetworkMatch,
  resumeEventNetwork,
  rotateEventNetworkMatch,
  getEventNetworkTokenStorageKey,
} from "@/lib/event-network-api";
import { getMyMemberProfile } from "@/lib/member-profile-api";
import type { EventNetworkRegistration, EventNetworkMatchGroup } from "@/lib/event-network";
import { novemberEventSlug, pollRequest, type PollPayload } from "@/lib/event-poll";
import "@/launch-space.css";
import { LaunchEventHeader } from "@/components/launch-space/LaunchEventHeader";
import { LaunchSpaceArea } from "@/components/launch-space/LaunchSpaceArea";

export const Route = createFileRoute("/launch-space")({
  head: () =>
    createNoIndexSeo({
      title: "launchspace · nodes by notwork",
      description: "14 Kasım Launchspace etkinlik deneyimi",
      path: "/launch-space",
    }),
  component: LaunchSpace,
});

function readDeviceStorage(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}

const keySuffix = (datasetId?: string) =>
  datasetId && datasetId !== "legacy-demo" ? `:${datasetId}` : "";
type Tab = "home" | "match" | "poll" | "five" | "route";
import { NodeMark, MatchWaiting } from "@/components/launch-space/MatchWaiting";
export { NodeMark };
export function LaunchSpace() {
  const experience = useExperience();
  const matchRouteOnly = isMatchRouteOnlyEvent(experience.event);
  const novemberEventSlug = experience.event;
  const eventSelection = {event: novemberEventSlug};
  const legacyTokenKey = getEventNetworkTokenStorageKey(eventSelection);
const tokenKeyFor = (datasetId?: string) => legacyTokenKey + keySuffix(datasetId);
const draftKeyFor = (datasetId?: string) => "launch-space:draft" + keySuffix(datasetId);

  const [introVisible, setIntroVisible] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (sessionStorage.getItem("nodes-launch-welcome")) return;
      sessionStorage.setItem("nodes-launch-welcome", "1");
    } catch { /* Storage can be unavailable in private browsers. */ }
    setIntroVisible(true);
    const timer = setTimeout(() => setIntroVisible(false), 1600);
    return () => clearTimeout(timer);
  }, []);
  const [flow, setFlow] = useState(defaultExperienceFlow(experience.event));

  const [ready, setReady] = useState(false),
    [contextError, setContextError] = useState("");
  const [dataset, setDataset] = useState<ActiveLaunchDataset>();
  const selection = { ...eventSelection, datasetId: dataset?.id };
  const mode = dataset?.mode;
  const [registration, setRegistration] = useState<EventNetworkRegistration | null>(null),
    [token, setToken] = useState("");
  const hub=useEncounters(network,experience.event==="19-aralik-2026"&&dataset?.id&&token?dataset.id+token:"");
  // Everyone who is registered joins Five automatically; teams form on the server (40 people, then late teams).
  const autoJoin = useRef("");
  useEffect(() => {
    const d = hub.data;
    if (!d || d.me || hub.busy) return;
    const open = d.mode === "collect" || (d.mode === "manual" && !d.round) || (d.mode === "active" && d.guided === 3 && !d.poll);
    const key = `${d.round}-${d.mode}-${d.guided}`;
    if (!open || autoJoin.current === key) return;
    autoJoin.current = key;
    // A busy or failed join is retried on the next poll instead of leaving the phone outside Five.
    void hub.run("join", {}).then(ok => { if (!ok) autoJoin.current = ""; }).catch(() => { autoJoin.current = ""; });
  }, [hub.data, hub.busy]);
  const [tab, setTab] = useState<Tab>("home");
  // While Five voting is open, everyone stays on the voting screen; other sections are closed.
  // Organizer focus (Wordcloud) wins over the Five voting lock.
  const focusWordcloud = (hub.data as { focus?: string } | undefined)?.focus === "wordcloud";
  const votingOpen = hub.data?.poll === "open" && !focusWordcloud;
  useEffect(() => {
    if (focusWordcloud && tab !== "poll") setTab("poll");
    else if (votingOpen && tab !== "five") setTab("five");
  }, [votingOpen, focusWordcloud, tab]);
  useEffect(() => {
    if (hub.data?.guided && (tab === "match" || tab === "five")) {
      setTab(hub.data.guided === 3 ? "five" : "match");
    }
  }, [hub.data?.guided, tab]);
  const openedPreview=useRef(false)
  useEffect(()=>{
    if(!registration || mode!=="demo" || openedPreview.current || experience.event!=="19-aralik-2026")return
    openedPreview.current=true
    const screen=new URLSearchParams(location.search).get("screen")
    if(screen==="route"||screen==="poll"||screen==="five"||screen==="match")setTab(screen)
  },[registration,mode,experience.event])
  useEffect(() => { window.scrollTo(0, 0); }, [tab]);
  const [routeRequest, setRouteRequest] = useState(0);
  const [rematchCall, setRematchCall] = useState(0);
  const closeRematchCall = () => {
    try { localStorage.setItem(`notwork-rematch-seen:${experience.event}`, String(rematchCall)); } catch { /* private mode */ }
    setRematchCall(0);
  };
  const [routeUnread, setRouteUnread] = useState(0);
  useEffect(() => {
    if (!token || !dataset?.id) return;
    let active = true;
    const refresh = () => {
      if (!document.hidden) void network("routeInbox", {}).then(data => { if (active) setRouteUnread(data.unread || 0); }).catch(() => {});
    };
    refresh(); const timer = setInterval(refresh, 8000);
    return () => { active = false; clearInterval(timer); };
  }, [token, dataset?.id]);

  const orderedApps = (experience.event === "19-aralik-2026" ? [...flow.apps].sort((a, b) => Number(b === "poll") - Number(a === "poll")) : flow.apps)
    .filter(app => !(matchRouteOnly && app === "poll"));
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [signInNotice, setSignInNotice] = useState("");
  const [deviceResume, setDeviceResume] = useState(false);
  const [signInLink, setSignInLink] = useState("");
  useEffect(() => {
    const hash = new URLSearchParams(location.hash.slice(1));
    const link = hash.get("sign-in");
    if (link) {
      setSignInLink(link);

    }
  }, []);
  const [jobTitle, setJobTitle] = useState("");
  const [registrationStep, setRegistrationStep] = useState(0);
  const [responses, setResponses] = useState(["", "", ""]);
  const [category, setCategory] = useState("");
  const [aiConsent, setAiConsent] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState<File>();
  const [photoNotice, setPhotoNotice] = useState("");
  const registrationQuestion = flow.questions[registrationStep - 1];
  const [avatar, setAvatar] = useState("");
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState("");
  const [editingVote, setEditingVote] = useState(false);
  const [voteReminder, setVoteReminder] = useState(false);
  const [selfieStatus, setSelfieStatus] = useState("");
  const [selfie, setSelfie] = useState("");
  const [consent, setConsent] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [complete, setComplete] = useState(false);
  const [group, setGroup] = useState<EventNetworkMatchGroup | null>(null),
    [waiting, setWaiting] = useState(""),
    [expanded, setExpanded] = useState(false);
  const [messages, setMessages] = useState<{ id: string; name: string; text: string }[]>([]),
    [text, setText] = useState("");
  const [poll, setPoll] = useState<PollPayload | null>(null),
    [answers, setAnswers] = useState<string[]>([]),
    [question, setQuestion] = useState(0);
  const pollLength = poll?.config.questions.length ?? 1;
  const pollQuestion = poll?.config.questions[Math.min(question, pollLength - 1)];
  useEffect(() => {
    setQuestion(0);
    setAnswers([]);
  }, [poll?.config.questionVersion]);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    void (async () => {
      try {
        const [savedFlow, currentDataset] = await Promise.all([
          getLaunchFlow().catch(() => defaultExperienceFlow(experience.event)),
          fetchActiveLaunchDataset(),
        ]);
        if (!alive.current) return;
        setFlow(savedFlow);
        setDataset(currentDataset);
        const currentSelection = { ...eventSelection, datasetId: currentDataset.id };
        const saved = readDeviceStorage(tokenKeyFor(currentDataset.id));
        // Cookie backup also restores a session when browser storage was cleared.
        if (!saved) {
          try {
            const response = await fetch("/api/event-products/network", { method: "POST", headers: { "content-type": "application/json" },
              body: JSON.stringify({ ...currentSelection, action: "launchDeviceResume" }) });
            if (response.ok) {
              const recovered = await response.json();
              if (alive.current) { accept(recovered, currentDataset.id); setReady(true); }
              return;
            }
          } catch { /* Registration stays available during transient failures. */ }
        }
        const draft = readDeviceStorage(draftKeyFor(currentDataset.id));
        if (draft) {
          try {
            setName(JSON.parse(draft).name || "");
          } catch {
            /* Invalid draft never blocks entry. */
          }
        }
        if (saved) {
          try {
            const r = await getEventNetworkMe(saved, currentSelection);
            if (!alive.current) return;
            setRegistration(r);
            setToken(saved);
          } catch (e) {
            if (e instanceof Error && sessionLost(e.message)) relogin();
            else setError("Önceki etkinlik oturumuna ulaşılamadı. Tekrar giriş yapabilirsin.");
          }
        } else {
          try {
            const profile = await getMyMemberProfile();
            if (profile && alive.current) {
              const [firstName, ...last] = profile.name.split(" ");
              setName([firstName, ...last].join(" "));
              setAvatar(profile.photoUrl || "");
              try {
                const r = await resumeEventNetwork(currentSelection);
                if (r.accessToken && alive.current) accept(r, currentDataset.id);
              } catch {
                // A member without an event registration can use the prefilled name.
              }
            }
          } catch {
            /* Guests use event registration. */
          }
        }
        if (alive.current) setReady(true);
      } catch (e) {
        if (alive.current) setContextError(e instanceof Error ? e.message : "Etkinlik yüklenemedi");
      }
    })();
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(() => {
    if (ready && !registration) {
      try { localStorage.setItem(draftKeyFor(dataset?.id), JSON.stringify({ name })); } catch { /* Draft storage is optional. */ }
    }
  }, [name, ready, registration, dataset?.id]);

  useEffect(() => {
    if (!dataset) return;
    let current = true;
    let pending = false;
    const check = async () => {
      if (document.hidden || pending) return;
      pending = true;
      try {
        const active = await fetchActiveLaunchDataset();
        if (!current) return;
        if (active.id !== dataset.id) location.reload();
        else setDataset(active);
      } catch {
        // Keep the current session during temporary network interruptions.
      } finally {
        pending = false;
      }
    };
    const timer = setInterval(check, 12000 + Math.round(Math.random() * 6000));
    document.addEventListener("visibilitychange", check);
    return () => {
      current = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [dataset?.id]);

  // A phone can keep a session the server no longer accepts (removed or expired registration).
  // Drop it and show the e-mail sign-in instead of leaving the person stuck on an old profile.
  function relogin(message = "Oturumunu yenilememiz gerekiyor. Kayıt olurken yazdığın e-postayla tekrar giriş yap.") {
    try {
      localStorage.removeItem(tokenKeyFor(dataset?.id));
    } catch { /* Storage can be disabled. */ }
    setToken("");
    setRegistration(null);
    setError("");
    setSignInNotice(message);
    setDeviceResume(true);
  }
  const sessionLost = (message: string) => /Etkinlik oturumu gerekli|Kayıt bulunamadı|Etkinlik kaydını kontrol et/.test(message);
  useEffect(() => {
    if (registration && error && sessionLost(error)) relogin();
  }, [error, registration]);
  function accept(r: EventNetworkRegistration, id = dataset?.id) {
    if (!r.accessToken) throw Error("Oturum anahtarı alınamadı");
    try {
      localStorage.setItem(tokenKeyFor(id), r.accessToken);
      localStorage.removeItem(draftKeyFor(id));
    } catch { /* The server also sets a device cookie. */ }
    setToken(r.accessToken);
    setRegistration(r);
  }
  async function openProfileEditor() {
    setBusy(true); setProfileNotice("");
    try {
      const { registration: r, email: contactEmail } = await network("launchProfile", {});
      setName(`${r.profile.firstName} ${r.profile.lastName}`.trim());
      setEmail(contactEmail); setJobTitle(r.jobTitle || "");
      setResponses([r.intro || "", r.offersDetail || "", r.needs || ""]);
      setCategory(r.offers[0] || flow.categories[0]); setAiConsent(r.aiConsent?.analysis === true);
      setEditingProfile(true);
    } catch (e) { setProfileNotice(e instanceof Error ? e.message : "Profil açılamadı."); }
    finally { setBusy(false); }
  }
  async function saveProfile() {
    setBusy(true); setProfileNotice("");
    try {
      const result = await network("launchProfileUpdate", { firstName: name.trim(), email: email.trim(), jobTitle,
        intro: responses[0], offersDetail: responses[1], needs: responses[2], offers: [category], aiAnalysisConsent: aiConsent });
      accept(result.registration);
      setEditingProfile(false); setProfileNotice("Bilgilerin güncellendi.");
      void loadMatch().catch(() => {});
    } catch (e) { setProfileNotice(e instanceof Error ? e.message : "Kaydedilemedi."); }
    finally { setBusy(false); }
  }
  async function submit() {
    setError("");
    setBusy(true);
    try {
      const r = await network("launchGuest", {
        firstName: name.trim(), email: email.trim(), eventConsent: consent,
        jobTitle, intro: responses[0], offersDetail: responses[1], needs: responses[2],
        offers: [category || flow.categories[0]], aiAnalysisConsent: aiConsent,
      });
      accept(r);
      if (profilePhoto && r.accessToken) void saveProfilePhoto(profilePhoto, r.accessToken);
      setComplete(true);
      setTimeout(() => setComplete(false), 1800);
    } catch (e) {
      if (e instanceof Error && "status" in e && e.status === 409) {
        setDeviceResume(true);
        setError("Bu e-postayla zaten kaydın var. Mevcut kaydınla devam etmek için oturumu aç.");
      } else {
        setError(e instanceof Error ? e.message : "Kayıt tamamlanamadı");
      }
    } finally {
      setBusy(false);
    }
  }
  async function loadMatch() {
    const r = await getEventNetworkMatch(token, selection);
    if (!alive.current) return;
    setGroup(r.group || null);
    // The organizer asked everyone to move to a new group: show it once per call.
    const callAt = (r as { rematchCallAt?: number }).rematchCallAt || 0;
    if (callAt && r.group) {
      const seenKey = `notwork-rematch-seen:${experience.event}`;
      try { if (Number(localStorage.getItem(seenKey) || 0) < callAt) setRematchCall(callAt); } catch { setRematchCall(callAt); }
    }
    setRegistration(r.registration);
    setWaiting(
      r.status === "ready"
        ? ""
        : (r as { waitingReason?: string }).waitingReason === "time"
          ? `Eşleşmeler ${new Date((r as { startsAt?: string }).startsAt || "").toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" })}’da otomatik başlayacak. Kaydın hazır; o saatte grubun burada görünecek. Bu arada tanışmak istediklerine not bırakabilirsin.`
        : (r as { waitingReason?: string }).waitingReason === "threshold"
          ? `İlk ${(r as { startThreshold?: number }).startThreshold ?? 20} kişi kaydını tamamladığında eşleşmeler otomatik başlayacak.`
        : (r as { waitingReason?: string }).waitingReason === "matching"
          ? "Eşleşmeler hazırlanıyor. Birazdan grubun burada."
        : (r as { waitingReason?: string }).waitingReason === "admin"
          ? "Herkes hazır olduğunda organizatör eşleştirmeyi başlatacak."
          : `Havuzda ${r.waitingCount ?? 1} kişi var. Uygun bir üçlü oluştuğunda eşleşmen hazır olacak.`,
    );
  }
  useEffect(() => {
    if (hub.data?.guided || (tab !== "match" && tab !== "home") || !token) return;
    let pending = false;
    let active = true;
    const refresh = async () => {
      if (document.hidden || pending) return;
      pending = true;
      try {
        await loadMatch();
      } catch (error) {
        if (active) setError(error instanceof Error ? error.message : "Eşleşme yüklenemedi");
      } finally {
        pending = false;
      }
    };
    void refresh();
    const timer = setInterval(refresh, 10000 + Math.floor(Math.random() * 4000));
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [tab, token, dataset?.id, hub.data?.guided]);
  useEffect(() => {
    if (hub.data?.guided || !group || tab !== "match") {
      setMessages([]);
      return;
    }
    let current = true;
    const refresh = async () => {
      if (document.hidden) return;
      try {
        const rows = await network("chatRead", { groupId: group.id });
        if (current) setMessages(rows);
      } catch (e) {
        if (current) setError(e instanceof Error ? e.message : "Sohbet yüklenemedi");
      }
    };
    setMessages([]);
    void refresh();
    const timer = setInterval(refresh, 7000 + Math.floor(Math.random() * 4000));
    return () => {
      current = false;
      clearInterval(timer);
    };
  }, [tab, group?.id, token, hub.data?.guided]);
  useEffect(() => {
    if (!token) return;
    let active = true;
    void network("launchProfilePhoto", {}).then(({ photo }) => {
      if (active && photo) setAvatar(photo);
    }).catch(() => {});
    return () => { active = false; };
  }, [token, dataset?.id]);

  async function saveProfilePhoto(file: File, accessToken: string) {
    setPhotoNotice("Fotoğraf yükleniyor…");
    try {
      if (!file.type.startsWith("image/") || file.size > 12_000_000) throw Error("12 MB altında bir fotoğraf seç.");
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 256 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      if (!context) { bitmap.close(); throw Error("Fotoğraf işlenemedi."); }
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      let photo = canvas.toDataURL("image/jpeg", 0.68);
      for (const quality of [0.55, 0.42, 0.28]) {
        if (photo.length <= 40000) break;
        photo = canvas.toDataURL("image/jpeg", quality);
      }
      if (photo.length > 40000) throw Error("Fotoğraf küçültülemedi.");
      await network("launchProfilePhoto", { accessToken, photoDataUrl: photo });
      setAvatar(photo);
      setPhotoNotice("");
    } catch {
      setPhotoNotice("Profil fotoğrafı yüklenemedi.");
    }
  }

  async function network(action: string, rest: Record<string, unknown>) {
    const r = await fetch("/api/event-products/network", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        event: novemberEventSlug,
        datasetId: dataset?.id,
        action,
        accessToken: token,
        ...rest,
      }),
    });
    if (!r.ok) {
      const message = await r.text();
      if (token && !/^launch(Guest|SignIn|SignInComplete|DeviceResume)$/.test(action) && sessionLost(message)) relogin();
      throw Object.assign(new Error(message), { status: r.status });
    }
    return r.json();
  }
  function clearSignInLink() {
    setSignInLink("");
    history.replaceState(history.state, "", location.pathname + location.search);
  }
  async function recoverSession(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSignInNotice("");
    try {
      if (!signInLink) {
        try {
          const result = await network("launchDeviceResume", {email:email.trim(),accessToken:token || readDeviceStorage(tokenKeyFor(dataset?.id)) || ""});
          accept(result); return;
        } catch { /* New device: the owner of the address gets a one-time link. */ }
        await network("launchSignIn", { email: email.trim() });
        setSignInNotice("Bu adresle kaydın varsa giriş bağlantısını gönderdik. 15 dakika içinde aç; gelmezse etkinlik ekibinden girişini açmasını iste.");
        return;
      }
      const result = await network("launchSignInComplete", { accessToken: signInLink });
      accept(result);
      clearSignInLink();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Giriş yapılamadı.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (experience.notwork || tab !== "poll" || !token) return;
    let current = true;
    const refresh = () => {
      if (!document.hidden)
        void pollRequest(novemberEventSlug, { accessToken: token, datasetId: dataset?.id })
          .then((r) => {
            if (current) setPoll(r);
          })
          .catch((e) => {
            if (current) setError(e.message);
          });
    };
    refresh();
    const timer = setInterval(refresh, 10000);
    return () => {
      current = false;
      clearInterval(timer);
    };
  }, [tab, token, dataset?.id]);
  async function rotate() {
    if (!group) return;
    setBusy(true);
    setError("");
    try {
      await rotateEventNetworkMatch(token, group.id, selection);
      await loadMatch();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Yeni eşleşme alınamadı");
    } finally {
      setBusy(false);
    }
  }
  const announcement = dataset?.bulletin?.announcement;
  const voteNotice = dataset?.bulletin?.vote;
  const hasCurrentVote = poll?.submitted && poll.config.questionVersion === voteNotice?.version;
  function openVotes() {
    setVoteReminder(!experience.notwork);
    setTab("poll");
  }

  async function uploadSelfie(file?: File) {
    if (!file || !group) return;
    setSelfieStatus("Yükleniyor…");
    try {
      if (!file.type.startsWith("image/") || file.size > 12_000_000) throw Error("12 MB altı bir fotoğraf seç.");
      const image = await createImageBitmap(file);
      const scale = Math.min(1, 760 / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext("2d");
      if (!context) { image.close(); throw Error("Fotoğraf işlenemedi."); }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      image.close();
      const photo = canvas.toDataURL("image/jpeg", .7);
      await network("groupSelfie", { groupId: group.id, photoDataUrl: photo });
      setSelfie(photo);
      setSelfieStatus("Grup selfien kaydedildi.");
    } catch (error) {
      setSelfieStatus(error instanceof Error ? error.message : "Fotoğraf kaydedilemedi.");
    }
  }
  useEffect(() => { setSelfieStatus(""); setSelfie(""); }, [group?.id]);
  return (
    <div data-experience={registration ? tab : undefined} className={`launch-space ${!registration ? "ls-entry-active" : ""}`}>
      {experience.event === "19-aralik-ankara-2026" && (
        <CommunityInvite storageKey="notwork-ankara-whatsapp-invite" city="Ankara"
          url="https://chat.whatsapp.com/CT7X148PDrXLOvcU6BDgVD" />
      )}
      {introVisible && <div className="ls-welcome-portal" aria-hidden="true"><div className="ls-welcome-mark"><NodeMark /><strong>nodes</strong><small>by notwork</small></div></div>}
      <header className="ls-header">
        <a href={experience.path} className="ls-brand">
          {experience.notwork ? <img src="/brand/notwork-logo.png" alt="notwork" style={{width:72}} /> : <><NodeMark /><span>nodes<small>by notwork</small></span></>}
        </a>
        <span className="ls-demo">{flow.organizerName}</span>
      </header>
      <main className="ls-main">
        <div className="ls-program-ticker" aria-label="Etkinlik akışı">
          <div className="ls-program-track">
            {[false, true].map((copy) => (
              <div className="ls-program-items" key={String(copy)} aria-hidden={copy || undefined}>
                {flow.schedule.map(({ time, label }, index) => (
                  <span key={index}>{time && time.replace(":", ".") + " · "}{label}</span>
                ))}
              </div>
            ))}
          </div>
        </div>
        {(announcement || (!experience.notwork && voteNotice && !hasCurrentVote && tab !== "poll")) && (
          <div className="ls-bulletins" aria-live="polite">
            {announcement && (
              <section className="ls-bulletin ls-ticker">
                <strong>Duyuru</strong>
                <div><p>{announcement.text}</p></div>
              </section>
            )}
            {!experience.notwork && voteNotice && !hasCurrentVote && tab !== "poll" && (
              <section className="ls-bulletin">
                <strong>Oylama açık</strong>
                <p>{voteNotice.title}</p>
                {registration ? (
                  <button
                    className="ls-secondary"
                    onClick={() => {
                      openVotes();
                    }}
                  >
                    Oy kullan <ArrowRight size={15} />
                  </button>
                ) : (
                  <small className="ls-caption">
                    Etkinliğe giriş yaptıktan sonra oy verebilirsin.
                  </small>
                )}
              </section>
            )}
          </div>
        )}
        {tab === "poll" && voteReminder && (
          <div className="ls-person-overlay">
            <section className="ls-profile-sheet" role="dialog" aria-modal="true" aria-label={flow.votesLabel}>
              <h2>{flow.votesLabel}</h2>
              <p>{flow.voteReminder}</p>
              <button autoFocus className="ls-primary ls-dialog-action" onClick={() => setVoteReminder(false)}>Anladım</button>
            </section>
          </div>
        )}
        {contextError ? (
          <div className="ls-panel">
            <h1>Etkinlik yüklenemedi.</h1>
            <p>{contextError}</p>
            <button onClick={() => location.reload()}>Tekrar dene</button>
          </div>
        ) : !ready ? (
          <div className="ls-center">
            <div className="ls-orbit">
              <NodeMark />
            </div>
            <p>Alanını hazırlıyoruz…</p>
          </div>
        ) : signInLink || (deviceResume && !registration) ? (
          <section className="ls-enter">
            <LaunchEventHeader flow={flow} />
            <form className="ls-form ls-panel ls-entry-form ls-return-form" onSubmit={recoverSession}>
              <h1>Etkinliğe geri dön</h1>
              <p className="ls-entry-description">{signInLink ? "Bağlantın hazır, kaydına dönebilirsin." : "Kayıt olurken yazdığın e-postayı yaz. Yeni bir cihazdaysan sana giriş bağlantısı gönderelim."}</p>
              {!signInLink && <label>E-posta
                <input type="email" required autoComplete="email" placeholder="E-posta adresin" value={email}
                  onChange={(event) => setEmail(event.target.value)} />
              </label>}
              <button className="ls-primary" disabled={busy}>
                {busy ? "Bekle…" : signInLink ? "Oturumu aç" : "Devam et"}
              </button>
              <button type="button" className="ls-secondary" onClick={() => {
                clearSignInLink(); setDeviceResume(Boolean(signInLink)); setSignInNotice(""); setError("");
              }}>{signInLink ? "Yeni bağlantı iste" : "Kayıt ekranına dön"}</button>
              {signInNotice && <p className="ls-caption" role="status">{signInNotice}</p>}
            </form>
          </section>
        ) : !registration && experience.event === "14-aralik-2026" ? (
          <section className="ls-enter">
            <LaunchEventHeader flow={flow} />
            <form className="ls-form ls-panel ls-entry-form" onSubmit={event => { event.preventDefault(); void submit(); }}>
              <h1>Hoş geldin</h1>
              <p>İsmini yaz, etkinlikteki insanları keşfet.</p>
              <label>Kullanıcı adın / ad soyad<input required maxLength={100} autoComplete="name" value={name} onChange={event => setName(event.target.value)} /></label>
              <label className="ls-entry-consent"><input type="checkbox" required checked={consent} onChange={event => setConsent(event.target.checked)} /><span><a href="/kvkk" target="_blank" rel="noreferrer">Etkinlik aydınlatma metnini</a> okudum ve katılımı onaylıyorum.</span></label>
              <button className="ls-primary" disabled={busy}>{busy ? "Açılıyor…" : "Etkinliğe gir"}</button>
            </form>
          </section>
        ) : !registration ? (
          <section className="ls-enter">
            <LaunchEventHeader flow={flow} />
            <form className="ls-form ls-panel ls-entry-form" onSubmit={(event) => {
              event.preventDefault();
              if (busy) return;
              if (registrationStep < 4) setRegistrationStep(registrationStep + 1);
              else if (consent) void submit();
            }}>
              {registrationStep > 0 && <button type="button" className="ls-secondary" onClick={() => setRegistrationStep(registrationStep - 1)}>Geri</button>}
              <p className="ls-caption">{registrationStep + 1} / 5</p>
              {registrationStep === 0 && <p className="ls-welcome-message">Her etkinliğin merkezinde sen varsın.</p>}
              <h1>{registrationStep === 0 ? "Hoş geldin" : registrationQuestion?.title || "Tanışmaya hazırsın"}</h1>
              {registrationStep === 0 && <>
                <p className="ls-muted">{flow.welcomeText}</p>
                <button type="button" className="ls-secondary" onClick={() => setDeviceResume(true)}>Kaydım var</button>
                <label>Adın ve soyadın
                  <input required maxLength={100} autoComplete="name" value={name}
                    onChange={(event) => setName(event.target.value)} />
                </label>
                <label>E-posta
                  <input required type="email" maxLength={120} autoComplete="email" value={email}
                    onChange={(event) => setEmail(event.target.value)} />
                </label>
              </>}
              {registrationQuestion && <>
                {registrationStep === 1 && <>
                  <aside className="ls-profile-example" aria-label="Örnek profil">
                    <small>ÖRNEK PROFİL</small><strong>Ece Yılmaz · Ürün tasarımcısı</strong>
                    <p>“Karmaşık fikirleri insanların kolayca kullanabildiği ürünlere dönüştürüyorum.”</p>
                  </aside>
                  <label className="ls-question-field" data-profile-field="title">Unvanın / yaptığın iş
                    <input required maxLength={100} placeholder="Örn. Ürün tasarımcısı" value={jobTitle} onChange={event => setJobTitle(event.target.value)} />
                  </label>
                  <p className="ls-caption">Unvanının yanına seni anlatan bir cümle ekle. Ne yaptığını kendi sözlerinle anlat.</p>
                </>}

                <label className="ls-question-field" data-profile-field={registrationStep === 1 ? "intro" : registrationStep === 2 ? "offers" : "needs"}>{registrationQuestion.label}
                  {registrationQuestion.options.length > 0 ? (
                    <select required value={responses[registrationStep - 1]} onChange={(event) =>
                      setResponses((current) => current.map((value, index) => index === registrationStep - 1 ? event.target.value : value))}>
                      <option value="">Seç</option>
                      {registrationQuestion.options.map((option) => <option key={option}>{option}</option>)}
                    </select>
                  ) : (
                    <textarea required maxLength={1000} placeholder={registrationQuestion.placeholder}
                      value={responses[registrationStep - 1]} onChange={(event) =>
                        setResponses((current) => current.map((value, index) => index === registrationStep - 1 ? event.target.value : value))} />
                  )}
                </label>
                {registrationStep === 2 && <label>{flow.categoryLabel}
                  <select value={category || flow.categories[0]} onChange={(event) => setCategory(event.target.value)}>
                    {flow.categories.map((option) => <option key={option}>{option}</option>)}
                  </select>
                </label>}
              </>}
              {registrationStep === 4 && <>
                <label>Profil fotoğrafı · isteğe bağlı
                  <input type="file" accept="image/*" onChange={(event) => setProfilePhoto(event.target.files?.[0])} />
                </label>
                <label className="ls-check">
                  <input type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)} />
                  <span>Adımın ve eklediğim fotoğrafın katılımcılara görünmesini, yanıtlarımın eşleşmede kullanılmasını kabul ediyorum. <a href="/kvkk" target="_blank" rel="noreferrer">Aydınlatma metni</a></span>
                </label>
                <label className="ls-check">
                  <input type="checkbox" checked={aiConsent} onChange={(event) => setAiConsent(event.target.checked)} />
                  <span>İsteğe bağlı · katkı ve ihtiyaç yanıtlarım OpenAI ile tanışma önerilerinde kullanılabilir.</span>
                </label>
              </>}
              <button className="ls-primary" disabled={busy || (registrationStep === 4 && !consent)}>
                {busy ? "Kaydediliyor…" : registrationStep === 4 ? flow.registerLabel : flow.nextLabel} <ArrowRight size={18} />
              </button>
              {mode === "demo" && <p className="ls-caption">Demo · yalnızca örnek bilgiler kullan.</p>}
            </form>
          </section>
        ) : (
          <>
            {tab === "home" || tab === "route" ? (
              <section className="ls-enter">
                <LaunchSpaceArea
                  openRoute={tab === "route"}
                  onRouteChange={active => setTab(active ? "route" : "home")}
                  routeRequest={routeRequest}
                  unreadMessages={routeUnread}
                  event={novemberEventSlug}
                  token={token}
                  goal={registration.needs}
                  firstName={registration.profile.firstName}
                  avatar={avatar}
                  flow={flow}
                  datasetId={dataset?.id}
                >
                  <div className="ls-person">
                    <div className="ls-avatar">{avatar ? <img src={avatar} alt="Profil fotoğrafın" /> : registration.profile.firstName[0]}</div>
                    <div>
                      <strong>
                        {registration.profile.firstName} {registration.profile.lastName}
                      </strong>
                      {registration.jobTitle && <small>{registration.jobTitle}</small>}
                      <p>{registration.intro}</p>
                    </div>
                    <span className="ls-code">{registration.participant.publicCode}</span>
                    <button type="button" className="ls-secondary ls-profile-edit-inline" disabled={busy} onClick={openProfileEditor}>Düzenle</button>
                  </div>

                  {editingProfile && <form className="ls-profile-editor ls-profile-modal" onSubmit={e => { e.preventDefault(); void saveProfile(); }}>
                    <h2>Profil bilgilerin</h2>
                    <label>Ad soyad<input required maxLength={100} value={name} onChange={e => setName(e.target.value)} autoComplete="name" /></label>
                    <label>E-posta<input type="email" maxLength={120} value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label>
                    <label data-profile-field="title">Ünvan / yaptığın iş<input required maxLength={100} value={jobTitle} onChange={e => setJobTitle(e.target.value)} /></label>
                    <label>Alan<select value={category} onChange={e => setCategory(e.target.value)}>{Array.from(new Set([category, ...flow.categories])).filter(Boolean).map(c => <option key={c}>{c}</option>)}</select></label>
                    {["Kendini tanımlayan cümle", "Paylaşabileceklerin", "Bu buluşmada aradığın"].map((label, index) => <label key={label} data-profile-field={["intro", "offers", "needs"][index]}>{flow.questions[index]?.label || label}<textarea maxLength={4000} rows={3} value={responses[index]} onChange={e => setResponses(values => values.map((v, i) => i === index ? e.target.value : v))} /></label>)}
                    <label>Profil fotoğrafı · seçince kaydedilir<input type="file" accept="image/*" onChange={e => { const file = e.target.files?.[0]; if (file) void saveProfilePhoto(file, token); }} /></label>
                    {avatar && <button type="button" className="ls-secondary" onClick={async () => { try { await network("launchProfilePhoto", { photoDataUrl: "" }); setAvatar(""); setPhotoNotice("Fotoğraf kaldırıldı."); } catch { setPhotoNotice("Fotoğraf kaldırılamadı."); } }}>Fotoğrafı kaldır</button>}
                    <label className="ls-editor-consent"><input type="checkbox" checked={aiConsent} onChange={e => setAiConsent(e.target.checked)} />Gelişmiş network deneyimini aç</label>
                    <div className="ls-editor-actions"><button type="submit" disabled={busy}>{busy ? "Kaydediliyor…" : "Değişiklikleri kaydet"}</button><button type="button" className="ls-secondary" disabled={busy} onClick={() => setEditingProfile(false)}>Vazgeç</button></div>
                  </form>}
                  {profileNotice && <p role="status">{profileNotice}</p>}
                  {photoNotice && <p role="status" className="ls-caption">{photoNotice}</p>}
                  <button
                    type="button"
                    className="ls-secondary"
                    style={{ width: "100%", marginTop: 10 }}
                    onClick={async () => {
                      // Open the tab first so the phone does not block it as a pop-up.
                      const tab = window.open("", "_blank");
                      try {
                        const r = (await network("telegramLink", {})) as { url?: string };
                        if (r?.url) { if (tab) tab.location.href = r.url; else location.href = r.url; }
                        else { tab?.close(); setProfileNotice("Telegram bildirimleri şu an kullanılamıyor."); }
                      } catch { tab?.close(); }
                    }}
                  >
                    📲 Telegram'dan bildirim al · duyurular, tanışma istekleri, mesajlar
                  </button>
                  <p className="ls-section-label">BU BULUŞMADAKİ DENEYİMLERİN</p>
                  <div className="ls-apps">
                    {orderedApps.map((app) => (
                      <button
                        key={app}
                        data-app={app}
                        onClick={() => {
                          setError("");
                          if (app === "poll") openVotes();
                          else setTab(app);
                        }}
                      >
                        <span className={app === "match" ? "ls-app-icon" : "ls-app-icon ls-lilac"}>
                          {app === "match" ? <Network /> : <Radio />}
                        </span>
                        <h2>{app === "match" ? "Match" : flow.votesLabel}</h2>
                        <p>
                          {app === "match"
                            ? "Yeni bir gruba katıl ve sohbeti başlat."
                            : experience.notwork ? "Bir kelime paylaş, sahnedeki ortak hikâyeye katıl." : "Firma sunumları için oyunu kullan."}
                        </p>
                        <ArrowRight />
                      </button>
                    ))}
                    {experience.event === "19-aralik-2026" && <button data-app="five" onClick={() => setTab("five")}><span className="ls-app-icon ls-lilac"><Layers /></span><h2>Five</h2><p>{hub.data?.mode==="collect"?"Üç soruyu yanıtla, turdaki yerini al.":hub.data?.mode==="active"?"Masanı ve tur süresini gör.":"Kendi masanı oluştur veya bir masaya katıl."}</p><ArrowRight /></button>}
                  </div>
                  {experience.event==="19-aralik-2026"&&<Pool hub={hub} demo={mode==="demo"}/>}
                  {experience.notwork && <Games players={hub.data?.table?.members?.map(m => m.name) ?? group?.members?.map(m => m.name) ?? []} />}
                  <button className="ls-secondary ls-relogin" onClick={() => relogin("Kayıt olurken yazdığın e-postayla giriş yap.")}>
                    Bu sen değil misin? Tekrar giriş yap
                  </button>
                </LaunchSpaceArea>
              </section>
            ) : tab === "five" ? (
              <section className="ls-enter">{hub.data?.mode==="manual" && !hub.data?.guided ? <section className="ls-panel" role="status"><h2>Five</h2><p>Five’a katıldın. Organizatör masaları oluşturduğunda grubun, buluşma noktan ve görevin burada görünecek.</p><p className="ls-caption">{hub.data?.count ? `Şu an ${hub.data.count} kişi Five’da.` : ""}</p></section> : <Round faces={{event:novemberEventSlug,datasetId:dataset?.id,token}} key={hub.data?.round} hub={hub}/>}</section>
            ) : tab === "match" ? (
              <section className="ls-enter">
                {hub.data?.guided ? <Round faces={{event:novemberEventSlug,datasetId:dataset?.id,token}} key={hub.data.round} hub={hub}/> : !group ? (
                  <MatchWaiting message={waiting || "Sana uygun bağlantıları arıyoruz…"} refresh={() => void loadMatch().catch((e) => setError(e.message))} />
                ) : (
                  <>
                    <section className="ls-panel ls-match-group" aria-label="Eşleşme grubun">
                    <div className="ls-match-heading">
                      <div>
                        <p className="ls-caption">MATCH · GRUBUN</p>
                        <h1>{group.groupName}</h1>
                      </div>
                      <button className="ls-secondary" onClick={() => setExpanded(true)}>
                        Grup adını büyüt
                      </button>
                    </div>
                    <div className="ls-members">
                      {group.members.map((m) => (
                        <div key={m.participantId}>
                          <LaunchAvatar event={novemberEventSlug} datasetId={dataset?.id} token={token} id={m.participantId} name={m.name} />
                          <strong>
                            {m.name}
                            {m.isCurrentUser ? " · sen" : ""}
                          </strong>
                          <small className="ls-member-code">{m.publicCode}</small>
                          {m.jobTitle && <small className="ls-member-title" data-profile-field="title">{m.jobTitle}</small>}
                          {m.intro && <details className="ls-member-intro" data-profile-field="intro"><summary aria-label={`${m.name} tanıtımını aç`}>Tanıtım</summary><p>{m.intro}</p></details>}
                          {m.isPhotoOwner ? (
                            <span className="ls-photo-badge">
                              <Camera size={12} />
                              Fotoğrafçı
                            </span>
                          ) : null}
                        </div>
                      ))}
                    </div>
                    <div className="ls-match-purpose">
                      <h2>Neden eşleştiniz?</h2>
                      <p className="ls-muted">{group.aiAnalysis || group.reason}</p>
                    </div>
                    </section>
                    <Cards key={group.id} group={group} hub={hub}/>
                    <section className="ls-chat">
                      <h2>
                        <MessageCircle size={18} />
                        Grup sohbeti
                      </h2>
                      <p className="ls-caption">Yalnızca bu eşleşmedeki kişiler görebilir.</p>
                      <div className="ls-messages" aria-live="polite">
                        {messages.length ? (
                          messages.map((m) => (
                            <p key={m.id}>
                              <strong>{m.name}</strong>
                              <span>{m.text}</span>
                            </p>
                          ))
                        ) : (
                          <p className="ls-muted">İlk selam senden gelsin.</p>
                        )}
                      </div>
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          setBusy(true);
                          setError("");
                          try {
                            const rows = await network("chatSend", {
                              groupId: group.id,
                              message: text.trim(),
                              messageId: crypto.randomUUID(),
                            });
                            setMessages(rows);
                            setText("");
                          } catch (e) {
                            setError(e instanceof Error ? e.message : "Mesaj gönderilemedi");
                          } finally {
                            setBusy(false);
                          }
                        }}
                      >
                        <input
                          aria-label="Grubuna mesaj"
                          placeholder="Nerede buluşalım?"
                          maxLength={500}
                          required
                          value={text}
                          onChange={(e) => setText(e.target.value)}
                        />
                        <button disabled={busy || !text.trim()} aria-label="Gönder">
                          <Send size={18} />
                        </button>
                      </form>
                    </section>
                    <MatchRating key={group.id} initialRating={group.myRating} onRate={rating => network("rateMatch", { groupId: group.id, rating })} />
                    <section className="ls-panel ls-rematch-panel">
                      <h2>Yeni eşleşme</h2>
                      {flow.showSelfie && (
                        <div className="ls-group-selfie">
                          <label className="ls-secondary ls-selfie-button">
                            <Camera size={17} aria-hidden="true" /> Fotoğraf çek
                            <input type="file" accept="image/*" capture="user" aria-label="Grup selfiesi"
                              onChange={(event) => void uploadSelfie(event.target.files?.[0])} />
                          </label>
                          <p className="ls-caption">Grup selfiesi · isteğe bağlı</p>
                          {selfie && <img className="ls-selfie-preview" src={selfie} alt="Grup selfiesi" />}
                          {selfieStatus && <p className="ls-caption" role="status">{selfieStatus}</p>}
                        </div>
                      )}
                    <p className="ls-caption">
                      Ayrıldığında bu grup dağılır ve üyeler yeniden havuza döner. Diğer üyelerin onayı gerekmez.
                    </p>
                    <button
                      className="ls-secondary ls-full"
                      disabled={busy}
                      onClick={() => void rotate()}
                    >
                      {busy ? "Yeni eşleşme aranıyor…" : "Gruptan ayrıl · yeni eşleşme bul"}
                      <ArrowRight size={17} />
                    </button>
                    </section>
                  </>
                )}
              </section>
            ) : experience.notwork ? (<ExperienceWordcloud event={novemberEventSlug} token={token} datasetId={dataset?.id} />) : (
              <section className="ls-enter">
                {!poll ? (
                  <p role="status">Anket yükleniyor…</p>
                ) : poll.submitted && !editingVote ? (
                  <div className="ls-center ls-vote-confirmation">
                    <div className="ls-success">
                      <Check size={34} />
                    </div>
                    <h1>
                      Senin sesin
                      <br />
                      topluluğa karıştı.
                    </h1>
                    <p className="ls-muted">
                      Oyun kaydedildi. Dilersen daha sonra değiştirebilirsin.
                    </p>
                    <div className="ls-vote-results" aria-label="Oylama sonuçları">
                      {poll.results?.map(({ question, total, counts }) => (
                        <section key={question.id} className="ls-panel">
                          <h2>{question.title}</h2>
                          <p className="ls-caption">{total} oy</p>
                          <div className="ls-result-bars">
                            {counts.map(({ label, count }, index) => {
                              const percent = total ? count / total * 100 : 0;
                              return (
                                <div className="ls-result-bar" key={label} role="meter"
                                  aria-label={label} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}
                                  aria-valuetext={`${count} oy, yüzde ${Math.round(percent)}`}>
                                  <div className={`ls-result-fill ls-result-color-${index % 5}`}
                                    style={{ width: `${percent}%` }} aria-hidden="true" />
                                  <span className="ls-result-name">{label}</span>
                                  <span className="ls-result-value">
                                    <strong>{Math.round(percent)}<small>%</small></strong>
                                    <span>{count} oy</span>
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </section>
                      ))}
                    </div>
                    <div className="ls-vote-actions">
                    {poll.config.isOpen && (
                      <button className="ls-secondary" onClick={() => {
                        setAnswers(poll.myAnswers || []);
                        setQuestion(0);
                        setEditingVote(true);
                      }}>Oyumu değiştir</button>
                    )}
                    <button onClick={() => setTab("home")} className="ls-secondary">
                      My Space’e dön
                    </button>
                    </div>
                  </div>
                ) : !poll.config.isOpen ? (
                  <div className="ls-center">
                    <Radio size={45} />
                    <h1>
                      Birazdan
                      <br />
                      söz sende.
                    </h1>
                    <p className="ls-muted">Oylama açıldığında buradan oy verebilirsin.</p>
                  </div>
                ) : (
                  <>
                    {pollLength > 1 && (
                      <p className="ls-caption">
                        Soru {Math.min(question + 1, pollLength)} / {pollLength}
                      </p>
                    )}
                    <h1 className="ls-poll-title">{pollQuestion?.title}</h1>
                    <div className="ls-options">
                      {pollQuestion?.options.map((o) => (
                        <button
                          key={o}
                          aria-pressed={answers[question] === o}
                          onClick={() =>
                            setAnswers((a) => {
                              const n = [...a];
                              n[question] = o;
                              return n;
                            })
                          }
                        >
                          <span>{o}</span>
                          {answers[question] === o ? <Check size={18} /> : <i />}
                        </button>
                      ))}
                    </div>
                    <div className="ls-actions">
                      {pollLength > 1 && (
                        <button
                          disabled={question === 0 || busy}
                          className="ls-ghost"
                          onClick={() => setQuestion((q) => q - 1)}
                        >
                          Geri
                        </button>
                      )}
                      <button
                        className="ls-primary"
                        disabled={!pollQuestion?.options.includes(answers[question]) || busy}
                        onClick={async () => {
                          if (question < pollLength - 1) {
                            setQuestion((q) => q + 1);
                            return;
                          }
                          setBusy(true);
                          setError("");
                          try {
                            setPoll(
                              await pollRequest(novemberEventSlug, {
                                action: "submit",
                                datasetId: dataset?.id,
                                accessToken: token,
                                questionVersion: poll.config.questionVersion || 1,
                                answers,
                              }),
                            );
                            setEditingVote(false);
                          } catch (e) {
                            setError(e instanceof Error ? e.message : "Anket kaydedilemedi");
                          } finally {
                            setBusy(false);
                          }
                        }}
                      >
                        {busy
                          ? "Kaydediliyor…"
                          : question >= pollLength - 1
                            ? "Oyumu gönder"
                            : "Devam et"}
                        <ArrowRight size={16} />
                      </button>
                    </div>
                  </>
                )}
              </section>
            )}
          </>
        )}
        {rematchCall > 0 && registration && !votingOpen && !focusWordcloud && (
          <div className="ls-person-overlay" role="dialog" aria-modal="true" aria-label="Yeni eşleşme">
            <section className="ls-profile-sheet">
              <small>MATCH · YENİ TUR</small>
              <h2>🔄 Yeni gruba geçme zamanı</h2>
              <p>Organizatör yeni eşleşmeyi başlattı. Dokun, yeni grubun ve buluşma bilgin hemen gelsin.</p>
              <button className="ls-primary ls-dialog-action" disabled={busy} onClick={() => { closeRematchCall(); setTab("match"); void rotate(); }}>Yeni gruba geç</button>
              <button className="ls-secondary ls-dialog-action" onClick={closeRematchCall}>Bu grupta kalayım</button>
            </section>
          </div>
        )}
        {error ? (
          <div className="ls-error" role="alert">
            {error}
            {registration && (
              <button className="ls-secondary" onClick={() => relogin("Kayıt olurken yazdığın e-postayla tekrar giriş yap.")}>
                Tekrar giriş yap
              </button>
            )}
            <button onClick={() => setError("")} aria-label="Mesajı kapat">
              ×
            </button>
          </div>
        ) : null}
      </main>
      {ready && registration && !contextError && !signInLink && (
        <nav className="ls-nav" style={{ gridTemplateColumns: `repeat(${votingOpen || focusWordcloud ? 1 : experience.event === "19-aralik-2026" ? 2 + orderedApps.filter(a=>a==="match").length : 2 + orderedApps.length}, minmax(0, 1fr))` }} aria-label="Etkinlik uygulamaları">
          {(
            [
              { id: "home", label: "My Space", icon: UserRound },
              ...orderedApps.map((id) => ({
                id,
                label: id === "match" ? "Match" : flow.votesLabel,
                icon: id === "match" ? Network : Radio,
              })),
              ...(experience.event === "19-aralik-2026" ? [{ id: "five" as const, label: "Five", icon: Layers }] : []),
              { id: "route", label: "Rota", icon: RouteIcon },
            ] as const
          ).filter(a=>focusWordcloud ? a.id === "poll" : experience.event!=="19-aralik-2026" || (a.id!=="route" && a.id!=="poll")).filter(a => !votingOpen || a.id === "five").map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              data-app={id}
              aria-current={tab === id ? "page" : undefined}
              onClick={() => {
                setError("");
                if (id === "home") window.scrollTo(0,0);
                if (id === "home" || id === "route") setRouteRequest(value => value + 1);
                if (id === "poll") openVotes();
                else setTab(id);
              }}
            >
              <Icon size={20} />
              <span>{label}</span>
              {(id === "route" || (id === "home" && experience.event==="19-aralik-2026")) && routeUnread > 0 && <span className="ls-unread ls-nav-unread" aria-label={`${routeUnread} okunmamış mesaj`}>{routeUnread > 99 ? "99+" : routeUnread}</span>}
            </button>
          ))}
        </nav>
      )}
      {complete ? (
        <div className="ls-completion" role="status">
          <div className="ls-orbit">
            <NodeMark />
          </div>
          <Sparkles />
          <h1>Artık hazırsın.</h1>
          <p>Güzel bağlantılara.</p>
        </div>
      ) : null}
      {expanded && group ? (
        <div className="ls-expanded" role="dialog" aria-modal="true" aria-label="Grup adı">
          <button onClick={() => setExpanded(false)} className="ls-secondary">
            Kapat
          </button>
          <NodeMark />
          <h1>{group.groupName}</h1>
        </div>
      ) : null}
    </div>
  );
}
