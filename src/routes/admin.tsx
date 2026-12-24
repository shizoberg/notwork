import { ticketTest } from "@/lib/ticket-test";
import { TicketTestReport } from "@/components/TicketTestReport";
import { MatchQualityPanel } from "@/components/MatchQualityPanel";
import { EventPollAdmin } from "@/components/EventPollAdmin";
import type { MatchLaunchProgress } from "@/lib/event-network";
import { AnnouncementAdmin } from "@/components/AnnouncementAdmin";
import { EventFlowAdmin } from "@/components/EventFlowAdmin";
import { EventTestCenter } from "@/components/EventTestCenter";
import { saveEventPreview, startEventPreview } from "@/lib/event-preview";
import { MemberOperationsAdmin } from "@/components/MemberOperationsAdmin";
import { createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  Archive,
  BarChart3,
  CalendarDays,
  Check,
  Database,
  Eye,
  EyeOff,
  Flame,
  KeyRound,
  MessageSquareQuote,
  Monitor,
  MousePointerClick,
  Pencil,
  Plus,
  RefreshCcw,
  ShieldCheck,
  Smartphone,
  Tablet,
  Ticket,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { WordcloudAnswer, WordcloudQuestion, WordcloudResults } from "@/lib/event-wordcloud";
import type { EventNetworkRegistration } from "@/lib/event-network";
import {
  createEventProductNamespace,
  defaultEventRegistrationPrompts,
  eventProductKeys,
  updateEventRegistry,
  withEventSelection,
  type EventDataMode,
  type EventLifecycleStatus,
  type EventProductKey,
  type EventProductState,
  type EventRegistryDraft,
  type EventRegistryInfo,
  type EventRegistryPayload,
  type EventSelection,
  type NotworkEvent,
} from "@/lib/event-registry";
import { getFiveAdmin, updateFiveAdmin, type FiveAdminPayload } from "@/lib/five";
import type {
  MemberProfilesAdminPayload,
  NotworkMemberReference,
  NotworkMemberProfile,
  TemporaryMemberCredential,
} from "@/lib/member-profile";
import {
  getEventNetworkAdmin,
  updateMatchLaunch,
  resetEventNetworkDemo,
  seedEventNetworkSamples,
} from "@/lib/event-network-api";
import { getWordcloudAdmin, updateWordcloudAdmin } from "@/lib/wordcloud-api";
import { getPostEventSurveyAdmin, type PostEventSurveyAdminPayload } from "@/lib/post-event-survey";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "notwork Admin" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: AdminPage,
});

type AnalyticsEvent = {
  id: string;
  timestamp: string;
  type: string;
  path: string;
  sessionId: string;
  label: string;
  target: string;
  value: number;
  referrer: string;
  source: string;
  campaign: string;
  device: string;
  heatX?: number;
  heatY?: number;
};

type HeatmapDevice = "mobile" | "tablet" | "desktop";

type AnalyticsPageHeatmap = {
  mobile: Record<string, number>;
  tablet: Record<string, number>;
  desktop: Record<string, number>;
};

type AnalyticsDailySummary = {
  version: 1 | 2 | 3 | 4;
  date: string;
  updatedAt: string;
  eventCount: number;
  skipped: number;
  counts: Record<string, number>;
  sessionIds: string[];
  ticketClicksByEvent: {
    july14: number;
    august21: number;
    september17?: number;
    october9?: number;
    october11?: number;
    november22?: number;
    december10?: number;
    december19?: number;
    germanyDecember12?: number;
  };
  pageTimeTotal: number;
  pageTimeCount: number;
  topPages: Record<string, number>;
  topActions: Record<string, number>;
  sources: Record<string, number>;
  scrollDepth: Record<string, number>;
  devices: Record<string, number>;
  buttonActions: Record<string, number>;
  heatmaps?: Record<string, AnalyticsPageHeatmap>;
  legacyButtonActionsByPage?: Record<string, Record<string, number>>;
  experiments?: Record<
    string,
    { sessionIds: string[]; ticketSessionIds: string[]; soloSessionIds: string[] }
  >;
  pageMetrics?: Record<
    string,
    {
      pageViews: number;
      clicks: number;
      ticketClicks: number;
      pageTimeTotal: number;
      pageTimeCount: number;
      sessionIds: string[];
      ticketSessionIds?: string[];
      buttonActions: Record<string, number>;
    }
  >;
};

type AnalyticsCoverage = {
  from: string;
  to: string;
  requestedDays: number;
  activityDays: number;
  readyDays: number;
  missingDays: string[];
  isComplete: boolean;
  generatedAt: string;
};

type AnalyticsAdminResponse = {
  schemaVersion: 2 | 3 | 4 | 5 | 6;
  events: AnalyticsEvent[];
  summaries: AnalyticsDailySummary[];
  days: number;
  missingDays: string[];
  coverage: AnalyticsCoverage;
  truncated: boolean;
  skipped: number;
};

type BackfillProgress = {
  running: boolean;
  completed: number;
  total: number;
  failed: number;
};

type NetworkMember = {
  id: string;
  name: string;
  title: string;
  skills: string;
  email: string;
  instagram: string;
  linkedin: string;
  motivation: string;
  contact: string;
  createdAt: string;
  username: string;
};

type ChangeRequest = {
  id: string;
  username: string;
  requestedAt: string;
  current: NetworkMember;
  proposed: NetworkMember;
};

const blankMember: NetworkMember = {
  id: "",
  name: "",
  title: "",
  skills: "",
  email: "",
  instagram: "",
  linkedin: "",
  motivation: "",
  contact: "",
  createdAt: "",
  username: "",
};

const blankWordcloudQuestion: Partial<WordcloudQuestion> = {
  id: "",
  order: 1,
  title: "",
  helper: "",
  isActive: true,
  maxAnswersPerSession: 1,
};

const eventNames: Record<string, string> = {
  session_start: "Oturum başladı",
  page_view: "Sayfa görüntülendi",
  click: "Tıklama",
  ticket_click: "Bilet butonu",
  scroll_depth: "Kaydırma",
  page_time: "Sayfada geçirilen süre",
  form_submit: "Form gönderimi",
  heatmap_click: "Isı haritası tıklaması",
};

type AdminTab = "events" | "analytics" | "surveys" | "networking";

type EventAdminSection = "overview" | "data" | "flow" | "test";
type NetworkingAdminSection = "members" | "profiles";
type AnalyticsAdminSection = "overview" | "pages" | "heatmap" | "actions";
type EventSetupStep = "details" | "registration" | "products" | "review";

const eventSetupSteps: Array<{ id: EventSetupStep; label: string; description: string }> = [
  { id: "details", label: "Etkinlik", description: "Ad, tarih ve yer" },
  { id: "registration", label: "Giriş", description: "Kayıt ve sorular" },
  { id: "products", label: "Uygulamalar", description: "Sıra ve veri modu" },
  { id: "review", label: "Kontrol", description: "Önizle ve kaydet" },
];

type EventDatabaseInfo = {
  storeName: string;
  datasetCode: string;
  activeDatabaseCode: string;
  demoDatabaseCode: string;
  liveDatabaseCode: string;
  keyPrefix: string;
  mode: "demo" | "live";
};

const adminTabs: Array<{ id: AdminTab; label: string; description: string }> = [
  {
    id: "events",
    label: "Etkinlikler",
    description: "Ayarlar, etkinlik verileri ve akış",
  },
  { id: "networking", label: "Networking", description: "Topluluk üyeleri ve profiller" },
  { id: "analytics", label: "Analiz", description: "Trafik, bilet ve aksiyon grafikleri" },
  { id: "surveys", label: "Anket", description: "Etkinlik sonrası bağ ve deneyim ölçümü" },
];

const adminUiVersion = "Admin v3 · etkinlik platformu";

const eventPageAnalyticsOptions = [
  { path: "/17-ocak", label: "17 Ocak · İzmir Sahne" },
  { path: "/20-ocak", label: "20 Ocak · Ankara Sahne" },
  { path: "/23-ocak", label: "23 Ocak · İzmir Kulis" },
  {path:"/de/12-aralik", label:"🇩🇪 12 Aralık · Münih"},
  {path:"/de/en/12-december", label:"🇩🇪 Munich · English"},
  { path: "/22-kasim", label: "22 Kasım · Sahne" },
  { path: "/19-aralik", label: "19 Aralık · Fast" },
  { path: "/17-eylul", label: "17 Eylül · Fast" },
  { path: "/11-ekim", label: "11 Ekim · Sahne" },
  { path: "/21agustos", label: "21 Ağustos · Rene Lokal" },
];

type EventEditorDraft = {
  id: string;
  revision: number;
  title: string;
  shortTitle: string;
  slug: string;
  startsAt: string;
  endsAt: string;
  timezone: string;
  status: EventLifecycleStatus;
  location: NotworkEvent["location"];
  entry: Omit<NotworkEvent["entry"], "isPrimary">;
  products: NotworkEvent["products"];
};

const eventStatusLabels: Record<EventLifecycleStatus, string> = {
  draft: "Taslak",
  scheduled: "Planlandı",
  live: "Canlı",
  completed: "Tamamlandı",
  archived: "Arşiv",
};

const productStateLabels: Record<EventProductState, string> = {
  disabled: "Kapalı",
  draft: "Hazırlanıyor",
  ready: "Hazır",
  live: "Canlı",
  paused: "Duraklatıldı",
  archived: "Arşiv",
};

const productStateDescriptions: Array<{ label: string; description: string }> = [
  { label: "Hazırlanıyor", description: "Ayar ve test sürüyor; katılımcıya açmaya hazır değil." },
  { label: "Hazır", description: "Test edildi; etkinlik günü canlıya alınmayı bekliyor." },
  { label: "Canlı", description: "Katılımcı kullanımı ve anlık veri toplama aktif." },
  { label: "Duraklatıldı", description: "Yeni işlem geçici olarak durur; mevcut veri korunur." },
  { label: "Arşiv", description: "Etkinlik tamamlandı; kayıtlar geçmiş veri olarak saklanır." },
];

const productDescriptions: Record<EventProductKey, string> = {
  matchlab: "Etkinlik içi üçlü eşleşmeler ve görüşme akışı",
  wordcloud: "Canlı anket, cevap moderasyonu ve sahne ekranı",
  five: "Problemler, çözüm talepleri ve beş dakikalık görüşmeler",
};

function toDateTimeInput(value: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

function blankEventEditorDraft(): EventEditorDraft {
  const startsAt = new Date();
  startsAt.setDate(startsAt.getDate() + 7);
  startsAt.setHours(19, 30, 0, 0);
  const endsAt = new Date(startsAt.getTime() + 3 * 60 * 60 * 1000);
  return {
    id: "",
    revision: 0,
    title: "",
    shortTitle: "",
    slug: "",
    startsAt: toDateTimeInput(startsAt.toISOString()),
    endsAt: toDateTimeInput(endsAt.toISOString()),
    timezone: "Europe/Istanbul",
    status: "draft",
    location: { name: "", address: "", city: "İzmir", mapUrl: "" },
    entry: {
      isOpen: false,
      requireRegistration: true,
      registrationPrompts: { ...defaultEventRegistrationPrompts },
    },
    products: Object.fromEntries(
      eventProductKeys.map((product) => [
        product,
        {
          enabled: false,
          visible: true,
          state: "disabled",
          dataMode: "demo",
          label: product === "matchlab" ? "notwork match" : `ntw.${product}`,
          order: product === "five" ? 1 : product === "wordcloud" ? 2 : 3,
        },
      ]),
    ) as NotworkEvent["products"],
  };
}

function eventToEditorDraft(event: NotworkEvent): EventEditorDraft {
  return {
    id: event.id,
    revision: event.revision,
    title: event.title,
    shortTitle: event.shortTitle,
    slug: event.slug,
    startsAt: toDateTimeInput(event.startsAt),
    endsAt: toDateTimeInput(event.endsAt),
    timezone: event.timezone,
    status: event.status,
    location: { ...event.location },
    entry: {
      isOpen: event.entry.isOpen,
      appsTitle: event.entry.appsTitle || "Şimdi notwork zamanı",
      appsSubtitle: event.entry.appsSubtitle || "Akışa göre uygulamanı seç",
      requireRegistration: event.entry.requireRegistration,
      registrationPrompts: {
        ...defaultEventRegistrationPrompts,
        ...event.entry.registrationPrompts,
      },
    },
    products: Object.fromEntries(
      eventProductKeys.map((product) => [
        product,
        {
          ...event.products[product],
          order:
            event.products[product].order ||
            (product === "five" ? 1 : product === "wordcloud" ? 2 : 3),
        },
      ]),
    ) as NotworkEvent["products"],
  };
}

function eventEditorPayload(draft: EventEditorDraft): EventRegistryDraft {
  return {
    title: draft.title,
    shortTitle: draft.shortTitle,
    slug: draft.slug,
    startsAt: draft.startsAt ? new Date(draft.startsAt).toISOString() : "",
    endsAt: draft.endsAt ? new Date(draft.endsAt).toISOString() : "",
    timezone: draft.timezone,
    status: draft.status,
    location: draft.location,
    entry: draft.entry,
    products: draft.products,
  };
}

function AdminPage() {
  const [password, setPassword] = useState("");
  const [days, setDays] = useState(30);
  const [events, setEvents] = useState<AnalyticsEvent[] | null>(null);
  const [dailySummaries, setDailySummaries] = useState<AnalyticsDailySummary[]>([]);
  const [analyticsCoverage, setAnalyticsCoverage] = useState<AnalyticsCoverage | null>(null);
  const [missingAnalyticsDays, setMissingAnalyticsDays] = useState<string[]>([]);
  const [backfillProgress, setBackfillProgress] = useState<BackfillProgress>({
    running: false,
    completed: 0,
    total: 0,
    failed: 0,
  });
  const [members, setMembers] = useState<NetworkMember[]>([]);
  const [requests, setRequests] = useState<ChangeRequest[]>([]);
  const [surveyData, setSurveyData] = useState<PostEventSurveyAdminPayload | null>(null);
  const [memberProfiles, setMemberProfiles] = useState<NotworkMemberProfile[]>([]);
  const [memberReferences, setMemberReferences] = useState<NotworkMemberReference[]>([]);
  const [temporaryCredentials, setTemporaryCredentials] = useState<TemporaryMemberCredential[]>([]);
  const [profileMessage, setProfileMessage] = useState("");
  const [memberDraft, setMemberDraft] = useState<NetworkMember>(blankMember);
  const [editingUsername, setEditingUsername] = useState("");
  const [networkMessage, setNetworkMessage] = useState("");
  const [wordcloudQuestions, setWordcloudQuestions] = useState<WordcloudQuestion[]>([]);
  const [wordcloudAnswers, setWordcloudAnswers] = useState<WordcloudAnswer[]>([]);
  const [wordcloudResults, setWordcloudResults] = useState<WordcloudResults | null>(null);
  const [wordcloudDatabase, setWordcloudDatabase] = useState<EventDatabaseInfo | null>(null);
  const [wordcloudDraft, setWordcloudDraft] =
    useState<Partial<WordcloudQuestion>>(blankWordcloudQuestion);
  const [wordcloudMessage, setWordcloudMessage] = useState("");
  const [eventRegistrations, setEventRegistrations] = useState<EventNetworkRegistration[]>([]);
  const [eventDatabase, setEventDatabase] = useState<EventDatabaseInfo | null>(null);
  const [matchLaunch, setMatchLaunch] = useState<MatchLaunchProgress | null>(null);
  const [matchLaunching, setMatchLaunching] = useState(false);
  const [fiveData, setFiveData] = useState<FiveAdminPayload | null>(null);
  const [fiveMessage, setFiveMessage] = useState("");
  const [eventRegistry, setEventRegistry] = useState<NotworkEvent[]>([]);
  const [eventRegistryInfo, setEventRegistryInfo] = useState<EventRegistryInfo | null>(null);
  const [eventEditor, setEventEditor] = useState<EventEditorDraft>(blankEventEditorDraft);
  const [eventRegistryMessage, setEventRegistryMessage] = useState("");
  const [eventRegistryLoading, setEventRegistryLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeAdminTab, setActiveAdminTab] = useState<AdminTab>("events");
  const [eventSection, setEventSection] = useState<EventAdminSection>("overview");
  const [networkingSection, setNetworkingSection] = useState<NetworkingAdminSection>("members");
  const [analyticsSection, setAnalyticsSection] = useState<AnalyticsAdminSection>("overview");
  const [eventDataProduct, setEventDataProduct] = useState<EventProductKey>("matchlab");
  const [eventToolsLoading, setEventToolsLoading] = useState(false);
  const [selectedToolsEventSlug, setSelectedToolsEventSlug] = useState("21-agustos-2026");
  const [selectedEventAnalyticsPath, setSelectedEventAnalyticsPath] = useState(eventPageAnalyticsOptions[0].path);
  const [selectedHeatmapPath, setSelectedHeatmapPath] = useState(eventPageAnalyticsOptions[0].path);
  const [selectedHeatmapDevice, setSelectedHeatmapDevice] = useState<HeatmapDevice>("mobile");
  const backfillRunningRef = useRef(false);
  const eventToolsRequestIdRef = useRef(0);
  const selectedDaysRef = useRef(days);

  const selectedToolsEvent = useMemo(
    () =>
      eventRegistry.find((event) => event.slug === selectedToolsEventSlug) ||
      eventRegistry.find((event) => event.id === eventRegistryInfo?.primaryEventId) ||
      eventRegistry[0] ||
      null,
    [eventRegistry, eventRegistryInfo?.primaryEventId, selectedToolsEventSlug],
  );

  const selectedToolsEventSelection: EventSelection = selectedToolsEvent
    ? { eventId: selectedToolsEvent.id }
    : {};
  const activeEventDataProduct = selectedToolsEvent?.products[eventDataProduct].enabled
    ? eventDataProduct
    : eventProductKeys.find((product) => selectedToolsEvent?.products[product].enabled);

  const loadNetwork = async (nextPassword = password) => {
    const response = await fetch("/api/networking/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: nextPassword, action: "list" }),
    });
    if (!response.ok) throw new Error("Networking verisi alınamadı.");
    const data = (await response.json()) as { members: NetworkMember[]; requests: ChangeRequest[] };
    setMembers(data.members);
    setRequests(data.requests);
  };

  const loadWordcloud = async (
    nextPassword = password,
    eventSlug = selectedToolsEventSlug,
    requestId?: number,
  ) => {
    const data = await getWordcloudAdmin(nextPassword, { event: eventSlug });
    if (requestId === undefined || requestId === eventToolsRequestIdRef.current) {
      setWordcloudQuestions(data.questions);
      setWordcloudAnswers(data.answers);
      setWordcloudResults(data.results);
      setWordcloudDatabase(data.database || null);
    }
    return data;
  };

  const loadEventNetwork = async (
    nextPassword = password,
    eventSlug = selectedToolsEventSlug,
    requestId?: number,
  ) => {
    const data = await getEventNetworkAdmin(nextPassword, { event: eventSlug });
    if (requestId === undefined || requestId === eventToolsRequestIdRef.current) {
      setEventRegistrations(data.registrations);
      setEventDatabase(data.database || null);
      setMatchLaunch(data.matching || null);
    }
    return data;
  };

  const loadFive = async (
    nextPassword = password,
    eventSlug = selectedToolsEventSlug,
    requestId?: number,
  ) => {
    const data = await getFiveAdmin(nextPassword, { event: eventSlug });
    if (requestId === undefined || requestId === eventToolsRequestIdRef.current) setFiveData(data);
    return data;
  };

  const applyEventRegistry = (data: EventRegistryPayload, preferredEventId = "") => {
    setEventRegistry(data.events);
    setEventRegistryInfo(data.registry);
    const selected =
      data.selectedEvent ||
      data.events.find((event) => event.id === preferredEventId) ||
      data.events.find((event) => event.id === data.registry.primaryEventId) ||
      data.events[0];
    if (selected) {
      setEventEditor(eventToEditorDraft(selected));
      setSelectedToolsEventSlug(selected.slug);
    }
  };

  const loadEventRegistry = async (nextPassword = password, preferredEventId = "") => {
    const data = await updateEventRegistry(nextPassword, { action: "list" });
    applyEventRegistry(data, preferredEventId);
    return data;
  };

  const loadSelectedEventTools = async (
    eventSlug: string,
    nextPassword = password,
    availableEvents = eventRegistry,
  ) => {
    const selectedEvent = availableEvents.find((event) => event.slug === eventSlug);
    if (!selectedEvent) throw new Error("Etkinlik ürün ayarları bulunamadı.");
    const requestId = ++eventToolsRequestIdRef.current;

    setEventToolsLoading(true);
    setNetworkMessage("");
    setWordcloudMessage("");
    setFiveMessage("");
    setEventRegistrations([]);
    setEventDatabase(null);
    setWordcloudQuestions([]);
    setWordcloudAnswers([]);
    setWordcloudResults(null);
    setWordcloudDatabase(null);
    setFiveData(null);

    const tasks: Array<Promise<unknown>> = [];
    if (selectedEvent.products.matchlab.enabled) {
      tasks.push(
        loadEventNetwork(nextPassword, eventSlug, requestId).then(async (data) => {
          if (
            requestId === eventToolsRequestIdRef.current &&
            eventSlug === "17-eylul-2026" &&
            selectedEvent.products.matchlab.dataMode === "demo" &&
            data.registrations.length === 0
          ) {
            await seedEventNetworkSamples({ event: eventSlug });
            await loadEventNetwork(nextPassword, eventSlug, requestId);
          }
        }),
      );
    }
    if (selectedEvent.products.wordcloud.enabled) {
      tasks.push(loadWordcloud(nextPassword, eventSlug, requestId));
    }
    if (selectedEvent.products.five.enabled) {
      tasks.push(loadFive(nextPassword, eventSlug, requestId));
    }

    const results = await Promise.allSettled(tasks);
    if (requestId !== eventToolsRequestIdRef.current) return;
    setEventToolsLoading(false);
    const failed = results.filter((result) => result.status === "rejected").length;
    if (failed) throw new Error(`${failed} etkinlik ürünü yüklenemedi.`);
  };

  const selectEventRegistryItem = (event: NotworkEvent) => {
    setEventRegistryMessage("");
    setEventEditor(eventToEditorDraft(event));
    setSelectedToolsEventSlug(event.slug);
    void loadSelectedEventTools(event.slug, password, eventRegistry).catch((caught) => {
      setError(caught instanceof Error ? caught.message : "Etkinlik verileri yüklenemedi.");
    });
  };

  const saveEventRegistryItem = async () => {
    setEventRegistryLoading(true);
    setEventRegistryMessage("");
    try {
      const data = await updateEventRegistry(password, {
        action: eventEditor.id ? "update" : "create",
        eventId: eventEditor.id || undefined,
        expectedRevision: eventEditor.id ? eventEditor.revision : undefined,
        event: eventEditorPayload(eventEditor),
      });
      applyEventRegistry(data, data.selectedEvent?.id);
      setEventRegistryMessage(eventEditor.id ? "Etkinlik güncellendi." : "Etkinlik oluşturuldu.");
    } catch (caught) {
      setEventRegistryMessage(caught instanceof Error ? caught.message : "Etkinlik kaydedilemedi.");
    } finally {
      setEventRegistryLoading(false);
    }
  };

  const setPrimaryEventRegistryItem = async () => {
    if (!eventEditor.id) return;
    setEventRegistryLoading(true);
    setEventRegistryMessage("");
    try {
      const data = await updateEventRegistry(password, {
        action: "setPrimary",
        eventId: eventEditor.id,
      });
      applyEventRegistry(data, eventEditor.id);
      setEventRegistryMessage("Ana etkinlik girişi güncellendi.");
    } catch (caught) {
      setEventRegistryMessage(
        caught instanceof Error ? caught.message : "Ana etkinlik değiştirilemedi.",
      );
    } finally {
      setEventRegistryLoading(false);
    }
  };

  const archiveEventRegistryItem = async () => {
    if (!eventEditor.id) return;
    setEventRegistryLoading(true);
    setEventRegistryMessage("");
    try {
      const data = await updateEventRegistry(password, {
        action: "archive",
        eventId: eventEditor.id,
        expectedRevision: eventEditor.revision,
      });
      applyEventRegistry(data, eventEditor.id);
      setEventRegistryMessage("Etkinlik ve ürünleri arşivlendi; veriler silinmedi.");
    } catch (caught) {
      setEventRegistryMessage(caught instanceof Error ? caught.message : "Etkinlik arşivlenemedi.");
    } finally {
      setEventRegistryLoading(false);
    }
  };

  const loadSurveys = async (nextPassword = password) => {
    const data = await getPostEventSurveyAdmin(nextPassword);
    setSurveyData(data);
    return data;
  };

  const loadMemberProfiles = async (nextPassword = password) => {
    const response = await fetch("/api/admin/member-profiles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: nextPassword, action: "list" }),
    });
    if (!response.ok) throw new Error("Üye profilleri alınamadı.");
    const data = (await response.json()) as MemberProfilesAdminPayload;
    setMemberProfiles(data.profiles);
    setMemberReferences(data.references || []);
  };

  const memberProfileAction = async (action: "syncMembers" | "issueCredentials") => {
    setProfileMessage("");
    setTemporaryCredentials([]);
    const response = await fetch("/api/admin/member-profiles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password, action }),
    });
    if (!response.ok) {
      setProfileMessage(await response.text());
      return;
    }
    const data = (await response.json()) as MemberProfilesAdminPayload;
    setMemberProfiles(data.profiles);
    setMemberReferences(data.references || []);
    setTemporaryCredentials(data.credentials || []);
    setProfileMessage(
      action === "syncMembers"
        ? `${data.syncedCount || 0} doğrulanmış etkinlik üyesi profil sistemine eşitlendi.`
        : `${data.credentials?.length || 0} geçici şifre üretildi. Bu liste yalnızca şu anda gösterilir.`,
    );
  };

  const moderateMemberReference = async (
    reference: NotworkMemberReference,
    referenceStatus: "approved" | "rejected",
  ) => {
    setProfileMessage("");
    const response = await fetch("/api/admin/member-profiles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        password,
        action: "moderateReference",
        targetUsername: reference.targetUsername,
        authorUsername: reference.authorUsername,
        referenceStatus,
      }),
    });
    if (!response.ok) {
      setProfileMessage(await response.text());
      return;
    }
    const data = (await response.json()) as MemberProfilesAdminPayload;
    setMemberProfiles(data.profiles);
    setMemberReferences(data.references || []);
    setProfileMessage(
      referenceStatus === "approved" ? "Referans yayınlandı." : "Referans reddedildi.",
    );
  };

  const resetMemberPassword = async (profile: NotworkMemberProfile) => {
    setProfileMessage("");
    setTemporaryCredentials([]);
    const response = await fetch("/api/admin/member-profiles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        password,
        action: "resetCredential",
        targetUsername: profile.username,
      }),
    });
    if (!response.ok) {
      setProfileMessage(await response.text());
      return;
    }
    const data = (await response.json()) as MemberProfilesAdminPayload;
    setMemberProfiles(data.profiles);
    setMemberReferences(data.references || []);
    setTemporaryCredentials(data.credentials || []);
    setProfileMessage(
      `${profile.name} için yeni geçici şifre üretildi. CSV dosyasını şimdi indir.`,
    );
  };

  const launchEventMatches = async () => {
    if (matchLaunching) return;
    const selection = selectedToolsEventSelection;
    const slug = selectedToolsEventSlug;
    const requestId = eventToolsRequestIdRef.current;
    setMatchLaunching(true);
    setNetworkMessage("");
    try {
      let { matching } = await updateMatchLaunch(password, "startMatching", selection);
      if (requestId === eventToolsRequestIdRef.current) setMatchLaunch(matching);
      while (matching.status === "running") {
        const previous = matching.processed;
        ({ matching } = await updateMatchLaunch(password, "processMatching", selection));
        if (requestId === eventToolsRequestIdRef.current) setMatchLaunch(matching);
        if (matching.status === "running" && matching.processed <= previous) {
          throw new Error(
            "İşlem ilerlemedi. Eşleştirmeye devam et düğmesiyle kaldığın yerden sürdürebilirsin.",
          );
        }
      }
      const result = await loadEventNetwork(password, slug, requestId);
      if (requestId === eventToolsRequestIdRef.current) {
        const matched = (result.groups || []).reduce(
          (sum, group) => sum + group.memberNames.length,
          0,
        );
        setNetworkMessage(
          `${result.groups?.length || 0} grup hazır · ${matched} kişi eşleşti. Yeterli uygun kişi bulunamayanlar havuzda bekliyor; yeni eşleşmeler otomatik devam edecek.`,
        );
      }
    } catch (error) {
      if (requestId === eventToolsRequestIdRef.current)
        setNetworkMessage(
          `${error instanceof Error ? error.message : "Eşleşmeler hazırlanamadı."} Mevcut gruplar korundu; düğmeye tekrar basarak devam edebilirsin.`,
        );
    } finally {
      setMatchLaunching(false);
    }
  };

  const seedEventNetwork = async () => {
    setNetworkMessage("");
    try {
      await seedEventNetworkSamples(selectedToolsEventSelection);
      await loadEventNetwork(password, selectedToolsEventSlug);
      setNetworkMessage(
        `${selectedToolsEvent?.shortTitle || "Etkinlik"} demo test verisi oluşturuldu.`,
      );
    } catch (caught) {
      setNetworkMessage(caught instanceof Error ? caught.message : "Demo test verisi eklenemedi.");
    }
  };

  const resetEventNetwork = async () => {
    setNetworkMessage("");
    try {
      const data = await resetEventNetworkDemo(password, selectedToolsEventSelection);
      setEventRegistrations(data.registrations);
      setEventDatabase(data.database || null);
      setNetworkMessage(
        `${selectedToolsEvent?.shortTitle || "Etkinlik"} notwork match demo verisi sıfırlandı.`,
      );
    } catch (caught) {
      setNetworkMessage(caught instanceof Error ? caught.message : "Demo verisi sıfırlanamadı.");
    }
  };

  const wordcloudAction = async (
    payload:
      | { action: "saveQuestion"; question: Partial<WordcloudQuestion> }
      | { action: "deleteQuestion"; questionId: string }
      | { action: "toggleAnswer"; answerId: string; isVisible: boolean }
      | { action: "resetDemo" }
      | { action: "seedLoadTest" },
  ) => {
    setWordcloudMessage("");
    try {
      const data = await updateWordcloudAdmin(password, payload, selectedToolsEventSelection);
      setWordcloudQuestions(data.questions);
      setWordcloudAnswers(data.answers);
      setWordcloudResults(data.results);
      setWordcloudDatabase(data.database || null);
      setWordcloudDraft(blankWordcloudQuestion);
      setWordcloudMessage(
        payload.action === "seedLoadTest"
          ? "100 kişilik WordCloud test verisi oluşturuldu."
          : payload.action === "resetDemo"
            ? "WordCloud demo verisi sıfırlandı."
            : "WordCloud güncellendi.",
      );
    } catch (caught) {
      setWordcloudMessage(caught instanceof Error ? caught.message : "WordCloud güncellenemedi.");
    }
  };

  const fiveAction = async (action: "seedDemo" | "resetDemo") => {
    setFiveMessage("");
    try {
      const data = await updateFiveAdmin(password, action, selectedToolsEventSelection);
      setFiveData(data);
      setFiveMessage(
        action === "seedDemo"
          ? "ntw.five demo verisi hazırlandı."
          : "ntw.five demo verisi sıfırlandı.",
      );
    } catch (caught) {
      setFiveMessage(caught instanceof Error ? caught.message : "ntw.five güncellenemedi.");
    }
  };

  const networkAction = async (
    action: "create" | "update" | "delete" | "approve" | "reject",
    payload: Record<string, unknown> = {},
  ) => {
    setNetworkMessage("");
    const response = await fetch("/api/networking/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password, action, ...payload }),
    });
    if (!response.ok) {
      setNetworkMessage(await response.text());
      return;
    }
    const data = (await response.json()) as { members: NetworkMember[]; requests: ChangeRequest[] };
    setMembers(data.members);
    setRequests(data.requests);
    setMemberDraft(blankMember);
    setEditingUsername("");
    setNetworkMessage("İşlem tamamlandı.");
  };

  const applyAnalyticsData = (data: AnalyticsAdminResponse) => {
    setEvents(Array.isArray(data.events) ? data.events : []);
    setDailySummaries(Array.isArray(data.summaries) ? data.summaries : []);
    setAnalyticsCoverage(data.coverage || null);
    setMissingAnalyticsDays(Array.isArray(data.missingDays) ? data.missingDays : []);
  };

  const fetchAnalytics = async (nextDays: number) => {
    const response = await fetch("/api/analytics/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password, days: nextDays }),
    });
    if (response.status === 401) throw new Error("Şifre yanlış.");
    if (!response.ok) throw new Error("Rapor şu anda alınamadı.");
    const data = (await response.json()) as Partial<AnalyticsAdminResponse>;
    if (
      ![2, 3, 4, 5, 6].includes(Number(data.schemaVersion)) ||
      !Array.isArray(data.summaries) ||
      !data.coverage
    ) {
      throw new Error(
        "Analytics servisi eski sürümde çalışıyor. Son Netlify deploy'unu kontrol edip tekrar dene.",
      );
    }
    return data as AnalyticsAdminResponse;
  };

  const backfillAnalytics = (daysToPrepare: string[]) => {
    if (!daysToPrepare.length || backfillRunningRef.current) return;
    backfillRunningRef.current = true;
    setBackfillProgress({ running: true, completed: 0, total: daysToPrepare.length, failed: 0 });

    void (async () => {
      let completed = 0;
      let failed = 0;
      let nextMissingDays: string[] = [];
      try {
        for (let index = 0; index < daysToPrepare.length; index += 2) {
          const batch = daysToPrepare.slice(index, index + 2);
          const results = await Promise.allSettled(
            batch.map(async (day) => {
              const response = await fetch("/api/analytics/rollup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ password, day }),
              });
              if (!response.ok) throw new Error(await response.text());
            }),
          );
          completed += batch.length;
          failed += results.filter((result) => result.status === "rejected").length;
          setBackfillProgress({
            running: true,
            completed,
            total: daysToPrepare.length,
            failed,
          });
        }

        const refreshed = await fetchAnalytics(selectedDaysRef.current);
        applyAnalyticsData(refreshed);
        nextMissingDays = failed === 0 ? refreshed.missingDays : [];
        if (failed > 0) {
          setError(
            `${failed} günlük geçmiş veri hazırlanamadı. Analiz sekmesindeki tekrar dene butonunu kullanabilirsin.`,
          );
        }
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Geçmiş analiz hazırlanamadı.");
      } finally {
        backfillRunningRef.current = false;
        setBackfillProgress((current) => ({ ...current, running: false }));
        if (nextMissingDays.length) backfillAnalytics(nextMissingDays);
      }
    })();
  };

  const loadReport = async (nextDays = days) => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchAnalytics(nextDays);
      applyAnalyticsData(data);
      selectedDaysRef.current = nextDays;
      setDays(nextDays);
      backfillAnalytics(data.missingDays);
      let registryEvents = eventRegistry;
      let toolsEventSlug = selectedToolsEventSlug;
      let failedLoads = 0;
      try {
        const registryData = await loadEventRegistry(password);
        registryEvents = registryData.events;
        toolsEventSlug =
          registryData.selectedEvent?.slug ||
          registryData.events.find((event) => event.id === registryData.registry.primaryEventId)
            ?.slug ||
          registryData.events[0]?.slug ||
          selectedToolsEventSlug;
      } catch {
        failedLoads += 1;
      }
      const auxiliaryLoads = await Promise.allSettled([
        loadNetwork(password),
        loadSelectedEventTools(toolsEventSlug, password, registryEvents),
        loadMemberProfiles(password),
        loadSurveys(password),
      ]);
      failedLoads += auxiliaryLoads.filter((result) => result.status === "rejected").length;
      if (failedLoads > 0) {
        setError(
          `Analiz yüklendi; ${failedLoads} ek admin modülü geçici olarak yüklenemedi. Sekmelerden tekrar deneyebilirsin.`,
        );
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Rapor alınamadı.");
    } finally {
      setLoading(false);
    }
  };

  const report = useMemo(
    () => buildReport(events || [], dailySummaries, days),
    [events, dailySummaries, days],
  );
  const eventPageReport = useMemo(
    () => buildEventPageReport(dailySummaries, selectedEventAnalyticsPath, days),
    [dailySummaries, selectedEventAnalyticsPath, days],
  );
  const heatmapPages = useMemo(() => buildHeatmapPages(dailySummaries), [dailySummaries]);
  const activeHeatmapPath = heatmapPages.some((page) => page.path === selectedHeatmapPath)
    ? selectedHeatmapPath
    : heatmapPages[0]?.path || "/";
  const heatmapReport = useMemo(
    () => buildClickHeatmap(dailySummaries, activeHeatmapPath, selectedHeatmapDevice),
    [dailySummaries, activeHeatmapPath, selectedHeatmapDevice],
  );
  const legacyHeatmapActions = useMemo(
    () => buildLegacyHeatmapActions(dailySummaries, activeHeatmapPath),
    [dailySummaries, activeHeatmapPath],
  );

  if (events === null) {
    return (
      <main
        data-analytics-ignore
        className="grid min-h-screen place-items-center bg-background px-5 text-foreground"
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void loadReport();
          }}
          className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-lg"
        >
          <a href="/" className="font-brand text-2xl">
            notwork
          </a>
          <h1 className="mt-8 text-2xl font-black">Admin paneli</h1>
          <p className="mt-2 text-sm text-foreground/55">
            Trafik, dönüşüm ve networking kayıtlarını yönetmek için şifreni gir.
          </p>
          <label className="mt-6 block text-xs text-foreground/60">
            Şifre
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
              required
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="mt-4 w-full rounded-lg bg-primary px-4 py-2.5 font-semibold text-primary-foreground disabled:opacity-50"
          >
            {loading ? "giriş yapılıyor…" : "giriş yap"}
          </button>
          {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
        </form>
      </main>
    );
  }

  return (
    <main data-analytics-ignore className="min-h-screen bg-background px-5 py-8 text-foreground">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-brand text-2xl">notwork</div>
            <h1 className="mt-2 text-3xl font-black">Admin paneli</h1>
            <p className="mt-1 text-xs font-black uppercase tracking-[0.18em] text-primary-deep">
              {adminUiVersion}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {activeAdminTab === "analytics"
              ? [7, 30, 90].map((range) => (
                  <button
                    key={range}
                    type="button"
                    onClick={() => void loadReport(range)}
                    className={`rounded-full border px-3 py-2 text-xs font-semibold ${
                      days === range
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card"
                    }`}
                  >
                    {range} gün
                  </button>
                ))
              : null}
            <button
              type="button"
              onClick={() => {
                setEvents(null);
                setDailySummaries([]);
                setAnalyticsCoverage(null);
                setMissingAnalyticsDays([]);
                setEventRegistry([]);
                setEventRegistryInfo(null);
                setEventEditor(blankEventEditorDraft());
                setPassword("");
              }}
              className="rounded-full border border-border bg-card px-3 py-2 text-xs font-semibold"
            >
              çıkış
            </button>
          </div>
        </header>

        <nav aria-label="Admin bölümleri" className="mt-6 grid grid-cols-2 gap-2 lg:grid-cols-4">
          {adminTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveAdminTab(tab.id)}
              aria-current={activeAdminTab === tab.id ? "page" : undefined}
              className={`rounded-2xl border px-4 py-3 text-left transition ${
                activeAdminTab === tab.id
                  ? "border-primary/50 bg-primary/12 shadow-[0_18px_50px_rgba(143,203,208,0.18)]"
                  : "border-border bg-card hover:border-primary/30"
              }`}
            >
              <span className="block text-base font-black sm:text-lg">{tab.label}</span>
              <span className="mt-0.5 hidden text-xs text-foreground/55 sm:block">
                {tab.description}
              </span>
            </button>
          ))}
        </nav>

        {error ? (
          <div className="mt-5 rounded-2xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm font-semibold text-destructive">
            {error}
          </div>
        ) : null}

        {activeAdminTab === "events" && selectedToolsEvent?.slug === "14-kasim-2026" ? (
          <><div className="mt-5 flex gap-3"><a href="/launch-space" target="_blank" rel="noreferrer" className="rounded-full border px-4 py-2 text-sm">launchspace demosunu aç ↗</a><a href="/launch-space-kontrol" target="_blank" rel="noreferrer" className="rounded-full border px-4 py-2 text-sm">Eşleştirme kontrolü ↗</a></div><EventPollAdmin event={selectedToolsEvent.slug} password={password}/></>
        ) : null}
        {activeAdminTab === "events" ? (
          <nav
            aria-label="Etkinlik bölümleri"
            className="mt-5 flex gap-2 overflow-x-auto rounded-2xl border border-border bg-card p-2"
          >
            {(
              [
                { id: "overview", label: "Genel" },
                { id: "data", label: "Etkinlik verileri" },
                { id: "flow", label: "Etkinlik akışı" },
                { id: "test", label: "Test merkezi" },
              ] as const
            ).map((section) => (
              <button
                key={section.id}
                type="button"
                onClick={() => {
                  setEventSection(section.id);
                  if (section.id === "data" && selectedToolsEvent) {
                    setError("");
                    void loadSelectedEventTools(
                      selectedToolsEvent.slug,
                      password,
                      eventRegistry,
                    ).catch((caught) => {
                      setError(
                        caught instanceof Error ? caught.message : "Etkinlik verileri yüklenemedi.",
                      );
                    });
                  }
                }}
                aria-current={eventSection === section.id ? "page" : undefined}
                className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                  eventSection === section.id
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-foreground/60 hover:bg-muted"
                }`}
              >
                {section.label}
              </button>
            ))}
          </nav>
        ) : null}

        {activeAdminTab === "analytics" ? (
          <nav
            aria-label="Analiz bölümleri"
            className="mt-5 flex gap-2 overflow-x-auto rounded-2xl border border-border bg-card p-2"
          >
            {(
              [
                { id: "overview", label: "Genel bakış" },
                { id: "pages", label: "Sayfalar ve biletler" },
                { id: "heatmap", label: "Tıklama haritası" },
                { id: "actions", label: "Aksiyonlar" },
              ] as const
            ).map((section) => (
              <button
                key={section.id}
                type="button"
                onClick={() => setAnalyticsSection(section.id)}
                aria-current={analyticsSection === section.id ? "page" : undefined}
                className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                  analyticsSection === section.id
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground/60 hover:bg-muted"
                }`}
              >
                {section.label}
              </button>
            ))}
          </nav>
        ) : null}

        <div className={activeAdminTab === "events" && eventSection === "overview" ? "" : "hidden"}>
          <EventRegistryAdmin
            events={eventRegistry}
            registry={eventRegistryInfo}
            draft={eventEditor}
            message={eventRegistryMessage}
            loading={eventRegistryLoading}
            setDraft={setEventEditor}
            selectEvent={selectEventRegistryItem}
            createEvent={() => {
              setEventRegistryMessage("");
              setEventEditor(blankEventEditorDraft());
            }}
            refresh={async () => {
              await loadEventRegistry(password, eventEditor.id);
            }}
            saveEvent={saveEventRegistryItem}
            setPrimaryEvent={setPrimaryEventRegistryItem}
            archiveEvent={archiveEventRegistryItem}
            previewEvent={() => {
              const event = eventRegistry.find((item) => item.id === eventEditor.id);
              if (event) startEventPreview(event);
            }}
          />
        </div>

        <section
          className={`mt-5 rounded-[2rem] border border-primary/25 bg-primary/10 p-5 ${
            activeAdminTab === "events" && eventSection !== "overview" ? "" : "hidden"
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.22em] text-primary-deep">
                {eventSection === "data"
                  ? "Etkinlik verileri"
                  : eventSection === "test"
                    ? "Test merkezi"
                    : "Etkinlik akışı"}
              </div>
              <h2 className="mt-1 text-2xl font-black tracking-[-0.03em]">
                {selectedToolsEvent?.title || "Etkinlik seç"}
              </h2>
              <p className="mt-1 text-sm text-foreground/60">
                {eventSection === "test"
                  ? "Bu etkinliğin sanal kayıtlarını, cevaplarını ve eşleşmelerini canlı veriden ayrı incele."
                  : eventSection === "data"
                    ? "Bu etkinliğin uygulama kayıtları ve katılımcı verileri."
                    : "Uygulama sırasını ve etkinlik anındaki geçişleri yönet."}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {selectedToolsEvent
                  ? eventProductKeys.map((product) => (
                      <span
                        key={product}
                        className={`rounded-full px-3 py-1 text-xs font-black ${
                          selectedToolsEvent.products[product].enabled
                            ? "bg-primary text-primary-foreground"
                            : "border border-border bg-background/70 text-foreground/40"
                        }`}
                      >
                        {selectedToolsEvent.products[product].label} ·{" "}
                        {selectedToolsEvent.products[product].enabled ? "aktif" : "kapalı"}
                      </span>
                    ))
                  : null}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <label className="flex flex-col gap-1 text-xs font-bold text-foreground/60">
                Etkinlik seç
                <select
                  value={selectedToolsEvent?.slug || ""}
                  onChange={(event) => {
                    const selected = eventRegistry.find((item) => item.slug === event.target.value);
                    if (selected) selectEventRegistryItem(selected);
                  }}
                  className="min-w-48 rounded-xl border border-primary/25 bg-background px-3 py-2 text-sm font-bold text-foreground"
                >
                  {eventRegistry.map((event) => (
                    <option key={event.id} value={event.slug}>
                      {event.shortTitle}
                    </option>
                  ))}
                </select>
              </label>
              {eventSection !== "test" ? (
                <a
                  href={selectedToolsEvent?.slug === "14-kasim-2026" ? "/launch-space" : withEventSelection("/linkler", selectedToolsEventSelection)}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-primary/30 bg-background px-4 py-2 text-sm font-bold"
                >
                  {selectedToolsEvent?.slug === "14-kasim-2026" ? "launchspace girişini aç" : "Linkler girişini aç"}
                </a>
              ) : null}
              {eventSection === "data" ? (
                <button
                  type="button"
                  onClick={() =>
                    void loadSelectedEventTools(selectedToolsEventSlug, password, eventRegistry)
                  }
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
                >
                  <RefreshCcw size={15} /> verileri yenile
                </button>
              ) : null}
            </div>
          </div>
        </section>

        {activeAdminTab === "events" && eventSection === "flow" && selectedToolsEvent ? (
          <EventFlowAdmin
            key={selectedToolsEvent.id}
            password={password}
            event={selectedToolsEvent}
          />
        ) : null}

        {activeAdminTab === "events" && eventSection === "test" && selectedToolsEvent ? (
          <EventTestCenter
            key={selectedToolsEvent.id}
            event={selectedToolsEvent}
            password={password}
          />
        ) : null}

        <section
          className={`mt-7 overflow-hidden rounded-[2rem] border border-primary/25 bg-[radial-gradient(circle_at_top_left,rgba(143,203,208,0.22),transparent_34%),linear-gradient(135deg,hsl(var(--card)),hsl(var(--background)))] p-5 shadow-[var(--shadow-card)] ${
            activeAdminTab === "analytics" && analyticsSection === "overview" ? "" : "hidden"
          }`}
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.25em] text-primary-deep">
                notwork analytics
              </div>
              <h2 className="mt-2 text-3xl font-black tracking-[-0.04em] sm:text-5xl">
                Genel bakış
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-foreground/60">
                Ziyaret, bilet tıklaması, buton davranışı ve sayfada geçirilen süreyi tek ekranda
                takip et.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-background/70 px-4 py-3 text-sm">
              <span className="text-foreground/45">Tarih aralığı</span>
              <div className="font-black">{days} gün</div>
            </div>
          </div>
          {analyticsCoverage ? (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/25 bg-background/75 p-4">
              <div>
                <div className="text-xs font-black uppercase tracking-[0.18em] text-primary-deep">
                  Veri kapsamı
                </div>
                <p className="mt-1 text-sm font-bold">
                  {formatAnalyticsDate(analyticsCoverage.from)} –{" "}
                  {formatAnalyticsDate(analyticsCoverage.to)}
                </p>
                <p className="mt-1 text-xs text-foreground/55">
                  {backfillProgress.running
                    ? `Geçmiş veriler hazırlanıyor: ${backfillProgress.completed}/${backfillProgress.total} gün`
                    : missingAnalyticsDays.length
                      ? `${missingAnalyticsDays.length} aktif gün henüz hazırlanmadı.`
                      : `${analyticsCoverage.activityDays} aktif gün eksiksiz raporlanıyor.`}
                </p>
              </div>
              {backfillProgress.running ? (
                <div className="w-full max-w-xs">
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-[width]"
                      style={{
                        width: `${Math.round(
                          (backfillProgress.completed / Math.max(1, backfillProgress.total)) * 100,
                        )}%`,
                      }}
                    />
                  </div>
                  {backfillProgress.failed > 0 ? (
                    <p className="mt-1 text-right text-xs text-destructive">
                      {backfillProgress.failed} gün tekrar denenecek
                    </p>
                  ) : null}
                </div>
              ) : missingAnalyticsDays.length ? (
                <button
                  type="button"
                  onClick={() => backfillAnalytics(missingAnalyticsDays)}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-black text-primary-foreground"
                >
                  <RefreshCcw size={14} /> geçmiş veriyi hazırla
                </button>
              ) : (
                <span className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-3 py-2 text-xs font-black text-primary-deep">
                  <Check size={14} /> eksiksiz
                </span>
              )}
            </div>
          ) : null}
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <Metric icon={Users} label="Oturum" value={report.sessions} />
            <Metric icon={Eye} label="Sayfa görüntüleme" value={report.pageViews} />
            <Metric icon={Ticket} label="Bilet tıklaması" value={report.ticketClicks} highlight />
            <Metric
              icon={BarChart3}
              label="100 oturum başına bilet tıklaması"
              value={report.conversion}
              highlight
            />
            <Metric icon={MousePointerClick} label="Toplam tıklama" value={report.clicks} />
            <Metric icon={Activity} label="Ort. süre" value={`${report.averageTime} sn`} />
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <Metric
              icon={Ticket}
              label="22 Kasım · Sahne bilet tıklaması"
              value={report.ticketClicksByEvent.november22}
              highlight
            />
            <Metric
              icon={Ticket}
              label="19 Aralık · Fast bilet tıklaması"
              value={report.ticketClicksByEvent.december19}
              highlight
            />
          </div>
          <section className="mt-4 rounded-2xl border border-primary/30 bg-primary/5 p-4"><h3 className="font-black">🇩🇪 Almanya · 12 Aralık Münih</h3><Metric icon={Ticket} label="Almanya bilet tıklaması" value={report.ticketClicksByEvent.germanyDecember12} highlight /><p className="mt-2 text-xs">Meta: TicketButtonClick · InitiateCheckout · EUR</p><code className="text-xs">notwork-sahne-de-2026-12-12</code><div className="mt-3 flex gap-4"><button className="underline" onClick={()=>{setSelectedEventAnalyticsPath("/de/12-aralik");setAnalyticsSection("pages");}}>Almanya sayfa analizi</button><button className="underline" onClick={()=>{setSelectedHeatmapPath("/de/12-aralik");setAnalyticsSection("heatmap");}}>Almanya ısı haritası</button><a href="/de/12-aralik" target="_blank" rel="noreferrer" className="underline">Bilet sayfası ↗</a></div></section>
          <details className="mt-3 rounded-2xl border border-border bg-background px-4 py-3">
            <summary className="cursor-pointer text-xs font-black uppercase tracking-[0.16em] text-foreground/55">
              Geçmiş etkinlik verileri
            </summary>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <Metric
                icon={Ticket}
                label="17 Eylül bilet tıklaması"
                value={report.ticketClicksByEvent.september17}
              />
              <Metric
                icon={Ticket}
                label="11 Ekim bilet tıklaması"
                value={report.ticketClicksByEvent.october11}
              />
              <Metric
                icon={Ticket}
                label="14 Temmuz bilet tıklaması"
                value={report.ticketClicksByEvent.july14}
              />
              <Metric
                icon={Ticket}
                label="21 Ağustos bilet tıklaması"
                value={report.ticketClicksByEvent.august21}
              />
            </div>
          </details>
        </section>

        <section
          className={`mt-6 overflow-hidden rounded-[2rem] border border-border bg-card p-5 ${
            activeAdminTab === "analytics" && analyticsSection === "pages" ? "" : "hidden"
          }`}
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs font-black uppercase tracking-[0.22em] text-primary-deep">
                Etkinlik sayfası analizi
              </div>
              <h2 className="mt-2 text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                Sayfa ve bilet performansı
              </h2>
              <p className="mt-1 text-sm text-foreground/55">
                Bilet bağlantısına tıklayan oturumların oranını gösterir. Tamamlanan satışlar için biletimGO siparişlerine bak.
              </p>
            </div>
            <div className="flex max-w-full gap-2 overflow-x-auto pb-1">
              {eventPageAnalyticsOptions.map((option) => (
                <button
                  key={option.path}
                  type="button"
                  onClick={() => setSelectedEventAnalyticsPath(option.path)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-black ${
                    selectedEventAnalyticsPath === option.path
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-background"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {selectedEventAnalyticsPath === "/19-aralik" && <div className="mt-4 rounded-2xl border border-primary/25 bg-primary/5 p-4 text-sm">
            <strong>19 Aralık · Fast takip kurulumu</strong>
            <p className="mt-1 text-foreground/65">Meta: TicketButtonClick · InitiateCheckout</p>
            <code className="block break-all text-xs">notwork-fast-2026-12-19</code>
            <div className="mt-3 flex flex-wrap gap-3"><a href="/19-aralik" target="_blank" rel="noreferrer" className="font-bold underline">Bilet sayfasını aç ↗</a><button type="button" className="font-bold underline" onClick={() => { setSelectedHeatmapPath("/19-aralik"); setAnalyticsSection("heatmap"); }}>19 Aralık ısı haritası</button></div>
            <p className="mt-2 text-xs text-foreground/55">Bu veriler bilet butonuna yönlenmeyi ölçer. BiletimGO’da tamamlanan satış sayısı değildir.</p>
          </div>}
          {ticketTest.active && ticketTest.paths.includes(selectedEventAnalyticsPath) && (
            <div className="mt-5">
              <TicketTestReport summaries={dailySummaries} />
            </div>
          )}
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Metric icon={Eye} label="Sayfa görüntüleme" value={eventPageReport.pageViews} />
            <Metric icon={Users} label="Tekil oturum" value={eventPageReport.sessions} />
            <Metric
              icon={Ticket}
              label="Bilet tıklaması"
              value={eventPageReport.ticketClicks}
              highlight
            />
            <Metric
              icon={BarChart3}
              label="Bilete tıklayan oturum oranı"
              value={eventPageReport.conversion === null ? "—" : `%${eventPageReport.conversion}`}
              highlight
            />
            <Metric icon={Activity} label="Ort. süre" value={`${eventPageReport.averageTime} sn`} />
          </div>

          {eventPageReport.legacyClicks && (
            <p className="mt-2 text-xs text-muted-foreground">
              Eski kayıtlarda tekil tıklama bilgisi eksik olduğu için bu dönem için oran hesaplanamadı.
            </p>
          )}
          <div className="mt-5 grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
            <ChartCard
              title="Etkinlik sayfası trafik grafiği"
              description={`${days} günlük seçili sayfa görünümü`}
            >
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={eventPageReport.timeline}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="day"
                    tickLine={false}
                    axisLine={false}
                    fontSize={11}
                    minTickGap={28}
                  />
                  <YAxis tickLine={false} axisLine={false} fontSize={11} />
                  <Tooltip contentStyle={{ borderRadius: 14, borderColor: "hsl(var(--border))" }} />
                  <Area
                    type="monotone"
                    dataKey="pageViews"
                    name="Sayfa"
                    stroke="#2f9aa5"
                    fill="#8fcbd055"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="ticketClicks"
                    name="Bilet"
                    stroke="#d4af37"
                    fill="transparent"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
            <ReportList title="Bu sayfadaki butonlar" rows={eventPageReport.buttonActions} />
          </div>
        </section>

        <section
          className={`mt-6 grid gap-5 lg:grid-cols-3 ${
            activeAdminTab === "analytics" && analyticsSection === "pages" ? "" : "hidden"
          }`}
        >
          <ReportList title="En çok görüntülenen sayfalar" rows={report.topPages} />
          <ReportList title="Trafik kaynakları" rows={report.sources} />
          <ReportList title="Kaydırma derinliği" rows={report.scrollDepth} suffix=" ulaşım" />
        </section>

        <section
          className={`mt-6 overflow-hidden rounded-[2rem] border border-border bg-card p-5 ${
            activeAdminTab === "analytics" && analyticsSection === "heatmap" ? "" : "hidden"
          }`}
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.22em] text-primary-deep">
                <Flame size={15} /> tıklama ısı haritası
              </div>
              <h2 className="mt-2 text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                Her sayfadaki ilgiyi gör
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-foreground/55">
                Anonim tıklamalar sayfa ve cihaz türüne göre gerçek ekranın üzerinde gösterilir.
              </p>
            </div>
            <div className="grid min-w-[260px] gap-1.5">
              <label htmlFor="heatmap-page" className="text-xs font-black text-foreground/55">
                Sayfa
              </label>
              <select
                id="heatmap-page"
                value={activeHeatmapPath}
                onChange={(event) => setSelectedHeatmapPath(event.target.value)}
                className="rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-bold outline-none focus:border-primary"
              >
                {heatmapPages.map((page) => (
                  <option key={page.path} value={page.path}>
                    {page.path} · {page.pageViews} görüntüleme · {page.clicks} tıklama
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex rounded-full border border-border bg-muted/45 p-1">
              {(
                [
                  ["mobile", "Mobil", Smartphone],
                  ["tablet", "Tablet", Tablet],
                  ["desktop", "Masaüstü", Monitor],
                ] as const
              ).map(([device, label, Icon]) => (
                <button
                  key={device}
                  type="button"
                  onClick={() => setSelectedHeatmapDevice(device)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-black transition ${
                    selectedHeatmapDevice === device
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-foreground/55"
                  }`}
                >
                  <Icon size={14} /> {label}
                </button>
              ))}
            </div>
            <div className="flex gap-2 text-xs">
              <span className="rounded-full bg-primary/10 px-3 py-2 font-black text-primary-deep">
                {heatmapReport.total} gerçek tıklama
              </span>
              {legacyHeatmapActions.total ? (
                <span className="rounded-full bg-violet-500/10 px-3 py-2 font-black text-violet-700">
                  {legacyHeatmapActions.total} geçmiş tahmini
                </span>
              ) : null}
              <span className="rounded-full bg-muted px-3 py-2 font-bold text-foreground/55">
                {heatmapReport.points.length} aktif alan
              </span>
            </div>
          </div>

          <ClickHeatmap
            path={activeHeatmapPath}
            device={selectedHeatmapDevice}
            points={heatmapReport.points}
            max={heatmapReport.max}
            legacyActions={legacyHeatmapActions.actions}
          />
          <p className="mt-3 text-xs leading-relaxed text-foreground/45">
            Harita yalnızca analiz izni veren ziyaretçilerin bu sürüm yayına alındıktan sonraki
            tıklamalarını içerir. Form alanlarının içeriği ve kişisel veri kaydedilmez.
          </p>
        </section>

        <section
          className={`mt-6 grid gap-5 xl:grid-cols-[1.3fr_0.7fr] ${
            activeAdminTab === "analytics" && analyticsSection === "overview" ? "" : "hidden"
          }`}
        >
          <ChartCard
            title="Günlük trafik akışı"
            description="Sayfa görüntüleme, oturum ve bilet ilgisi"
          >
            <ResponsiveContainer width="100%" height={290}>
              <AreaChart data={report.timeline}>
                <defs>
                  <linearGradient id="views" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#8fcbd0" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#8fcbd0" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="tickets" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#d4af37" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#d4af37" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="day"
                  tickLine={false}
                  axisLine={false}
                  fontSize={11}
                  minTickGap={28}
                />
                <YAxis tickLine={false} axisLine={false} fontSize={11} />
                <Tooltip contentStyle={{ borderRadius: 14, borderColor: "hsl(var(--border))" }} />
                <Area
                  type="monotone"
                  dataKey="pageViews"
                  name="Sayfa"
                  stroke="#2f9aa5"
                  fill="url(#views)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="sessions"
                  name="Oturum"
                  stroke="#6a7ee8"
                  fill="transparent"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="ticketClicks"
                  name="Bilet"
                  stroke="#d4af37"
                  fill="url(#tickets)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Cihaz dağılımı" description="Mobil / tablet / desktop kırılımı">
            <ResponsiveContainer width="100%" height={290}>
              <PieChart>
                <Pie
                  data={report.devices}
                  dataKey="value"
                  nameKey="label"
                  innerRadius={62}
                  outerRadius={96}
                  paddingAngle={4}
                >
                  {report.devices.map((entry, index) => (
                    <Cell
                      key={entry.label}
                      fill={["#8fcbd0", "#d4af37", "#6a7ee8", "#ef7b7b"][index % 4]}
                    />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 14, borderColor: "hsl(var(--border))" }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid gap-2">
              {report.devices.map((device) => (
                <div
                  key={device.label}
                  className="flex justify-between rounded-xl bg-muted/50 px-3 py-2 text-xs"
                >
                  <span>{device.label}</span>
                  <strong>{device.value}</strong>
                </div>
              ))}
            </div>
          </ChartCard>
        </section>

        <section
          className={`mt-6 grid gap-5 ${
            activeAdminTab === "analytics" && analyticsSection === "actions" ? "" : "hidden"
          }`}
        >
          <ChartCard title="Buton takip paneli" description="En çok tıklanan CTA ve linkler">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={report.buttonActions}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  fontSize={10}
                  interval={0}
                  angle={-12}
                  textAnchor="end"
                  height={60}
                />
                <YAxis tickLine={false} axisLine={false} fontSize={11} />
                <Tooltip contentStyle={{ borderRadius: 14, borderColor: "hsl(var(--border))" }} />
                <Bar dataKey="value" radius={[10, 10, 0, 0]} fill="#8fcbd0" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </section>

        <section
          className={`mt-6 grid gap-5 lg:grid-cols-2 ${
            activeAdminTab === "analytics" && analyticsSection === "actions" ? "" : "hidden"
          }`}
        >
          <ActionTable title="Son buton ve CTA tıklamaları" events={report.buttonEvents} />
          <ActionTable
            title="Son form ve networking aksiyonları"
            events={report.formAndNetworkEvents}
          />
        </section>

        <section
          className={`mt-6 grid gap-5 ${
            activeAdminTab === "analytics" && analyticsSection === "actions" ? "" : "hidden"
          }`}
        >
          <ReportList title="En çok kullanılan aksiyonlar" rows={report.topActions} />
        </section>

        <div className={activeAdminTab === "events" && eventSection === "data" ? "" : "hidden"}>
          {selectedToolsEvent && activeEventDataProduct ? (
            <nav
              aria-label="Uygulama verileri"
              className="mt-5 flex gap-2 overflow-x-auto rounded-2xl border border-border bg-card p-2"
            >
              {eventProductKeys
                .filter((product) => selectedToolsEvent.products[product].enabled)
                .sort(
                  (a, b) =>
                    selectedToolsEvent.products[a].order - selectedToolsEvent.products[b].order,
                )
                .map((product) => (
                  <button
                    key={product}
                    type="button"
                    onClick={() => setEventDataProduct(product)}
                    aria-current={activeEventDataProduct === product ? "page" : undefined}
                    className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold ${
                      activeEventDataProduct === product
                        ? "bg-primary text-primary-foreground"
                        : "text-foreground/60 hover:bg-muted"
                    }`}
                  >
                    {selectedToolsEvent.products[product].label}
                  </button>
                ))}
            </nav>
          ) : null}
          {eventToolsLoading ? (
            <div
              role="status"
              className="mt-6 rounded-2xl border border-primary/20 bg-card px-5 py-6 text-sm font-semibold text-foreground/60"
            >
              {selectedToolsEvent?.shortTitle || "Etkinlik"} verileri yükleniyor…
            </div>
          ) : null}
          {!eventToolsLoading ? (
            <>
              {selectedToolsEvent?.products.wordcloud.enabled &&
              activeEventDataProduct === "wordcloud" ? (
                <WordcloudAdmin
                  eventTitle={selectedToolsEvent.shortTitle}
                  selection={selectedToolsEventSelection}
                  questions={wordcloudQuestions}
                  answers={wordcloudAnswers}
                  results={wordcloudResults}
                  database={wordcloudDatabase}
                  draft={wordcloudDraft}
                  message={wordcloudMessage}
                  setDraft={setWordcloudDraft}
                  refresh={async () => {
                    await loadWordcloud(password, selectedToolsEventSlug);
                  }}
                  wordcloudAction={wordcloudAction}
                />
              ) : null}

              {selectedToolsEvent?.products.matchlab.enabled &&
              activeEventDataProduct === "matchlab" ? (
                <>
                  <MatchQualityPanel key={selectedToolsEvent.id} password={password} />
                  <EventNetworkAdmin
                    eventTitle={selectedToolsEvent.shortTitle}
                    selection={selectedToolsEventSelection}
                    registrations={eventRegistrations}
                    database={eventDatabase}
                    matching={matchLaunch}
                    launching={matchLaunching}
                    launchMatches={launchEventMatches}
                    message={networkMessage}
                    refresh={async () => {
                      await loadEventNetwork(password, selectedToolsEventSlug);
                    }}
                    seedSamples={seedEventNetwork}
                    resetDemo={resetEventNetwork}
                  />
                </>
              ) : null}

              {selectedToolsEvent?.products.five.enabled && activeEventDataProduct === "five" ? (
                <FiveAdmin
                  eventTitle={selectedToolsEvent.shortTitle}
                  selection={selectedToolsEventSelection}
                  data={fiveData}
                  message={fiveMessage}
                  refresh={() => loadFive(password, selectedToolsEventSlug)}
                  runAction={fiveAction}
                />
              ) : null}

              {selectedToolsEvent &&
              eventProductKeys.every((product) => !selectedToolsEvent.products[product].enabled) ? (
                <div className="mt-8 rounded-2xl border border-border bg-card p-6 text-sm text-foreground/55">
                  Bu etkinlik için henüz aktif bir ürün yok. Etkinlikler → Etkinlikler bölümünden
                  ürün açabilirsin.
                </div>
              ) : null}
            </>
          ) : null}
        </div>

        {activeAdminTab === "networking" ? (
          <nav
            aria-label="Networking bölümleri"
            className="mt-5 flex gap-2 rounded-2xl border border-border bg-card p-2"
          >
            {(
              [
                { id: "members", label: "Üyeler ve onaylar" },
                { id: "profiles", label: "Profiller" },
              ] as const
            ).map((section) => (
              <button
                key={section.id}
                type="button"
                onClick={() => setNetworkingSection(section.id)}
                aria-current={networkingSection === section.id ? "page" : undefined}
                className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                  networkingSection === section.id
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-foreground/60 hover:bg-muted"
                }`}
              >
                {section.label}
              </button>
            ))}
          </nav>
        ) : null}

        <div
          className={
            activeAdminTab === "networking" && networkingSection === "members" ? "" : "hidden"
          }
        >
          <NetworkingAdmin
            members={members}
            requests={requests}
            draft={memberDraft}
            editingUsername={editingUsername}
            message={networkMessage}
            setDraft={setMemberDraft}
            setEditingUsername={setEditingUsername}
            networkAction={networkAction}
          />
        </div>

        <div
          className={
            activeAdminTab === "networking" && networkingSection === "profiles" ? "" : "hidden"
          }
        >
          <AnnouncementAdmin password={password} />
          <MemberOperationsAdmin password={password} refresh={() => loadMemberProfiles(password)} />
          <MemberProfilesAdmin
            profiles={memberProfiles}
            references={memberReferences}
            credentials={temporaryCredentials}
            message={profileMessage}
            refresh={() => loadMemberProfiles(password)}
            syncMembers={() => memberProfileAction("syncMembers")}
            issueCredentials={() => memberProfileAction("issueCredentials")}
            resetPassword={resetMemberPassword}
            moderateReference={moderateMemberReference}
          />
        </div>

        <div className={activeAdminTab === "surveys" ? "" : "hidden"}>
          <SurveyAdmin data={surveyData} refresh={() => loadSurveys(password)} />
        </div>

        <section
          className={`mt-6 overflow-hidden rounded-2xl border border-border bg-card ${
            activeAdminTab === "analytics" && analyticsSection === "actions" ? "" : "hidden"
          }`}
        >
          <div className="border-b border-border px-5 py-4 font-bold">Son 100 aksiyon</div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-muted/60 text-xs text-foreground/50">
                <tr>
                  <th className="px-4 py-3">Zaman</th>
                  <th className="px-4 py-3">Aksiyon</th>
                  <th className="px-4 py-3">Sayfa</th>
                  <th className="px-4 py-3">Detay</th>
                  <th className="px-4 py-3">Cihaz</th>
                </tr>
              </thead>
              <tbody>
                {events.slice(0, 100).map((event) => (
                  <tr key={event.id} className="border-t border-border/70">
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-foreground/50">
                      {new Date(event.timestamp).toLocaleString("tr-TR")}
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      {eventNames[event.type] || event.type}
                    </td>
                    <td className="px-4 py-3">{event.path}</td>
                    <td className="max-w-xs truncate px-4 py-3 text-foreground/60">
                      {event.label ||
                        (event.value
                          ? `${event.value}${event.type === "page_time" ? " sn" : "%"}`
                          : "—")}
                    </td>
                    <td className="px-4 py-3 text-foreground/50">{event.device || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}

function SurveyAdmin({
  data,
  refresh,
}: {
  data: PostEventSurveyAdminPayload | null;
  refresh: () => Promise<unknown>;
}) {
  const followUpLabels: Record<string, string> = {
    none: "henüz değil",
    planning: "planlıyor",
    messaged: "yazıştı",
    met: "tekrar buluştu",
    ongoing: "birlikte üretiyor",
  };
  const metrics = data
    ? [
        ["Yanıt", data.summary.total],
        ["Deneyim", `${data.summary.overallAverage}/5`],
        ["Bağlantı", `${data.summary.connectionAverage}/5`],
        ["Bağın devamı", `${data.summary.continuedConnectionAverage}/5`],
        ["Somut takip", `%${data.summary.meaningfulFollowUpRate}`],
      ]
    : [];

  return (
    <section className="mt-6 rounded-[2rem] border border-border bg-card p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-xs font-black uppercase tracking-[0.2em] text-primary-deep">
            etkinlik sonrası
          </div>
          <h2 className="mt-2 text-3xl font-black tracking-[-0.04em]">Bağ kuruldu mu</h2>
          <p className="mt-2 max-w-2xl text-sm text-foreground/55">
            Etkinlik deneyimi bağlantı kalitesi ve etkinlikten sonra devam eden ilişkiler.
          </p>
        </div>
        <div className="flex gap-2">
          <a
            href="/anket"
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-border bg-background px-4 py-2 text-sm font-bold"
          >
            anketi aç
          </a>
          <button
            type="button"
            onClick={() => void refresh()}
            className="rounded-full bg-primary px-4 py-2 text-sm font-black text-primary-foreground"
          >
            yenile
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {metrics.map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-primary/15 bg-primary/8 p-4">
            <div className="text-xs font-bold text-foreground/45">{label}</div>
            <div className="mt-2 text-3xl font-black text-primary-deep">{value}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-border">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-muted/60 text-xs text-foreground/50">
            <tr>
              <th className="px-4 py-3">Katılımcı</th>
              <th className="px-4 py-3">Etkinlik</th>
              <th className="px-4 py-3">Deneyim</th>
              <th className="px-4 py-3">Bağlantı</th>
              <th className="px-4 py-3">Devam</th>
              <th className="px-4 py-3">Sonraki temas</th>
              <th className="px-4 py-3">Somut çıktı</th>
              <th className="px-4 py-3">Tarih</th>
            </tr>
          </thead>
          <tbody>
            {(data?.responses || []).map((response) => (
              <tr key={response.id} className="border-t border-border/70 align-top">
                <td className="px-4 py-3 font-bold">
                  {response.memberName}
                  {response.memberUsername ? (
                    <span className="mt-1 block text-xs font-normal text-foreground/40">
                      @{response.memberUsername}
                    </span>
                  ) : null}
                </td>
                <td className="px-4 py-3">{response.eventTitle}</td>
                <td className="px-4 py-3 font-black">{response.overallRating}/5</td>
                <td className="px-4 py-3 font-black">{response.connectionRating}/5</td>
                <td className="px-4 py-3 font-black">{response.continuedConnectionRating}/5</td>
                <td className="px-4 py-3">
                  {followUpLabels[response.followUp] || response.followUp}
                </td>
                <td className="max-w-sm px-4 py-3 leading-6 text-foreground/65">
                  {response.outcome}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-xs text-foreground/45">
                  {new Date(response.createdAt).toLocaleString("tr-TR")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data && data.responses.length === 0 ? (
          <p className="p-6 text-sm text-foreground/50">Henüz anket yanıtı yok.</p>
        ) : null}
      </div>
    </section>
  );
}

function downloadTemporaryCredentials(credentials: TemporaryMemberCredential[]) {
  const escapeCsv = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const rows = [
    ["ad soyad", "eposta", "kullanıcı adı", "geçici şifre"],
    ...credentials.map((credential) => [
      credential.name,
      credential.email,
      credential.username,
      credential.temporaryPassword,
    ]),
  ];
  const csv = `\uFEFF${rows.map((row) => row.map(escapeCsv).join(",")).join("\n")}`;
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `notwork-gecici-uyelik-sifreleri-${new Date().toISOString().slice(0, 10)}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}

function MemberProfilesAdmin({
  profiles,
  references,
  credentials,
  message,
  refresh,
  syncMembers,
  issueCredentials,
  resetPassword,
  moderateReference,
}: {
  profiles: NotworkMemberProfile[];
  references: NotworkMemberReference[];
  credentials: TemporaryMemberCredential[];
  message: string;
  refresh: () => Promise<void>;
  syncMembers: () => Promise<void>;
  issueCredentials: () => Promise<void>;
  resetPassword: (profile: NotworkMemberProfile) => Promise<void>;
  moderateReference: (
    reference: NotworkMemberReference,
    status: "approved" | "rejected",
  ) => Promise<void>;
}) {
  const verifiedCount = profiles.filter((profile) => profile.verifiedMember).length;
  const issuedCount = profiles.filter((profile) => profile.credentialIssuedAt).length;
  const publicCount = profiles.filter((profile) => profile.publicProfileEnabled).length;
  const eventQrProfiles = profiles.filter((profile) => profile.membershipSource === "event-qr");
  const pendingReferenceCount = references.filter(
    (reference) => reference.status === "pending",
  ).length;
  const profileNames = new Map(profiles.map((profile) => [profile.username, profile.name]));

  return (
    <section className="mt-8 overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border px-5 py-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.18em] text-primary-deep">
            <ShieldCheck size={16} /> Notwork Profile
          </div>
          <h2 className="mt-2 text-2xl font-black">Üye profilleri</h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-foreground/55">
            Yeni profiller kayıt tamamlandığında otomatik etkinleşir. Buradan hesapları ve üye
            referanslarını yönetebilirsin.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refresh()}
          className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-2 text-xs font-bold"
        >
          <RefreshCcw size={14} /> yenile
        </button>
      </div>

      <div className="grid gap-3 border-b border-border bg-muted/35 p-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <Metric icon={Users} label="Profil kaydı" value={profiles.length} highlight />
        <Metric icon={ShieldCheck} label="Doğrulanmış etkinlik üyesi" value={verifiedCount} />
        <Metric icon={Ticket} label="Etkinlik QR üyesi" value={eventQrProfiles.length} />
        <Metric icon={KeyRound} label="Geçici şifre atanmış" value={issuedCount} />
        <Metric icon={Eye} label="Yayındaki business kart" value={publicCount} />
        <Metric
          icon={MessageSquareQuote}
          label="Onay bekleyen referans"
          value={pendingReferenceCount}
        />
      </div>

      <div className="border-b border-border p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-black uppercase tracking-[0.16em] text-primary-deep">
              Otomatik doğrulanan üyeler
            </div>
            <h3 className="mt-1 text-lg font-black">Etkinlik QR katılımcıları</h3>
            <p className="mt-1 text-xs leading-5 text-foreground/50">
              Etkinlik girişindeki özel kayıt akışından gelenler de otomatik etkinleşir.
            </p>
          </div>
          <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-black text-primary-deep">
            {eventQrProfiles.length} üye
          </span>
        </div>
        <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
          {eventQrProfiles.slice(0, 20).map((profile) => (
            <div
              key={profile.id}
              className="min-w-[220px] rounded-2xl border border-primary/20 bg-primary/5 p-3"
            >
              <div className="font-black">{profile.name}</div>
              <div className="mt-1 text-xs text-foreground/50">@{profile.username}</div>
              <div className="mt-2 text-[11px] font-bold text-primary-deep">
                {profile.autoApprovedEventId || profile.attendedEvents.at(-1) || "etkinlik"}
              </div>
            </div>
          ))}
          {eventQrProfiles.length === 0 ? (
            <p className="rounded-2xl bg-muted/60 px-4 py-3 text-sm font-semibold text-foreground/45">
              Henüz etkinlik QR kaydı yok.
            </p>
          ) : null}
        </div>
      </div>

      <div className="border-b border-border p-5">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void syncMembers()}
            className="rounded-full bg-primary px-4 py-2.5 text-sm font-black text-primary-foreground"
          >
            etkinlik üyelerini eşitle
          </button>
          <button
            type="button"
            onClick={() => {
              if (
                confirm(
                  "Yalnızca henüz şifresi olmayan doğrulanmış üyeler için geçici şifre üretilecek. Devam edilsin mi?",
                )
              ) {
                void issueCredentials();
              }
            }}
            disabled={verifiedCount === 0}
            className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm font-black disabled:opacity-40"
          >
            <KeyRound size={16} /> geçici şifreleri üret
          </button>
          {credentials.length > 0 ? (
            <button
              type="button"
              onClick={() => downloadTemporaryCredentials(credentials)}
              className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-sm font-black text-background"
            >
              CSV indir · {credentials.length} üye
            </button>
          ) : null}
        </div>
        {message ? <p className="mt-3 text-sm font-semibold text-primary-deep">{message}</p> : null}
        {credentials.length > 0 ? (
          <p className="mt-2 text-xs font-semibold text-destructive">
            Bu şifre listesi sayfa yenilenince kaybolur. CSV dosyasını şimdi indir ve güvenli tut.
          </p>
        ) : null}
      </div>

      <div className="border-b border-border p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-black uppercase tracking-[0.16em] text-primary-deep">
              Üye referansları
            </div>
            <h3 className="mt-1 text-lg font-black">Onay kuyruğu</h3>
          </div>
          <span className="rounded-full bg-muted px-3 py-1 text-xs font-black">
            {pendingReferenceCount} bekliyor
          </span>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {references
            .filter((reference) => reference.status === "pending")
            .map((reference) => (
              <article
                key={reference.id}
                className="rounded-2xl border border-border bg-background p-4"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-foreground/55">
                  <span>{reference.authorName}</span>
                  <span>→</span>
                  <span>
                    {profileNames.get(reference.targetUsername) || `@${reference.targetUsername}`}
                  </span>
                  <span className="rounded-full bg-primary/15 px-2 py-1 text-primary-deep">
                    {reference.skill}
                  </span>
                </div>
                <p className="mt-3 text-sm font-semibold leading-6">“{reference.message}”</p>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => void moderateReference(reference, "approved")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-2 text-xs font-black text-primary-foreground"
                  >
                    <Check size={14} /> yayınla
                  </button>
                  <button
                    type="button"
                    onClick={() => void moderateReference(reference, "rejected")}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-2 text-xs font-black"
                  >
                    <X size={14} /> reddet
                  </button>
                </div>
              </article>
            ))}
        </div>
        {pendingReferenceCount === 0 ? (
          <p className="mt-4 rounded-2xl bg-muted/60 p-4 text-sm font-semibold text-foreground/45">
            Onay bekleyen referans yok.
          </p>
        ) : null}
      </div>

      <div className="max-h-[620px] overflow-auto">
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead className="sticky top-0 bg-muted text-xs text-foreground/50">
            <tr>
              <th className="px-4 py-3">Üye</th>
              <th className="px-4 py-3">Doğrulama</th>
              <th className="px-4 py-3">Kayıt kaynağı</th>
              <th className="px-4 py-3">Etkinlikler</th>
              <th className="px-4 py-3">Profil durumu</th>
              <th className="px-4 py-3">Business kart</th>
              <th className="px-4 py-3">Giriş</th>
            </tr>
          </thead>
          <tbody>
            {profiles.map((profile) => (
              <tr key={profile.id} className="border-t border-border/70">
                <td className="px-4 py-3">
                  <div className="font-bold">{profile.name}</div>
                  <div className="text-xs text-foreground/45">
                    @{profile.username} · {profile.email}
                  </div>
                </td>
                <td className="px-4 py-3">
                  {profile.verifiedMember ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-1 text-xs font-black text-primary-deep">
                      <ShieldCheck size={13} /> Doğrulanmış Notwork Üyesi
                    </span>
                  ) : (
                    <span className="text-xs text-foreground/40">doğrulanmadı</span>
                  )}
                </td>
                <td className="px-4 py-3 text-xs font-semibold text-foreground/60">
                  {profile.membershipSource === "event-qr"
                    ? "etkinlik QR · otomatik"
                    : profile.membershipSource === "profile-application"
                      ? "profil başvurusu"
                      : "etkinlik aktarımı"}
                </td>
                <td className="px-4 py-3 text-xs font-semibold text-foreground/60">
                  {profile.attendedEvents.join(", ") || "—"}
                </td>
                <td className="px-4 py-3">
                  {profile.status === "pending"
                    ? "onay bekliyor"
                    : profile.status === "rejected"
                      ? "reddedildi"
                      : profile.status}
                </td>
                <td className="px-4 py-3 text-xs font-semibold">
                  {profile.publicProfileEnabled ? (
                    <a
                      href={`/u/${encodeURIComponent(profile.username)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary-deep hover:underline"
                    >
                      yayında →
                    </a>
                  ) : (
                    <span className="text-foreground/40">kapalı</span>
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-foreground/55">
                  <div>
                    {profile.credentialIssuedAt
                      ? `şifre atandı · ${new Date(profile.credentialIssuedAt).toLocaleDateString("tr-TR")}`
                      : "şifre bekliyor"}
                  </div>
                  {profile.status === "active" || profile.status === "invited" ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          confirm(
                            `${profile.name} için yeni geçici şifre üretilecek ve açık oturumları kapatılacak. Devam edilsin mi?`,
                          )
                        ) {
                          void resetPassword(profile);
                        }
                      }}
                      className="mt-2 inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1.5 font-black text-foreground hover:bg-muted"
                    >
                      <KeyRound size={13} /> şifreyi sıfırla
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {profiles.length === 0 ? (
          <div className="p-8 text-center text-sm text-foreground/45">
            Henüz profil kaydı yok. Önce etkinlik üyelerini eşitle.
          </div>
        ) : null}
      </div>
    </section>
  );
}

function NetworkingAdmin({
  members,
  requests,
  draft,
  editingUsername,
  message,
  setDraft,
  setEditingUsername,
  networkAction,
}: {
  members: NetworkMember[];
  requests: ChangeRequest[];
  draft: NetworkMember;
  editingUsername: string;
  message: string;
  setDraft: (member: NetworkMember) => void;
  setEditingUsername: (username: string) => void;
  networkAction: (
    action: "create" | "update" | "delete" | "approve" | "reject",
    payload?: Record<string, unknown>,
  ) => Promise<void>;
}) {
  const set =
    (key: keyof NetworkMember) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setDraft({ ...draft, [key]: event.target.value });

  return (
    <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.25fr]">
      <article className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black">Networking üyeleri</h2>
            <p className="mt-1 text-sm text-foreground/50">
              Ekle, düzenle, sil. Admin değişiklikleri direkt yayına çıkar.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setDraft(blankMember);
              setEditingUsername("");
            }}
            className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-2 text-xs font-semibold"
          >
            <Plus size={14} /> yeni
          </button>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            void networkAction(editingUsername ? "update" : "create", {
              username: editingUsername || draft.username,
              member: draft,
            });
          }}
          className="mt-5 grid gap-3 sm:grid-cols-2"
        >
          <AdminField
            label="Kullanıcı adı"
            value={draft.username}
            onChange={set("username")}
            disabled={Boolean(editingUsername)}
            required
          />
          <AdminField label="Ad Soyad" value={draft.name} onChange={set("name")} required />
          <AdminField label="Rol" value={draft.title} onChange={set("title")} required />
          <AdminField label="E-posta" value={draft.email} onChange={set("email")} required />
          <AdminField label="Instagram" value={draft.instagram} onChange={set("instagram")} />
          <AdminField label="LinkedIn" value={draft.linkedin} onChange={set("linkedin")} />
          <AdminField
            className="sm:col-span-2"
            label="Yetenekler"
            value={draft.skills}
            onChange={set("skills")}
          />
          <label className="sm:col-span-2 flex flex-col gap-1.5 text-xs text-foreground/60">
            Motivasyon
            <textarea
              value={draft.motivation}
              onChange={set("motivation")}
              rows={3}
              className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
            />
          </label>
          <button
            type="submit"
            className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            {editingUsername ? "kaydı güncelle" : "yeni kayıt ekle"}
          </button>
          {message && (
            <p className="self-center text-sm font-semibold text-primary-deep">{message}</p>
          )}
        </form>
      </article>

      <article className="rounded-2xl border border-border bg-card p-5">
        <h2 className="text-xl font-black">Onay bekleyen değişiklikler · {requests.length}</h2>
        <div className="mt-4 grid gap-3">
          {requests.length === 0 && (
            <p className="text-sm text-foreground/45">Bekleyen değişiklik yok.</p>
          )}
          {requests.map((request) => (
            <div key={request.id} className="rounded-xl border border-border p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-bold">{request.current.name}</div>
                  <div className="text-xs text-foreground/45">
                    @{request.username} · {new Date(request.requestedAt).toLocaleString("tr-TR")}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => void networkAction("approve", { requestId: request.id })}
                    className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground"
                  >
                    <Check size={14} /> onayla
                  </button>
                  <button
                    type="button"
                    onClick={() => void networkAction("reject", { requestId: request.id })}
                    className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-2 text-xs font-semibold"
                  >
                    <X size={14} /> reddet
                  </button>
                </div>
              </div>
              <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                <ChangeBox title="Mevcut" member={request.current} />
                <ChangeBox title="Önerilen" member={request.proposed} />
              </div>
            </div>
          ))}
        </div>
      </article>

      <article className="overflow-hidden rounded-2xl border border-border bg-card lg:col-span-2">
        <div className="border-b border-border px-5 py-4 font-bold">
          Üye listesi · {members.length}
        </div>
        <div className="max-h-[520px] overflow-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="sticky top-0 bg-muted text-xs text-foreground/50">
              <tr>
                <th className="px-4 py-3">Üye</th>
                <th className="px-4 py-3">Rol</th>
                <th className="px-4 py-3">E-posta</th>
                <th className="px-4 py-3">Sosyal</th>
                <th className="px-4 py-3">İşlem</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.username} className="border-t border-border/70">
                  <td className="px-4 py-3">
                    <div className="font-bold">{member.name}</div>
                    <div className="text-xs text-foreground/45">@{member.username}</div>
                  </td>
                  <td className="px-4 py-3">{member.title}</td>
                  <td className="px-4 py-3">{member.email}</td>
                  <td className="px-4 py-3 text-xs text-foreground/55">
                    {member.instagram ? `IG: ${member.instagram}` : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setDraft(member);
                          setEditingUsername(member.username);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="rounded-full border border-border p-2"
                        aria-label={`${member.name} düzenle`}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`${member.name} kaydı silinsin mi?`)) {
                            void networkAction("delete", { username: member.username });
                          }
                        }}
                        className="rounded-full border border-border p-2 text-destructive"
                        aria-label={`${member.name} sil`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
}

function WordcloudAdmin({
  eventTitle,
  selection,
  questions,
  answers,
  results,
  database,
  draft,
  message,
  setDraft,
  refresh,
  wordcloudAction,
}: {
  eventTitle: string;
  selection: EventSelection;
  questions: WordcloudQuestion[];
  answers: WordcloudAnswer[];
  results: WordcloudResults | null;
  database: EventDatabaseInfo | null;
  draft: Partial<WordcloudQuestion>;
  message: string;
  setDraft: (question: Partial<WordcloudQuestion>) => void;
  refresh: () => Promise<void>;
  wordcloudAction: (
    payload:
      | { action: "saveQuestion"; question: Partial<WordcloudQuestion> }
      | { action: "deleteQuestion"; questionId: string }
      | { action: "toggleAnswer"; answerId: string; isVisible: boolean }
      | { action: "resetDemo" }
      | { action: "seedLoadTest" },
  ) => Promise<void>;
}) {
  const visibleAnswers = answers.filter((answer) => answer.isVisible);
  const [selectedQuestionId, setSelectedQuestionId] = useState("all");
  const questionById = useMemo(
    () => Object.fromEntries(questions.map((question) => [question.id, question])),
    [questions],
  );
  const filteredAnswers = useMemo(
    () =>
      answers
        .filter(
          (answer) => selectedQuestionId === "all" || answer.questionId === selectedQuestionId,
        )
        .sort(
          (first, second) =>
            new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime(),
        ),
    [answers, selectedQuestionId],
  );

  return (
    <section className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <article className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-black">{eventTitle} WordCloud soruları</h2>
            <p className="mt-1 text-sm text-foreground/50">
              Soruları buradan değiştir; cevap formu ve canlı ekran otomatik güncellenir.
            </p>
            <p className="mt-2 text-xs text-foreground/45">
              Aktif DB: <span className="font-bold">{database?.activeDatabaseCode || "-"}</span> ·{" "}
              {database?.mode === "live" ? "canlı" : "demo"}
            </p>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <a
              href={withEventSelection("/21-agustos/sonuclar", selection)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-foreground px-3 py-2 text-xs font-black text-background"
            >
              canlı ekranı aç
            </a>
            <a
              href={withEventSelection("/21-agustos/wordcloud", selection)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-2 text-xs font-black"
            >
              anket ekranı
            </a>
            {database?.mode !== "live" ? (
              <button
                type="button"
                onClick={() => void wordcloudAction({ action: "seedLoadTest" })}
                className="inline-flex items-center gap-1 rounded-full border border-primary/35 bg-primary/10 px-3 py-2 text-xs font-black text-primary-deep"
              >
                100 kişi test
              </button>
            ) : null}
            {database?.mode !== "live" ? (
              <button
                type="button"
                onClick={() => void wordcloudAction({ action: "resetDemo" })}
                className="inline-flex items-center gap-1 rounded-full border border-destructive/30 px-3 py-2 text-xs font-black text-destructive"
              >
                demo sıfırla
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => void refresh()}
              className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-2 text-xs font-semibold"
            >
              <RefreshCcw size={14} /> yenile
            </button>
          </div>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            void wordcloudAction({ action: "saveQuestion", question: draft });
          }}
          className="mt-5 grid gap-3"
        >
          <AdminField
            label="Sıra"
            type="number"
            min={1}
            value={draft.order || 1}
            onChange={(event) => setDraft({ ...draft, order: Number(event.target.value) })}
            required
          />
          <AdminField
            label="Soru"
            value={draft.title || ""}
            onChange={(event) => setDraft({ ...draft, title: event.target.value })}
            placeholder="Örn: Bu gece hangi bağlantıyı arıyorsun?"
            required
          />
          <label className="flex flex-col gap-1.5 text-xs text-foreground/60">
            Yardım metni
            <textarea
              value={draft.helper || ""}
              onChange={(event) => setDraft({ ...draft, helper: event.target.value })}
              rows={3}
              className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
              placeholder="Katılımcıya kısa ipucu"
            />
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={draft.isActive !== false}
              onChange={(event) => setDraft({ ...draft, isActive: event.target.checked })}
            />
            Formda aktif göster
          </label>
          <button
            type="submit"
            className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            {draft.id ? "soruyu güncelle" : "test sorusu ekle"}
          </button>
          {message && <p className="text-sm font-semibold text-primary-deep">{message}</p>}
        </form>
      </article>

      <article className="rounded-2xl border border-border bg-card p-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <Metric icon={BarChart3} label="Soru" value={questions.length} />
          <Metric icon={Eye} label="Görünür cevap" value={visibleAnswers.length} highlight />
          <Metric
            icon={EyeOff}
            label="Gizli cevap"
            value={answers.length - visibleAnswers.length}
          />
        </div>

        <div className="mt-5 grid gap-3">
          {questions.map((question) => (
            <div key={question.id} className="rounded-xl border border-border bg-background p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-primary-deep">Soru {question.order}</div>
                  <h3 className="mt-1 font-black">{question.title}</h3>
                  <p className="mt-1 text-sm text-foreground/55">{question.helper}</p>
                </div>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary-deep">
                  {question.isActive ? "aktif" : "pasif"}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setDraft(question)}
                  className="rounded-full border border-border px-3 py-1.5 text-xs font-bold"
                >
                  düzenle
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void wordcloudAction({ action: "deleteQuestion", questionId: question.id })
                  }
                  className="rounded-full border border-destructive/30 px-3 py-1.5 text-xs font-bold text-destructive"
                >
                  sil
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {(results?.results[question.id] || []).slice(0, 8).map((word) => (
                  <span
                    key={word.text}
                    className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary-deep"
                  >
                    {word.text}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </article>

      <article className="overflow-hidden rounded-2xl border border-border bg-card lg:col-span-2">
        <div className="border-b border-border px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-black">WordCloud cevapları · {filteredAnswers.length}</div>
              <p className="mt-1 text-sm text-foreground/50">
                Sunum anında cevapları burada temizle; gizlediğin cevap canlı ekrandan düşer.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void refresh()}
              className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-2 text-xs font-black text-primary-foreground"
            >
              <RefreshCcw size={14} /> cevapları yenile
            </button>
          </div>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedQuestionId("all")}
              className={`shrink-0 rounded-full px-3 py-2 text-xs font-black ${
                selectedQuestionId === "all"
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-background"
              }`}
            >
              tüm cevaplar
            </button>
            {questions.map((question) => (
              <button
                key={question.id}
                type="button"
                onClick={() => setSelectedQuestionId(question.id)}
                className={`shrink-0 rounded-full px-3 py-2 text-xs font-black ${
                  selectedQuestionId === question.id
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-background"
                }`}
              >
                soru {question.order}
              </button>
            ))}
          </div>
        </div>
        <div className="max-h-[420px] overflow-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="sticky top-0 bg-muted text-xs text-foreground/50">
              <tr>
                <th className="px-4 py-3">Cevap</th>
                <th className="px-4 py-3">Soru</th>
                <th className="px-4 py-3">Zaman</th>
                <th className="px-4 py-3">Durum</th>
                <th className="px-4 py-3">İşlem</th>
              </tr>
            </thead>
            <tbody>
              {filteredAnswers.map((answer) => (
                <tr key={answer.id} className="border-t border-border/70">
                  <td className="px-4 py-3 font-bold">{answer.rawText}</td>
                  <td className="max-w-sm px-4 py-3 text-foreground/55">
                    {questionById[answer.questionId]?.title || answer.questionId}
                  </td>
                  <td className="px-4 py-3 text-xs text-foreground/45">
                    {new Date(answer.createdAt).toLocaleTimeString("tr-TR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                  <td className="px-4 py-3">{answer.isVisible ? "görünür" : "gizli"}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() =>
                        void wordcloudAction({
                          action: "toggleAnswer",
                          answerId: answer.id,
                          isVisible: !answer.isVisible,
                        })
                      }
                      className="rounded-full border border-border px-3 py-1.5 text-xs font-bold"
                    >
                      {answer.isVisible ? "gizle" : "göster"}
                    </button>
                  </td>
                </tr>
              ))}
              {filteredAnswers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-foreground/45">
                    Bu filtrede henüz cevap yok.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
}

function EventNetworkAdmin({
  eventTitle,
  selection,
  registrations,
  database,
  matching,
  launching,
  launchMatches,
  message,
  refresh,
  seedSamples,
  resetDemo,
}: {
  eventTitle: string;
  selection: EventSelection;
  registrations: EventNetworkRegistration[];
  database: EventDatabaseInfo | null;
  matching: MatchLaunchProgress | null;
  launching: boolean;
  launchMatches: () => Promise<void>;
  message: string;
  refresh: () => Promise<void>;
  seedSamples: () => Promise<void>;
  resetDemo: () => Promise<void>;
}) {
  return (
    <section className="mt-8 overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <h2 className="text-xl font-black">{eventTitle} notwork match kayıtları</h2>
          <p className="mt-1 text-sm text-foreground/50">
            Etkinlik kodu, yetkinlikler, ihtiyaç ve izin tercihleri.{" "}
            {database?.mode === "live"
              ? "Canlı katılımcı verileri görüntüleniyor."
              : "Demo veri alanı görüntüleniyor."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={withEventSelection("/linkler", selection)}
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-border px-3 py-2 text-xs font-bold"
          >
            {database?.mode === "live" ? "Katılımcı girişini aç" : "Test kaydı aç"}
          </a>
          {database?.mode !== "live" ? (
            <button
              type="button"
              onClick={() => void seedSamples()}
              className="rounded-full border border-primary/40 bg-primary/10 px-3 py-2 text-xs font-bold text-primary-deep"
            >
              Demo test verisi oluştur
            </button>
          ) : null}
          {database?.mode !== "live" ? (
            <button
              type="button"
              onClick={() => void resetDemo()}
              className="rounded-full border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-bold text-destructive"
            >
              Demo sıfırla
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => void refresh()}
            className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-2 text-xs font-bold text-primary-foreground"
          >
            <RefreshCcw size={14} /> yenile
          </button>
        </div>
      </div>
      <div className="border-b border-border bg-primary/10 p-5">
        <h3 className="font-black">Eşleştirme kontrolü</h3>
        <p className="mt-1 text-sm text-foreground/70">
          {matching?.status === "waiting"
            ? `${registrations.length} kayıt var. Sen başlatana kadar yeni grup kurulmaz.`
            : matching?.status === "running"
              ? `Katılımcılar eşleştiriliyor: ${matching.processed} / ${matching.total}`
              : "Eşleştirme açık. Mevcut gruplar korunur; boşta kalanlar havuzdan eşleşir."}
        </p>
        <button
          type="button"
          disabled={launching || !matching || registrations.length === 0}
          onClick={() => void launchMatches()}
          className="mt-3 rounded-full bg-primary px-6 py-3 font-black text-primary-foreground disabled:opacity-50"
        >
          {launching
            ? "Eşleşmeler hazırlanıyor…"
            : matching?.status === "running"
              ? "Eşleştirmeye devam et"
              : matching?.status === "open"
                ? "Boştakileri eşleştir"
                : "Herkes geldi · eşleştir"}
        </button>
        {matching?.status === "running" && (
          <progress
            className="mt-3 block w-full accent-primary"
            aria-label="Eşleştirme ilerlemesi"
            value={matching.processed}
            max={Math.max(1, matching.total)}
          />
        )}
        <p className="mt-2 text-xs text-foreground/55">
          Etkinlik zamanlayıcısından bağımsızdır. İşlem yarıda kalırsa aynı düğmeden devam
          edebilirsin.
        </p>
      </div>
      <div className="grid gap-3 border-b border-border bg-muted/35 p-5 md:grid-cols-3">
        <DatabaseBadge
          label="Anlık kullanılan database kodu"
          value={database?.activeDatabaseCode || `${selection.event || "event"}-demo`}
          highlight
        />
        <DatabaseBadge
          label="Demo database"
          value={database?.demoDatabaseCode || `${selection.event || "event"}-demo`}
        />
        <DatabaseBadge
          label={database?.mode === "live" ? "Canlı database" : "Canlı gün açılacak database"}
          value={database?.liveDatabaseCode || `${selection.event || "event"}-live`}
        />
        <div className="rounded-2xl border border-border bg-background p-4 text-xs text-foreground/55 md:col-span-3">
          <div className="font-black text-foreground">Teknik store</div>
          <div className="mt-1">
            Store: <span className="font-bold">{database?.storeName || "event-network"}</span>
          </div>
          <div>
            Prefix:{" "}
            <span className="font-bold">
              {database?.keyPrefix || `events/${selection.event || "event"}/demo/matchlab`}
            </span>
          </div>
          <div className="mt-2 text-primary-deep">
            Veri modu Etkinlikler sekmesinden demo veya canlı olarak değiştirilebilir. Her etkinlik
            kendi izole notwork match verisini kullanır.
          </div>
        </div>
        {message ? (
          <p className="rounded-2xl bg-primary/10 px-4 py-3 text-sm font-bold text-primary-deep md:col-span-3">
            {message}
          </p>
        ) : null}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead className="bg-muted text-xs text-foreground/50">
            <tr>
              <th className="px-4 py-3">Kod</th>
              <th className="px-4 py-3">Katılımcı</th>
              <th className="px-4 py-3">E-posta</th>
              <th className="px-4 py-3">Yardım edebilir</th>
              <th className="px-4 py-3">İhtiyaç</th>
              <th className="px-4 py-3">İzinler</th>
            </tr>
          </thead>
          <tbody>
            {registrations.map((registration) => (
              <tr key={registration.participant.id} className="border-t border-border/70">
                <td className="px-4 py-3">
                  <span className="rounded-xl bg-primary/10 px-3 py-2 font-black text-primary-deep">
                    {registration.participant.publicCode}
                  </span>
                </td>
                <td className="px-4 py-3 font-bold">
                  {registration.profile.firstName} {registration.profile.lastName}
                </td>
                <td className="px-4 py-3">{registration.profile.email}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {registration.offers.map((offer) => (
                      <span
                        key={offer}
                        className="rounded-full bg-primary/10 px-2 py-1 text-xs font-bold text-primary-deep"
                      >
                        {offer}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="max-w-xs px-4 py-3 text-foreground/60">
                  <div className="line-clamp-2">{registration.needs}</div>
                  {registration.needTag ? (
                    <div className="mt-1 text-xs font-bold text-primary-deep">
                      #{registration.needTag}
                    </div>
                  ) : null}
                </td>
                <td className="px-4 py-3 text-xs text-foreground/55">
                  <div>Genel ağ: {registration.profile.generalNetworkOptIn ? "evet" : "hayır"}</div>
                  <div>E-posta: {registration.profile.marketingOptIn ? "evet" : "hayır"}</div>
                </td>
              </tr>
            ))}
            {registrations.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-foreground/45">
                  Henüz {eventTitle} notwork match kaydı yok.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function FiveAdmin({
  eventTitle,
  selection,
  data,
  message,
  refresh,
  runAction,
}: {
  eventTitle: string;
  selection: EventSelection;
  data: FiveAdminPayload | null;
  message: string;
  refresh: () => Promise<FiveAdminPayload>;
  runAction: (action: "seedDemo" | "resetDemo") => Promise<void>;
}) {
  return (
    <section className="mt-8 overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <h2 className="text-xl font-black">{eventTitle} ntw.five</h2>
          <p className="mt-1 text-sm text-foreground/50">
            Katılımcı problemleri, çözüm talepleri ve beş dakikalık görüşmeler.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={withEventSelection("/five/live", selection)}
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-border px-3 py-2 text-xs font-bold"
          >
            ntw.five ekranını aç
          </a>
          <button
            type="button"
            onClick={() => void runAction("seedDemo")}
            className="rounded-full border border-primary/40 bg-primary/10 px-3 py-2 text-xs font-bold text-primary-deep"
          >
            Demo veriyi hazırla
          </button>
          <button
            type="button"
            onClick={() => void runAction("resetDemo")}
            className="rounded-full border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-bold text-destructive"
          >
            Demo sıfırla
          </button>
          <button
            type="button"
            onClick={() => void refresh()}
            className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-2 text-xs font-bold text-primary-foreground"
          >
            <RefreshCcw size={14} /> yenile
          </button>
        </div>
      </div>

      <div className="grid gap-3 border-b border-border bg-muted/35 p-5 sm:grid-cols-2 lg:grid-cols-4">
        <Metric icon={MessageSquareQuote} label="Problem" value={data?.problems.length || 0} />
        <Metric icon={MousePointerClick} label="Çözüm talebi" value={data?.requests.length || 0} />
        <Metric icon={Users} label="Görüşme" value={data?.encounters.length || 0} highlight />
        <DatabaseBadge
          label="Aktif database"
          value={data?.database.activeDatabaseCode || `${selection.event || "event"}-demo`}
          highlight
        />
        <div className="rounded-2xl border border-border bg-background p-4 text-xs text-foreground/55 sm:col-span-2 lg:col-span-4">
          <div className="font-black text-foreground">İzole ntw.five store</div>
          <div className="mt-1">
            Store: <span className="font-bold">{data?.database.storeName || "ntw-five"}</span>
          </div>
          <div>
            Prefix: <span className="font-bold">{data?.database.keyPrefix || "-"}</span>
          </div>
          <div className="mt-2 text-primary-deep">
            Demo verileri yalnızca bu etkinliğin demo alanında tutulur; canlı veriye karışmaz.
          </div>
        </div>
        {message ? (
          <p className="rounded-2xl bg-primary/10 px-4 py-3 text-sm font-bold text-primary-deep sm:col-span-2 lg:col-span-4">
            {message}
          </p>
        ) : null}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-muted text-xs text-foreground/50">
            <tr>
              <th className="px-4 py-3">Kod</th>
              <th className="px-4 py-3">Problem sahibi</th>
              <th className="px-4 py-3">Problem</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3">Talep</th>
              <th className="px-4 py-3">Görüşme</th>
            </tr>
          </thead>
          <tbody>
            {(data?.problems || []).map((problem) => (
              <tr key={problem.id} className="border-t border-border/70">
                <td className="px-4 py-3 font-black text-primary-deep">{problem.shortCode}</td>
                <td className="px-4 py-3">
                  <div className="font-bold">{problem.ownerName}</div>
                  <div className="text-xs text-foreground/45">{problem.ownerEmail || "-"}</div>
                </td>
                <td className="max-w-sm px-4 py-3">
                  <div className="font-bold">{problem.title}</div>
                  <div className="mt-1 line-clamp-2 text-xs text-foreground/50">
                    {problem.description}
                  </div>
                </td>
                <td className="px-4 py-3">{problem.category}</td>
                <td className="px-4 py-3 font-black">{problem.requestCount}</td>
                <td className="px-4 py-3 font-black">{problem.conversationCount}</td>
              </tr>
            ))}
            {!data?.problems.length ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-foreground/45">
                  Bu etkinlik için henüz ntw.five problemi yok.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function EventRegistryAdmin({
  events,
  registry,
  draft,
  message,
  loading,
  setDraft,
  selectEvent,
  createEvent,
  refresh,
  saveEvent,
  setPrimaryEvent,
  archiveEvent,
  previewEvent,
}: {
  events: NotworkEvent[];
  registry: EventRegistryInfo | null;
  draft: EventEditorDraft;
  message: string;
  loading: boolean;
  setDraft: React.Dispatch<React.SetStateAction<EventEditorDraft>>;
  selectEvent: (event: NotworkEvent) => void;
  createEvent: () => void;
  refresh: () => Promise<void>;
  saveEvent: () => Promise<void>;
  setPrimaryEvent: () => Promise<void>;
  archiveEvent: () => Promise<void>;
  previewEvent: () => void;
}) {
  const selectedEvent = events.find((event) => event.id === draft.id);
  const isPrimary = Boolean(draft.id && registry?.primaryEventId === draft.id);
  const [step, setStep] = useState<EventSetupStep>("details");
  const [formError, setFormError] = useState("");
  const [eventSearch, setEventSearch] = useState("");
  const [eventFilter, setEventFilter] = useState<"all" | "upcoming" | "past">("all");
  const stepIndex = eventSetupSteps.findIndex((item) => item.id === step);
  const now = Date.now();
  const visibleEvents = events
    .filter((event) => {
      const matchesSearch = `${event.title} ${event.shortTitle} ${event.location.city}`
        .toLocaleLowerCase("tr-TR")
        .includes(eventSearch.trim().toLocaleLowerCase("tr-TR"));
      const upcoming =
        event.status !== "completed" &&
        event.status !== "archived" &&
        new Date(event.endsAt || event.startsAt).getTime() >= now;
      return (
        matchesSearch &&
        (eventFilter === "all" || (eventFilter === "upcoming" ? upcoming : !upcoming))
      );
    })
    .sort((a, b) => new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime());
  const orderedProducts = [...eventProductKeys].sort(
    (a, b) => draft.products[a].order - draft.products[b].order,
  );
  const changeStep = (nextStep: EventSetupStep) => {
    setFormError("");
    setStep(nextStep);
  };
  const submitEvent = () => {
    const start = new Date(draft.startsAt).getTime();
    const end = draft.endsAt ? new Date(draft.endsAt).getTime() : null;
    if (
      !draft.title.trim() ||
      !Number.isFinite(start) ||
      (end !== null && (!Number.isFinite(end) || end <= start))
    ) {
      setFormError(
        "Etkinlik adı ve geçerli başlangıç tarihi gerekli. Bitiş, başlangıçtan sonra olmalı.",
      );
      setStep("details");
      return;
    }
    setFormError("");
    void saveEvent();
  };
  const moveProduct = (product: EventProductKey, direction: -1 | 1) => {
    const index = orderedProducts.indexOf(product);
    const otherIndex = index + direction;
    if (otherIndex < 0 || otherIndex >= orderedProducts.length) return;
    const nextOrder = [...orderedProducts];
    [nextOrder[index], nextOrder[otherIndex]] = [nextOrder[otherIndex], nextOrder[index]];
    setDraft((current) => ({
      ...current,
      products: Object.fromEntries(
        eventProductKeys.map((key) => [
          key,
          { ...current.products[key], order: nextOrder.indexOf(key) + 1 },
        ]),
      ) as NotworkEvent["products"],
    }));
  };
  const updateProduct = (
    product: EventProductKey,
    updater: (
      current: NotworkEvent["products"][EventProductKey],
    ) => NotworkEvent["products"][EventProductKey],
  ) => {
    setDraft((current) => ({
      ...current,
      products: { ...current.products, [product]: updater(current.products[product]) },
    }));
  };

  return (
    <section className="mt-6 grid gap-5 xl:grid-cols-[0.72fr_1.28fr]">
      <aside className="self-start rounded-[2rem] border border-border bg-card p-4 shadow-sm xl:sticky xl:top-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-black uppercase tracking-[0.2em] text-primary-deep">
              Etkinlik merkezi
            </div>
            <h2 className="mt-1 text-2xl font-black">Etkinlikler</h2>
            <p className="mt-1 text-sm text-foreground/55">
              Bir etkinlik seç veya yenisini oluştur. Ayarları sağdaki adımlardan tamamla.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              createEvent();
              changeStep("details");
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-3 py-2 text-xs font-black text-primary-foreground"
          >
            <Plus size={14} /> etkinlik oluştur
          </button>
        </div>

        <label className="mt-4 block text-xs font-bold text-foreground/55">
          Etkinlik ara
          <input
            value={eventSearch}
            onChange={(event) => setEventSearch(event.target.value)}
            placeholder="Ad veya şehir"
            className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary"
          />
        </label>
        <div className="mt-2 flex gap-2" aria-label="Etkinlik filtresi">
          {(
            [
              ["all", "Tümü"],
              ["upcoming", "Yaklaşan"],
              ["past", "Geçmiş"],
            ] as const
          ).map(([filter, label]) => (
            <button
              key={filter}
              type="button"
              onClick={() => setEventFilter(filter)}
              aria-pressed={eventFilter === filter}
              className={`rounded-full px-3 py-1.5 text-xs font-bold ${eventFilter === filter ? "bg-primary text-primary-foreground" : "border border-border text-foreground/60"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="mt-4 grid max-h-[620px] gap-2 overflow-y-auto pr-1">
          {visibleEvents.map((event) => {
            const enabledProducts = eventProductKeys.filter(
              (product) => event.products[product].enabled,
            ).length;
            const active = draft.id === event.id;
            return (
              <button
                key={event.id}
                type="button"
                onClick={() => {
                  selectEvent(event);
                  changeStep("details");
                }}
                className={`rounded-2xl border p-3 text-left transition ${
                  active
                    ? "border-primary/55 bg-primary/12"
                    : "border-border bg-background hover:border-primary/30"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="line-clamp-1 font-black">{event.shortTitle}</span>
                  {event.entry.isPrimary ? (
                    <span className="rounded-full bg-primary px-2 py-1 text-[10px] font-black uppercase text-primary-foreground">
                      ana
                    </span>
                  ) : null}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-foreground/55">
                  <span>{new Date(event.startsAt).toLocaleDateString("tr-TR")}</span>
                  <span>·</span>
                  <span>{eventStatusLabels[event.status]}</span>
                  <span>·</span>
                  <span>{enabledProducts} ürün</span>
                </div>
              </button>
            );
          })}
          {!visibleEvents.length ? (
            <div className="rounded-2xl border border-dashed border-border p-5 text-center text-sm text-foreground/50">
              {events.length ? "Bu aramada etkinlik bulunamadı." : "Henüz etkinlik kaydı yok."}
            </div>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => void refresh()}
          disabled={loading}
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-border px-4 py-2.5 text-xs font-black disabled:opacity-50"
        >
          <RefreshCcw size={14} /> listeyi yenile
        </button>
      </aside>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (step === "review") submitEvent();
          else changeStep(eventSetupSteps[Math.min(stepIndex + 1, eventSetupSteps.length - 1)].id);
        }}
        className="rounded-[2rem] border border-border bg-card p-4 shadow-sm sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-black uppercase tracking-[0.2em] text-primary-deep">
              {draft.id ? "Etkinlik ayarları" : "Yeni etkinlik"}
            </div>
            <h2 className="mt-1 text-2xl font-black sm:text-3xl">
              {draft.title || "Etkinlik bilgilerini gir"}
            </h2>
            {draft.id ? (
              <p className="mt-1 font-mono text-[11px] text-foreground/45">
                {draft.id} · rev {draft.revision}
              </p>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            {draft.id && !isPrimary && draft.status !== "archived" ? (
              <button
                type="button"
                onClick={() => void setPrimaryEvent()}
                disabled={loading}
                className="rounded-full border border-primary/35 px-3 py-2 text-xs font-black disabled:opacity-50"
              >
                ana etkinlik yap
              </button>
            ) : null}
            {isPrimary ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-2 text-xs font-black text-primary-deep">
                <Check size={14} /> ana giriş etkinliği
              </span>
            ) : null}
          </div>
        </div>

        {message ? (
          <div className="mt-4 rounded-2xl border border-primary/25 bg-primary/10 px-4 py-3 text-sm font-semibold">
            {message}
          </div>
        ) : null}

        <nav
          aria-label="Etkinlik oluşturma adımları"
          className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4"
        >
          {eventSetupSteps.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => changeStep(item.id)}
              aria-current={step === item.id ? "step" : undefined}
              className={`rounded-2xl border px-3 py-3 text-left transition ${
                step === item.id
                  ? "border-primary/60 bg-primary/12"
                  : "border-border bg-background hover:border-primary/30"
              }`}
            >
              <span className="block text-xs font-black text-primary-deep">
                {index + 1}. {item.label}
              </span>
              <span className="mt-1 block text-[11px] text-foreground/55">{item.description}</span>
            </button>
          ))}
        </nav>
        {formError ? (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm font-bold text-destructive"
          >
            {formError}
          </p>
        ) : null}

        {step === "details" ? (
          <>
            <p className="mt-6 text-sm text-foreground/60">
              Önce etkinliğin adını, tarihini ve yerini belirle.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <AdminField
                label="Etkinlik adı"
                value={draft.title}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, title: event.target.value }))
                }
                required
              />
              <AdminField
                label="Kısa ad"
                value={draft.shortTitle}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, shortTitle: event.target.value }))
                }
                placeholder="11 Ekim"
              />
              <AdminField
                label="URL adı"
                value={draft.slug}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, slug: event.target.value }))
                }
                placeholder="11-ekim-2026"
              />
              <label className="flex flex-col gap-1.5 text-xs text-foreground/60">
                Durum
                <select
                  value={draft.status}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      status: event.target.value as EventLifecycleStatus,
                    }))
                  }
                  className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                >
                  {Object.entries(eventStatusLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <AdminField
                label="Başlangıç"
                type="datetime-local"
                value={draft.startsAt}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, startsAt: event.target.value }))
                }
                required
              />
              <AdminField
                label="Bitiş"
                type="datetime-local"
                value={draft.endsAt}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, endsAt: event.target.value }))
                }
              />
              <AdminField
                label="Mekân"
                value={draft.location.name}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    location: { ...current.location, name: event.target.value },
                  }))
                }
              />
              <AdminField
                label="Şehir"
                value={draft.location.city}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    location: { ...current.location, city: event.target.value },
                  }))
                }
              />
              <AdminField
                label="Adres"
                value={draft.location.address}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    location: { ...current.location, address: event.target.value },
                  }))
                }
                className="sm:col-span-2"
              />
              <AdminField
                label="Harita bağlantısı"
                type="url"
                value={draft.location.mapUrl}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    location: { ...current.location, mapUrl: event.target.value },
                  }))
                }
                className="sm:col-span-2"
              />
            </div>
          </>
        ) : null}
        {step === "registration" ? (
          <>
            <p className="mt-6 text-sm text-foreground/60">
              Katılımcının Linkler girişinde göreceği metinleri ve soruları düzenle.
            </p>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <label className="flex items-center gap-3 rounded-2xl border border-border bg-background p-3 text-sm font-bold">
                <input
                  type="checkbox"
                  checked={draft.entry.isOpen}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      entry: { ...current.entry, isOpen: event.target.checked },
                    }))
                  }
                  className="size-4 accent-[hsl(var(--primary))]"
                />
                Katılımcı girişi açık
              </label>
              <label className="flex items-center gap-3 rounded-2xl border border-border bg-background p-3 text-sm font-bold">
                <input
                  type="checkbox"
                  checked={draft.entry.requireRegistration}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      entry: { ...current.entry, requireRegistration: event.target.checked },
                    }))
                  }
                  className="size-4 accent-[hsl(var(--primary))]"
                />
                Önce profil/kayıt iste
              </label>
            </div>

            <div className="mt-7 flex items-center gap-2">
              <MessageSquareQuote size={18} className="text-primary-deep" />
              <h3 className="font-black">Etkinlik akışı</h3>
            </div>
            <div className="mt-4 grid gap-3">
              {(
                [
                  ["appsTitle", "Uygulama ekranı başlığı", "Şimdi notwork zamanı"],
                  ["appsSubtitle", "Uygulama ekranı açıklaması", "Akışa göre uygulamanı seç"],
                ] as const
              ).map(([key, label, fallback]) => (
                <label key={key} className="text-sm font-bold">
                  {label}
                  <input
                    className="mt-2 w-full rounded-xl border border-border bg-background p-3"
                    maxLength={key === "appsTitle" ? 120 : 240}
                    value={draft.entry[key] ?? fallback}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        entry: { ...current.entry, [key]: event.target.value },
                      }))
                    }
                  />
                </label>
              ))}
            </div>
            <h3 className="mt-7 font-black">Etkinlik özel soruları</h3>
            <p className="mt-1 text-sm text-foreground/55">
              Kayıtlı veya yeni katılımcı standart bilgilerini girdikten sonra bu etkinliğe özel üç
              soruyu yanıtlar.
            </p>
            <div className="mt-4 grid gap-3">
              {(
                [
                  ["introLabel", "1. soru", "introPlaceholder", "1. soru açıklaması"],
                  ["offersLabel", "2. soru", "offersPlaceholder", "2. soru açıklaması"],
                  ["needsLabel", "3. soru", "needsPlaceholder", "3. soru açıklaması"],
                ] as const
              ).map(([labelKey, label, placeholderKey, placeholderLabel]) => (
                <div
                  key={labelKey}
                  className="grid gap-2 rounded-2xl border border-border bg-background p-3 sm:grid-cols-2"
                >
                  <AdminField
                    label={label}
                    value={draft.entry.registrationPrompts[labelKey]}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        entry: {
                          ...current.entry,
                          registrationPrompts: {
                            ...current.entry.registrationPrompts,
                            [labelKey]: event.target.value,
                          },
                        },
                      }))
                    }
                  />
                  <AdminField
                    label={placeholderLabel}
                    value={draft.entry.registrationPrompts[placeholderKey]}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        entry: {
                          ...current.entry,
                          registrationPrompts: {
                            ...current.entry.registrationPrompts,
                            [placeholderKey]: event.target.value,
                          },
                        },
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          </>
        ) : null}
        {step === "products" ? (
          <>
            <p className="mt-6 text-sm text-foreground/60">
              Katılımcıya açılacak uygulamaları seç, Linkler sırasını ayarla ve demo/canlı verisini
              belirle.
            </p>

            <div className="mt-7 flex items-center gap-2">
              <Database size={18} className="text-primary-deep" />
              <h3 className="font-black">Etkinlik ürünleri</h3>
            </div>
            <p className="mt-1 text-sm text-foreground/55">
              Ürünü aç, linklerde göster ve demo/canlı verisini etkinlik bazında seç.
            </p>

            <div className="mt-4 grid gap-3">
              {orderedProducts.map((product, index) => {
                const config = draft.products[product];
                const eventIdentity = {
                  id: draft.id || "yeni-etkinlik",
                  slug: draft.slug || "yeni-etkinlik",
                };
                const demoNamespace = createEventProductNamespace(eventIdentity, product, "demo");
                const liveNamespace = createEventProductNamespace(eventIdentity, product, "live");
                return (
                  <article
                    key={product}
                    className={`rounded-[1.5rem] border p-4 ${
                      config.enabled
                        ? "border-primary/40 bg-primary/8"
                        : "border-border bg-background"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h4 className="text-lg font-black">
                          {index + 1}. {config.label}
                        </h4>
                        <p className="mt-1 text-xs text-foreground/50">
                          {productDescriptions[product]}
                        </p>
                      </div>
                      <label className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-xs font-black">
                        <input
                          type="checkbox"
                          checked={config.enabled}
                          onChange={(event) =>
                            updateProduct(product, (current) => ({
                              ...current,
                              enabled: event.target.checked,
                              state: event.target.checked
                                ? current.state === "disabled"
                                  ? "draft"
                                  : current.state
                                : "disabled",
                            }))
                          }
                          className="size-4 accent-[hsl(var(--primary))]"
                        />
                        {config.enabled ? "aktif" : "kapalı"}
                      </label>
                    </div>

                    <div className="mt-3 flex items-center gap-2 text-xs font-bold text-foreground/60">
                      <span>Linkler sırası</span>
                      <button
                        type="button"
                        onClick={() => moveProduct(product, -1)}
                        disabled={index === 0}
                        aria-label={`${config.label} uygulamasını yukarı taşı`}
                        className="rounded-lg border border-border bg-card px-3 py-1.5 disabled:opacity-35"
                      >
                        ↑ Yukarı
                      </button>
                      <button
                        type="button"
                        onClick={() => moveProduct(product, 1)}
                        disabled={index === orderedProducts.length - 1}
                        aria-label={`${config.label} uygulamasını aşağı taşı`}
                        className="rounded-lg border border-border bg-card px-3 py-1.5 disabled:opacity-35"
                      >
                        ↓ Aşağı
                      </button>
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      <label className="flex flex-col gap-1.5 text-xs text-foreground/60">
                        Veri modu
                        <select
                          value={config.dataMode}
                          disabled={!config.enabled}
                          onChange={(event) =>
                            updateProduct(product, (current) => ({
                              ...current,
                              dataMode: event.target.value as EventDataMode,
                            }))
                          }
                          className="rounded-lg border border-border bg-card px-3 py-2.5 text-sm font-bold outline-none disabled:opacity-45"
                        >
                          <option value="demo">Demo</option>
                          <option value="live">Canlı</option>
                        </select>
                      </label>
                      <label className="flex flex-col gap-1.5 text-xs text-foreground/60">
                        Ürün durumu
                        <select
                          value={config.state}
                          disabled={!config.enabled}
                          onChange={(event) =>
                            updateProduct(product, (current) => ({
                              ...current,
                              state: event.target.value as EventProductState,
                            }))
                          }
                          className="rounded-lg border border-border bg-card px-3 py-2.5 text-sm font-bold outline-none disabled:opacity-45"
                        >
                          {Object.entries(productStateLabels)
                            .filter(([value]) => value !== "disabled")
                            .map(([value, label]) => (
                              <option key={value} value={value}>
                                {label}
                              </option>
                            ))}
                        </select>
                      </label>
                      <label className="flex items-center gap-3 self-end rounded-xl border border-border bg-card px-3 py-2.5 text-sm font-bold">
                        <input
                          type="checkbox"
                          checked={config.visible}
                          disabled={!config.enabled}
                          onChange={(event) =>
                            updateProduct(product, (current) => ({
                              ...current,
                              visible: event.target.checked,
                            }))
                          }
                          className="size-4 accent-[hsl(var(--primary))]"
                        />
                        Linklerde göster
                      </label>
                    </div>

                    {config.enabled ? (
                      <div className="mt-3 grid gap-2 text-[11px] sm:grid-cols-2">
                        <div className="rounded-xl bg-card px-3 py-2">
                          <span className="font-black uppercase tracking-wider text-foreground/40">
                            Demo
                          </span>
                          <div className="mt-1 break-all font-mono">{demoNamespace.keyPrefix}</div>
                        </div>
                        <div className="rounded-xl bg-card px-3 py-2">
                          <span className="font-black uppercase tracking-wider text-foreground/40">
                            Canlı
                          </span>
                          <div className="mt-1 break-all font-mono">{liveNamespace.keyPrefix}</div>
                        </div>
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>

            <div className="mt-4 grid gap-3 rounded-2xl border border-border bg-background p-4 lg:grid-cols-[0.75fr_1.25fr]">
              <div>
                <h3 className="text-sm font-black">Veri modu ne yapar?</h3>
                <div className="mt-2 grid gap-2 text-xs leading-5 text-foreground/60">
                  <p>
                    <strong className="text-foreground">Demo:</strong> Güvenli test verisidir; canlı
                    katılımcı kayıtlarına karışmaz.
                  </p>
                  <p>
                    <strong className="text-foreground">Canlı:</strong> Etkinlik günü gerçek
                    katılımcıların kullandığı kalıcı veri alanıdır.
                  </p>
                </div>
              </div>
              <div>
                <h3 className="text-sm font-black">Ürün durumları</h3>
                <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                  {productStateDescriptions.map((item) => (
                    <p
                      key={item.label}
                      className="rounded-xl bg-card px-3 py-2 text-[11px] leading-4 text-foreground/55"
                    >
                      <strong className="text-foreground">{item.label}:</strong> {item.description}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : null}
        {step === "review" ? (
          <>
            <div className="mt-6 rounded-2xl border border-primary/25 bg-primary/8 p-4">
              <h3 className="font-black">Kaydetmeden önce kontrol et</h3>
              <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-foreground/50">Etkinlik</dt>
                  <dd className="font-bold">{draft.title || "Ad girilmedi"}</dd>
                </div>
                <div>
                  <dt className="text-foreground/50">Başlangıç</dt>
                  <dd className="font-bold">
                    {draft.startsAt
                      ? new Date(draft.startsAt).toLocaleString("tr-TR")
                      : "Tarih girilmedi"}
                  </dd>
                </div>
                <div>
                  <dt className="text-foreground/50">Yer</dt>
                  <dd className="font-bold">
                    {[draft.location.name, draft.location.city].filter(Boolean).join(" · ") ||
                      "Belirtilmedi"}
                  </dd>
                </div>
                <div>
                  <dt className="text-foreground/50">Giriş</dt>
                  <dd className="font-bold">
                    {draft.entry.isOpen ? "Açık" : "Kapalı"} ·{" "}
                    {draft.entry.requireRegistration ? "Profil gerekli" : "Profil isteğe bağlı"}
                  </dd>
                </div>
                <div>
                  <dt className="text-foreground/50">Etkinlik durumu</dt>
                  <dd className="font-bold">{eventStatusLabels[draft.status]}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-foreground/50">Uygulama sırası</dt>
                  <dd className="font-bold">
                    {orderedProducts
                      .filter((product) => draft.products[product].enabled)
                      .map(
                        (product) =>
                          `${draft.products[product].label} (${draft.products[product].dataMode === "demo" ? "Demo" : "Canlı"})`,
                      )
                      .join(" → ") || "Uygulama seçilmedi"}
                  </dd>
                </div>
              </dl>
              <p className="mt-3 text-xs text-foreground/55">
                Yeni etkinlik kaydedildiğinde kendi veri alanı ve giriş bağlantısı oluşturulur.
                Katılımcı girişini açmadan önce önizlemede akışı test et.
              </p>
            </div>

            {draft.id && draft.slug ? (
              <div className="mt-5 rounded-[1.5rem] border border-border bg-background p-4">
                <div className="flex items-start gap-3">
                  <Eye size={18} className="mt-0.5 shrink-0 text-primary-deep" />
                  <div>
                    <h3 className="font-black">Etkinlik kontrol bağlantıları</h3>
                    <p className="mt-1 text-xs text-foreground/50">
                      Her bağlantı bu etkinliğin seçili demo veya canlı veri alanını kullanır.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={previewEvent}
                  className="mt-3 w-full rounded-xl border border-primary/30 bg-primary/10 px-3 py-3 text-left text-sm font-black transition hover:border-primary/60"
                >
                  Kayıt → uygulamalar önizlemesini aç
                </button>
                <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  <a
                    href={`${withEventSelection("/linkler", { eventId: draft.id })}&preview=event`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => {
                      if (selectedEvent) saveEventPreview(selectedEvent);
                    }}
                    className="rounded-xl border border-primary/30 bg-primary/10 px-3 py-3 text-sm font-black transition hover:border-primary/60"
                  >
                    Etkinlik girişini aç
                  </a>
                  {(
                    [
                      ["matchlab", "/21-agustos/eslesme"],
                      ["wordcloud", "/21-agustos/wordcloud"],
                      ["five", "/five/live"],
                    ] as const
                  ).map(([product, path]) => {
                    const config = draft.products[product];
                    return (
                      <a
                        key={product}
                        href={`${withEventSelection(path, { eventId: draft.id })}&preview=event`}
                        target="_blank"
                        rel="noreferrer"
                        aria-disabled={!config.enabled}
                        onClick={(event) => {
                          if (!config.enabled) event.preventDefault();
                          else if (selectedEvent) saveEventPreview(selectedEvent);
                        }}
                        className={`rounded-xl border px-3 py-3 text-sm font-black transition ${
                          config.enabled
                            ? "border-border bg-card hover:border-primary/45"
                            : "cursor-not-allowed border-border bg-card text-foreground/30"
                        }`}
                      >
                        {config.label} · {config.enabled ? config.dataMode : "kapalı"}
                      </a>
                    );
                  })}
                  {draft.products.wordcloud.enabled ? (
                    <a
                      href={withEventSelection("/21-agustos/sonuclar", { event: draft.slug })}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-xl border border-border bg-card px-3 py-3 text-sm font-black transition hover:border-primary/45"
                    >
                      WordCloud sahne ekranı
                    </a>
                  ) : null}
                </div>
              </div>
            ) : null}
          </>
        ) : null}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
          <div className="text-xs text-foreground/45">
            {selectedEvent
              ? `Son güncelleme: ${new Date(selectedEvent.updatedAt).toLocaleString("tr-TR")}`
              : "Yeni etkinlik henüz kaydedilmedi."}
          </div>
          <div className="flex flex-wrap gap-2">
            {stepIndex > 0 ? (
              <button
                type="button"
                onClick={() => changeStep(eventSetupSteps[stepIndex - 1].id)}
                className="rounded-full border border-border px-4 py-2.5 text-sm font-black"
              >
                Geri
              </button>
            ) : null}
            {stepIndex < eventSetupSteps.length - 1 ? (
              <button
                type="button"
                onClick={() => changeStep(eventSetupSteps[stepIndex + 1].id)}
                className="rounded-full bg-primary px-5 py-2.5 text-sm font-black text-primary-foreground"
              >
                Devam et →
              </button>
            ) : null}
            {step === "review" && draft.id && !isPrimary && draft.status !== "archived" ? (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Etkinlik arşivlensin mi? Veriler silinmeyecek.")) {
                    void archiveEvent();
                  }
                }}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-full border border-destructive/30 px-4 py-2.5 text-sm font-black text-destructive disabled:opacity-50"
              >
                <Archive size={15} /> arşivle
              </button>
            ) : null}
            {step === "review" ? (
              <button
                type="submit"
                disabled={loading || draft.status === "archived"}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-black text-primary-foreground disabled:opacity-50"
              >
                <Check size={16} /> {loading ? "kaydediliyor…" : draft.id ? "kaydet" : "oluştur"}
              </button>
            ) : null}
          </div>
        </div>
      </form>
    </section>
  );
}

function DatabaseBadge({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 ${
        highlight ? "border-primary/45 bg-primary/12" : "border-border bg-background"
      }`}
    >
      <div className="text-xs font-bold uppercase tracking-[0.16em] text-foreground/45">
        {label}
      </div>
      <div className="mt-2 font-mono text-lg font-black text-primary-deep">{value}</div>
    </div>
  );
}

function AdminField({
  label,
  className = "",
  ...props
}: {
  label: string;
  className?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`flex flex-col gap-1.5 text-xs text-foreground/60 ${className}`}>
      {label}
      <input
        {...props}
        className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary disabled:opacity-60"
      />
    </label>
  );
}

function ChangeBox({ title, member }: { title: string; member: NetworkMember }) {
  return (
    <div className="rounded-lg bg-muted/60 p-3">
      <div className="mb-2 font-bold">{title}</div>
      <div>{member.name}</div>
      <div>{member.title}</div>
      <div>{member.email}</div>
      <div>{member.instagram ? `@${member.instagram}` : "instagram yok"}</div>
      <div className="mt-1 line-clamp-3 text-foreground/55">
        {member.motivation || "motivasyon yok"}
      </div>
    </div>
  );
}

const heatmapColumns = 24;
const heatmapRows = 60;

type HeatmapPoint = {
  column: number;
  row: number;
  count: number;
};

function buildHeatmapPages(summaries: AnalyticsDailySummary[]) {
  const pages = new Map<string, { path: string; pageViews: number; clicks: number }>();
  for (const summary of summaries) {
    for (const [path, views] of Object.entries(summary.topPages || {})) {
      const normalized = normalizeAnalyticsPath(path);
      const current = pages.get(normalized) || { path: normalized, pageViews: 0, clicks: 0 };
      current.pageViews += views || 0;
      pages.set(normalized, current);
    }
    for (const [path, heatmap] of Object.entries(summary.heatmaps || {})) {
      const normalized = normalizeAnalyticsPath(path);
      const current = pages.get(normalized) || { path: normalized, pageViews: 0, clicks: 0 };
      current.clicks += Object.values(heatmap.mobile || {}).reduce((sum, value) => sum + value, 0);
      current.clicks += Object.values(heatmap.tablet || {}).reduce((sum, value) => sum + value, 0);
      current.clicks += Object.values(heatmap.desktop || {}).reduce((sum, value) => sum + value, 0);
      pages.set(normalized, current);
    }
  }
  if (!pages.size) pages.set("/", { path: "/", pageViews: 0, clicks: 0 });
  return [...pages.values()].sort(
    (first, second) => second.clicks - first.clicks || second.pageViews - first.pageViews,
  );
}

function buildClickHeatmap(
  summaries: AnalyticsDailySummary[],
  selectedPath: string,
  device: HeatmapDevice,
) {
  const cells: Record<string, number> = {};
  const normalizedPath = normalizeAnalyticsPath(selectedPath);
  for (const summary of summaries) {
    for (const [path, heatmap] of Object.entries(summary.heatmaps || {})) {
      if (normalizeAnalyticsPath(path) !== normalizedPath) continue;
      for (const [cell, value] of Object.entries(heatmap[device] || {})) {
        cells[cell] = (cells[cell] || 0) + value;
      }
    }
  }
  const points = Object.entries(cells)
    .map(([cell, count]) => {
      const [column, row] = cell.split(":").map(Number);
      return { column, row, count };
    })
    .filter(
      (point) =>
        Number.isInteger(point.column) &&
        Number.isInteger(point.row) &&
        point.column >= 0 &&
        point.column < heatmapColumns &&
        point.row >= 0 &&
        point.row < heatmapRows &&
        point.count > 0,
    );
  return {
    points,
    total: points.reduce((sum, point) => sum + point.count, 0),
    max: Math.max(1, ...points.map((point) => point.count)),
  };
}

type LegacyHeatmapAction = { label: string; count: number };

function buildLegacyHeatmapActions(summaries: AnalyticsDailySummary[], selectedPath: string) {
  const values: Record<string, number> = {};
  const normalizedPath = normalizeAnalyticsPath(selectedPath);
  for (const summary of summaries) {
    for (const [path, actions] of Object.entries(summary.legacyButtonActionsByPage || {})) {
      if (normalizeAnalyticsPath(path) !== normalizedPath) continue;
      for (const [label, count] of Object.entries(actions || {})) {
        values[label] = (values[label] || 0) + count;
      }
    }
  }
  const actions = Object.entries(values)
    .map(([label, count]) => ({ label, count }))
    .sort((first, second) => second.count - first.count);
  return { actions, total: actions.reduce((sum, action) => sum + action.count, 0) };
}

type LegacyHeatmapPoint = LegacyHeatmapAction & {
  left: number;
  top: number;
};

function normalizeHeatmapLabel(value: string) {
  return value.replace(/\s+/g, " ").trim().toLocaleLowerCase("tr-TR").slice(0, 120);
}

function ClickHeatmap({
  path,
  device,
  points,
  max,
  legacyActions,
}: {
  path: string;
  device: HeatmapDevice;
  points: HeatmapPoint[];
  max: number;
  legacyActions: LegacyHeatmapAction[];
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [pageHeight, setPageHeight] = useState(2200);
  const [previewRevision, setPreviewRevision] = useState(0);
  const [legacyPoints, setLegacyPoints] = useState<LegacyHeatmapPoint[]>([]);
  const previewWidth = device === "mobile" ? 390 : device === "tablet" ? 820 : 1440;
  const scale = containerWidth ? Math.min(1, containerWidth / previewWidth) : 1;
  const previewUrl = `${path}${path.includes("?") ? "&" : "?"}analyticsPreview=1`;

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const measure = () => setContainerWidth(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setPageHeight(device === "mobile" ? 2600 : device === "tablet" ? 2400 : 2200);
    setLegacyPoints([]);
  }, [path, device]);

  useEffect(() => {
    const previewDocument = iframeRef.current?.contentDocument;
    if (!previewDocument || !legacyActions.length) {
      setLegacyPoints([]);
      return;
    }
    const width = Math.max(previewDocument.documentElement.scrollWidth, previewWidth, 1);
    const height = Math.max(
      previewDocument.documentElement.scrollHeight,
      previewDocument.body?.scrollHeight || 0,
      pageHeight,
      1,
    );
    const elements = [
      ...previewDocument.querySelectorAll<HTMLElement>("a, button, [data-analytics]"),
    ]
      .map((element) => {
        const label =
          element.dataset.analyticsLabel ||
          element.dataset.analytics ||
          element.getAttribute("aria-label") ||
          element.textContent ||
          "";
        return { element, label: normalizeHeatmapLabel(label) };
      })
      .filter((candidate) => candidate.label);

    const matched = legacyActions.flatMap((action) => {
      const normalizedAction = normalizeHeatmapLabel(action.label);
      const candidate = elements.find(({ label }) => label === normalizedAction);
      if (!candidate) return [];
      const rect = candidate.element.getBoundingClientRect();
      if (!rect.width || !rect.height) return [];
      return [
        {
          ...action,
          left: ((rect.left + previewDocument.defaultView!.scrollX + rect.width / 2) / width) * 100,
          top: ((rect.top + previewDocument.defaultView!.scrollY + rect.height / 2) / height) * 100,
        },
      ];
    });
    setLegacyPoints(matched);
  }, [legacyActions, pageHeight, previewRevision, previewWidth]);

  const measurePreview = () => {
    window.setTimeout(() => {
      const documentElement = iframeRef.current?.contentDocument?.documentElement;
      const body = iframeRef.current?.contentDocument?.body;
      const height = Math.max(documentElement?.scrollHeight || 0, body?.scrollHeight || 0, 900);
      if (height) setPageHeight(Math.min(height, 12_000));
      setPreviewRevision((revision) => revision + 1);
    }, 300);
  };

  return (
    <div className="mt-4 overflow-hidden rounded-[1.5rem] border border-border bg-muted/35">
      <div ref={containerRef} className="max-h-[840px] overflow-auto">
        <div style={{ width: previewWidth * scale, height: pageHeight * scale }}>
          <div
            className="relative origin-top-left overflow-hidden bg-background"
            style={{ width: previewWidth, height: pageHeight, transform: `scale(${scale})` }}
          >
            <iframe
              ref={iframeRef}
              key={`${path}-${device}`}
              src={previewUrl}
              title={`${path} tıklama ısı haritası önizlemesi`}
              aria-hidden="true"
              tabIndex={-1}
              onLoad={measurePreview}
              className="pointer-events-none absolute inset-0 h-full w-full border-0 bg-background"
            />
            <div className="pointer-events-none absolute inset-0 z-10">
              {points.map((point) => {
                const strength = Math.sqrt(point.count / Math.max(1, max));
                const size = 70 + strength * 70;
                return (
                  <span
                    key={`${point.column}:${point.row}`}
                    title={`${point.count} tıklama`}
                    className="absolute rounded-full mix-blend-multiply"
                    style={{
                      left: `${((point.column + 0.5) / heatmapColumns) * 100}%`,
                      top: `${((point.row + 0.5) / heatmapRows) * 100}%`,
                      width: size,
                      height: size,
                      opacity: 0.38 + strength * 0.48,
                      transform: "translate(-50%, -50%)",
                      background:
                        "radial-gradient(circle, rgba(255,40,30,.95) 0%, rgba(255,153,0,.72) 42%, rgba(255,214,10,0) 73%)",
                    }}
                  />
                );
              })}
              {legacyPoints.map((point) => {
                const legacyMax = Math.max(1, ...legacyPoints.map((item) => item.count));
                const strength = Math.sqrt(point.count / legacyMax);
                const size = 62 + strength * 60;
                return (
                  <span
                    key={`legacy-${point.label}`}
                    title={`${point.count} geçmiş tıklama · tahmini konum`}
                    className="absolute rounded-full mix-blend-multiply"
                    style={{
                      left: `${point.left}%`,
                      top: `${point.top}%`,
                      width: size,
                      height: size,
                      opacity: 0.34 + strength * 0.42,
                      transform: "translate(-50%, -50%)",
                      background:
                        "radial-gradient(circle, rgba(124,58,237,.92) 0%, rgba(59,130,246,.55) 44%, rgba(59,130,246,0) 74%)",
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>
        {!points.length && !legacyPoints.length ? (
          <div className="sticky bottom-4 mx-auto -mt-20 mb-4 w-fit rounded-full border border-border bg-background/95 px-4 py-2 text-xs font-bold text-foreground/60 shadow-lg backdrop-blur">
            Bu sayfa ve cihaz için yeni tıklama bekleniyor
          </div>
        ) : null}
      </div>
      {legacyPoints.length ? (
        <div className="flex items-center gap-2 border-t border-border bg-background/80 px-4 py-3 text-xs text-foreground/55">
          <span className="h-3 w-3 rounded-full bg-violet-500/70" /> Mor alanlar eski buton
          tıklamalarının güncel sayfa düzenindeki tahmini konumudur.
        </div>
      ) : null}
    </div>
  );
}

function ChartCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <article className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="font-black">{title}</h2>
          <p className="mt-1 text-xs text-foreground/45">{description}</p>
        </div>
        <div className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary-deep">
          live
        </div>
      </div>
      {children}
    </article>
  );
}

function ActionTable({ title, events }: { title: string; events: AnalyticsEvent[] }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="border-b border-border px-5 py-4">
        <h2 className="font-black">{title}</h2>
        <p className="mt-1 text-xs text-foreground/45">Son 20 kayıt</p>
      </div>
      <div className="max-h-[360px] overflow-auto">
        <table className="w-full min-w-[620px] text-left text-sm">
          <thead className="sticky top-0 bg-muted text-xs text-foreground/50">
            <tr>
              <th className="px-4 py-3">Zaman</th>
              <th className="px-4 py-3">Aksiyon</th>
              <th className="px-4 py-3">Sayfa</th>
              <th className="px-4 py-3">Hedef</th>
            </tr>
          </thead>
          <tbody>
            {events.slice(0, 20).map((event) => (
              <tr key={event.id} className="border-t border-border/70">
                <td className="whitespace-nowrap px-4 py-3 text-xs text-foreground/50">
                  {new Date(event.timestamp).toLocaleString("tr-TR")}
                </td>
                <td className="px-4 py-3 font-semibold">
                  {event.label || eventNames[event.type] || event.type}
                </td>
                <td className="px-4 py-3">{event.path}</td>
                <td className="max-w-xs truncate px-4 py-3 text-foreground/55">
                  {event.target || "—"}
                </td>
              </tr>
            ))}
            {events.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-sm text-foreground/45">
                  Henüz veri yok.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </article>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  highlight = false,
}: {
  icon: typeof Users;
  label: string;
  value: string | number;
  highlight?: boolean;
}) {
  return (
    <article
      className={`rounded-2xl border p-4 ${highlight ? "border-primary/40 bg-primary/10" : "border-border bg-card"}`}
    >
      <Icon size={18} className="text-primary-deep" />
      <div className="mt-4 text-2xl font-black">{value}</div>
      <div className="mt-1 text-xs text-foreground/50">{label}</div>
    </article>
  );
}

function ReportList({
  title,
  rows,
  suffix = "",
}: {
  title: string;
  rows: Array<[string, number]>;
  suffix?: string;
}) {
  const maximum = Math.max(1, ...rows.map(([, value]) => value));
  return (
    <article className="rounded-2xl border border-border bg-card p-5">
      <h2 className="font-bold">{title}</h2>
      <div className="mt-4 grid gap-3">
        {rows.length ? (
          rows.map(([label, value]) => (
            <div key={label}>
              <div className="mb-1 flex justify-between gap-3 text-xs">
                <span className="truncate">{label}</span>
                <strong>
                  {value}
                  {suffix}
                </strong>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${Math.max(4, (value / maximum) * 100)}%` }}
                />
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-foreground/45">Henüz veri yok.</p>
        )}
      </div>
    </article>
  );
}

function buildReport(
  events: AnalyticsEvent[],
  summaries: AnalyticsDailySummary[],
  requestedDays: number,
) {
  const count = (type: string) =>
    summaries.reduce((total, summary) => total + (summary.counts[type] || 0), 0);
  const sessions = new Set(summaries.flatMap((summary) => summary.sessionIds)).size;
  const ticketClicks = count("ticket_click");
  const ticketClicksByEvent = summaries.reduce(
    (totals, summary) => ({
      july14: totals.july14 + summary.ticketClicksByEvent.july14,
      august21: totals.august21 + summary.ticketClicksByEvent.august21,
      september17: totals.september17 + (summary.ticketClicksByEvent.september17 || 0),
      november22: totals.november22 + (summary.ticketClicksByEvent.november22 || 0),
      december10: totals.december10 + (summary.ticketClicksByEvent.december10 || 0),
      december19: totals.december19 + (summary.ticketClicksByEvent.december19 || 0),
      germanyDecember12: totals.germanyDecember12 + (summary.ticketClicksByEvent.germanyDecember12 || 0),
      october11:
        totals.october11 +
        (summary.ticketClicksByEvent.october11 ?? summary.ticketClicksByEvent.october9 ?? 0),
    }),
    { july14: 0, august21: 0, september17: 0, october11: 0, november22: 0, december10: 0, december19: 0, germanyDecember12: 0 },
  );
  const pageTimeTotal = summaries.reduce((total, summary) => total + summary.pageTimeTotal, 0);
  const pageTimeCount = summaries.reduce((total, summary) => total + summary.pageTimeCount, 0);
  const buttonEvents = events.filter((event) => ["click", "ticket_click"].includes(event.type));
  const formAndNetworkEvents = events.filter(
    (event) =>
      event.type === "form_submit" ||
      event.path.includes("networking") ||
      event.label.toLocaleLowerCase("tr-TR").includes("ağa ekle") ||
      event.label.toLocaleLowerCase("tr-TR").includes("güncelle"),
  );
  return {
    sessions,
    pageViews: count("page_view"),
    ticketClicks,
    ticketClicksByEvent,
    conversion: sessions ? ((ticketClicks / sessions) * 100).toFixed(1) : "0.0",
    clicks: count("click") + ticketClicks,
    averageTime: pageTimeCount ? Math.round(pageTimeTotal / pageTimeCount) : 0,
    topPages: topRows(mergeNormalizedPageRecords(summaries)),
    topActions: topRows(mergeSummaryRecords(summaries, "topActions")),
    sources: topRows(mergeSummaryRecords(summaries, "sources")),
    scrollDepth: topRows(mergeSummaryRecords(summaries, "scrollDepth")),
    devices: topRows(mergeSummaryRecords(summaries, "devices")).map(([label, value]) => ({
      label,
      value,
    })),
    buttonActions: topRows(mergeSummaryRecords(summaries, "buttonActions")).map(
      ([label, value]) => ({ label: label.slice(0, 18), value }),
    ),
    buttonEvents,
    formAndNetworkEvents,
    timeline: buildAnalyticsTimeline(summaries, requestedDays),
  };
}

function buildEventPageReport(
  summaries: AnalyticsDailySummary[],
  selectedPath: string,
  requestedDays: number,
) {
  const normalizedPath = normalizeAnalyticsPath(selectedPath);
  const sessions = new Set<string>();
  const ticketSessions = new Set<string>();
  let legacyClicks = false;
  const buttonActions: Record<string, number> = {};
  let pageViews = 0;
  let ticketClicks = 0;
  let pageTimeTotal = 0;
  let pageTimeCount = 0;

  const metricForSummary = (summary: AnalyticsDailySummary) => {
    const matching = Object.entries(summary.pageMetrics || {}).filter(
      ([path]) => normalizeAnalyticsPath(path) === normalizedPath,
    );
    const metric = {
      pageViews: 0,
      ticketClicks: 0,
      pageTimeTotal: 0,
      pageTimeCount: 0,
      sessionIds: [] as string[],
      ticketSessionIds: [] as string[],
      legacyClicks: false,
      buttonActions: {} as Record<string, number>,
    };
    for (const [, page] of matching) {
      metric.pageViews += page.pageViews || 0;
      metric.ticketClicks += page.ticketClicks || 0;
      metric.pageTimeTotal += page.pageTimeTotal || 0;
      metric.pageTimeCount += page.pageTimeCount || 0;
      metric.sessionIds.push(...(page.sessionIds || []));
      metric.ticketSessionIds.push(...(page.ticketSessionIds || []));
      if (page.ticketClicks && !page.ticketSessionIds?.length) metric.legacyClicks = true;
      for (const [label, value] of Object.entries(page.buttonActions || {})) {
        metric.buttonActions[label] = (metric.buttonActions[label] || 0) + value;
      }
    }
    return metric;
  };

  for (const summary of summaries) {
    const metric = metricForSummary(summary);
    pageViews += metric.pageViews;
    ticketClicks += metric.ticketClicks;
    pageTimeTotal += metric.pageTimeTotal;
    pageTimeCount += metric.pageTimeCount;
    metric.sessionIds.forEach((sessionId) => sessions.add(sessionId));
    metric.ticketSessionIds.forEach((sessionId) => ticketSessions.add(sessionId));
    legacyClicks ||= metric.legacyClicks;
    for (const [label, value] of Object.entries(metric.buttonActions)) {
      buttonActions[label] = (buttonActions[label] || 0) + value;
    }
  }

  const summariesByDate = new Map(summaries.map((summary) => [summary.date, summary]));
  const today = new Date();
  const safeDays = Math.max(1, Math.min(90, requestedDays));
  const timeline = Array.from({ length: safeDays }, (_, index) => {
    const offset = safeDays - index - 1;
    const date = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - offset),
    );
    const dateKey = date.toISOString().slice(0, 10);
    const summary = summariesByDate.get(dateKey);
    const metric = summary ? metricForSummary(summary) : null;
    return {
      day: formatAnalyticsDateShort(dateKey),
      pageViews: metric?.pageViews || 0,
      ticketClicks: metric?.ticketClicks || 0,
    };
  });

  return {
    pageViews,
    sessions: sessions.size,
    ticketClicks,
    legacyClicks,
    conversion: legacyClicks || !sessions.size
      ? null
      : ((ticketSessions.size / sessions.size) * 100).toFixed(1),
    averageTime: pageTimeCount ? Math.round(pageTimeTotal / pageTimeCount) : 0,
    buttonActions: topRows(buttonActions),
    timeline,
  };
}

function normalizeAnalyticsPath(value: string) {
  const path = (value || "/").split(/[?#]/, 1)[0] || "/";
  const normalized = path.length > 1 ? path.replace(/\/+$/, "") : path;
  return normalized === "/9-ekim" ? "/11-ekim" : normalized;
}

function mergeNormalizedPageRecords(summaries: AnalyticsDailySummary[]) {
  const merged: Record<string, number> = {};
  for (const summary of summaries) {
    for (const [path, value] of Object.entries(summary.topPages || {})) {
      const normalized = normalizeAnalyticsPath(path);
      merged[normalized] = (merged[normalized] || 0) + value;
    }
  }
  return merged;
}

function buildAnalyticsTimeline(summaries: AnalyticsDailySummary[], requestedDays: number) {
  const summariesByDate = new Map(summaries.map((summary) => [summary.date, summary]));
  const today = new Date();
  const safeDays = Math.max(1, Math.min(90, requestedDays));

  return Array.from({ length: safeDays }, (_, index) => {
    const offset = safeDays - index - 1;
    const date = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - offset),
    );
    const dateKey = date.toISOString().slice(0, 10);
    const summary = summariesByDate.get(dateKey);

    return {
      day: formatAnalyticsDateShort(dateKey),
      pageViews: summary?.counts.page_view || 0,
      sessions: summary?.counts.session_start || 0,
      ticketClicks: summary?.counts.ticket_click || 0,
      clicks: (summary?.counts.click || 0) + (summary?.counts.ticket_click || 0),
    };
  });
}

type SummaryRecordKey =
  | "topPages"
  | "topActions"
  | "sources"
  | "scrollDepth"
  | "devices"
  | "buttonActions";

function mergeSummaryRecords(summaries: AnalyticsDailySummary[], key: SummaryRecordKey) {
  const merged: Record<string, number> = {};
  for (const summary of summaries) {
    for (const [label, value] of Object.entries(summary[key])) {
      merged[label] = (merged[label] || 0) + value;
    }
  }
  return merged;
}

function topRows(values: Record<string, number>): Array<[string, number]> {
  return Object.entries(values)
    .sort((first, second) => second[1] - first[1])
    .slice(0, 8);
}

function formatAnalyticsDate(value: string) {
  return new Date(`${value}T12:00:00.000Z`).toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function formatAnalyticsDateShort(value: string) {
  return new Date(`${value}T12:00:00.000Z`).toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
  });
}
