import { useProfileLanguage } from "@/lib/profile-language";
import { compressProfilePhoto } from "@/lib/profile-photo";
import { CountryTag } from "@/components/CountryTag";
import { memberCountry } from "@/lib/member-country";
import { AnnouncementConsent } from "@/components/AnnouncementConsent";
import { promptForAnnouncements } from "@/lib/announcement-prompt";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Award,
  BadgeCheck,
  BriefcaseBusiness,
  CalendarDays,
  Camera,
  Check,
  Copy,
  Eye,
  EyeOff,
  ExternalLink,
  FileText,
  IdCard,
  Instagram,
  Link2,
  LoaderCircle,
  Mail,
  LogOut,
  Phone,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  UserRound,
  UsersRound,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import QRCode from "react-qr-code";
import { regionalPath, SiteFooter, SiteNav } from "@/components/SiteNav";
import { PasswordResetRequest } from "@/components/PasswordResetRequest";
import {
  MemberProfileApiError,
  changeMemberPassword,
  getMyMemberConnections,
  getMyMemberProfile,
  loginMember,
  logoutMember,
  registerMember,
  updateMyMemberProfile,
  uploadMemberPhoto,
  type EditableMemberProfile,
  requestMemberEmailVerification,
  verifyMemberEmail,
} from "@/lib/member-profile-api";
import type { NotworkMemberConnection, NotworkMemberProfile } from "@/lib/member-profile";
import { createNoIndexSeo } from "@/lib/seo";

export const Route = createFileRoute("/profil")({
  head: () =>
    createNoIndexSeo({
      title: "Notwork Üye Profili",
      description: "Doğrulanmış Notwork üye profilini düzenle.",
      path: "/profil",
    }),
  component: MemberProfilePage,
});

const emptyExperience = { company: "", role: "" };

function getSafeReturnTo(german: boolean) {
  if (typeof window === "undefined") return "";
  const next = new URLSearchParams(window.location.search).get("next") || "";
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return "";
  const target = new URL(next, window.location.origin);
  if (target.origin !== window.location.origin) return "";
  if (!german || target.pathname.startsWith("/de/") || target.pathname === "/de") {
    return target.pathname + target.search + target.hash;
  }
  const path = target.pathname.startsWith("/u/")
    ? `/de${target.pathname}`
    : regionalPath(target.pathname, true);
  return path + target.search + target.hash;
}

const eventDetails: Record<string, { title: string; venue: string; href: string }> = {
  "21-agustos-2026": {
    title: "21 Ağustos 2026",
    venue: "Rene Lokal · Bornova",
    href: "/21agustos",
  },
  "14-temmuz-2026": {
    title: "14 Temmuz 2026",
    venue: "Mahall Bomonti · İzmir",
    href: "/14temmuz",
  },
  "22-mayis-2026": {
    title: "22 Mayıs 2026",
    venue: "İstinye Art · İzmir",
    href: "/etkinlikler",
  },
  "10-nisan-2026": {
    title: "10 Nisan 2026",
    venue: "İstinye Art · İzmir",
    href: "/etkinlikler",
  },
  "8-mart-2026": {
    title: "8 Mart 2026",
    venue: "İstinye Art · İzmir",
    href: "/etkinlikler",
  },
  "10-subat-2026": {
    title: "10 Şubat 2026",
    venue: "İstinye Art · İzmir",
    href: "/etkinlikler",
  },
  "16-ocak-2026": {
    title: "16 Ocak 2026",
    venue: "İstinye Art · İzmir",
    href: "/etkinlikler",
  },
  "8-aralik-2025": {
    title: "8 Aralık 2025",
    venue: "İstinye Art · İzmir",
    href: "/etkinlikler",
  },
};

const registrationEventOptions = [
  { value: "19-aralik-2026", label: "19 Aralık 2026 · Sosyal Sahne, Bornova" },
  { value: "14-aralik-2026", label: "14 Aralık 2026 · Atılım Üniversitesi, Ankara" },
  { value: "22-kasim-2026", label: "22 Kasım 2026 · Rene Lokal" },
  { value: "21-agustos-2026", label: "21 Ağustos 2026 · Rene Lokal" },
  { value: "14-temmuz-2026", label: "14 Temmuz 2026 · Mahall Bomonti" },
  { value: "22-mayis-2026", label: "22 Mayıs 2026 · İstinye Art" },
  { value: "10-nisan-2026", label: "10 Nisan 2026 · İstinye Art" },
  { value: "8-mart-2026", label: "8 Mart 2026 · İstinye Art" },
  { value: "10-subat-2026", label: "10 Şubat 2026 · İstinye Art" },
  { value: "16-ocak-2026", label: "16 Ocak 2026 · İstinye Art" },
  { value: "8-aralik-2025", label: "8 Aralık 2025 · İstinye Art" },
  { value: "referral", label: "Bir Notwork üyesinin referansıyla başvuruyorum" },
];

function getEventDetails(eventId: string) {
  return (
    eventDetails[eventId] || {
      title: eventId.replaceAll("-", " "),
      venue: "Notwork etkinliği",
      href: "/etkinlikler",
    }
  );
}

function germanProfileEventLabel(label: string) {
  const months: Record<string, string> = {
    Ocak: "Januar",
    Şubat: "Februar",
    Mart: "März",
    Nisan: "April",
    Mayıs: "Mai",
    Temmuz: "Juli",
    Ağustos: "August",
    Aralık: "Dezember",
    Ekim: "Oktober",
    Eylül: "September",
    Kasım: "November",
  };
  return label.replace(/^(\d+) (\S+)/, (original, day, month) =>
    months[month] ? `${day}. ${months[month]}` : original,
  );
}

function externalUrl(value: string, prefix = "") {
  if (!value) return "";
  const candidate = /^https?:\/\//i.test(value) ? value : `${prefix}${value}`;
  try {
    const url = new URL(candidate);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : "";
  } catch {
    return "";
  }
}

function profileDraft(profile: NotworkMemberProfile): EditableMemberProfile {
  return {
    headline: profile.headline || "",
    country: profile.country,
    bio: profile.bio || "",
    skills: [...profile.skills.slice(0, 5)],
    experiences: profile.experiences.slice(0, 3).map((item) => ({ ...item })),
    links: { ...profile.links },
    publicProfileEnabled: Boolean(profile.publicProfileEnabled),
    phone: profile.phone || "",
  };
}

function errorMessage(error: unknown, german: boolean) {
  if (!german) return error instanceof Error ? error.message : "İşlem tamamlanamadı. Tekrar dene.";
  const message = error instanceof Error ? error.message : "";
  if (message.includes("profil zaten var"))
    return "Für diese E-Mail-Adresse gibt es bereits ein Profil. Melde dich an.";
  if (message.includes("140")) return "Jede Antwort muss mindestens 140 Zeichen lang sein.";
  if (message.toLocaleLowerCase("tr-TR").includes("şifre"))
    return "Prüfe dein Passwort und versuche es erneut.";
  return "Das hat nicht geklappt. Prüfe deine Angaben und versuche es erneut.";
}

export function MemberProfilePage({ registration = false }: { registration?: boolean } = {}) {
  const { german, english } = useProfileLanguage();
  const [profile, setProfile] = useState<NotworkMemberProfile | null>(null);
  const [loading, setLoading] = useState(true);

  function applyLoggedInProfile(memberProfile: NotworkMemberProfile) {
    setProfile(memberProfile);
    // Stay here so the editor can use the mailed verification link.
    if (new URLSearchParams(window.location.search).has("verify")) return;
    if (
      !memberProfile.mustChangePassword &&
      promptForAnnouncements(memberProfile, english ? "/en/profile" : german ? "/de/profil" : "/profil")
    )
      return;
    const returnTo = getSafeReturnTo(german);
    if (returnTo && !memberProfile.mustChangePassword) window.location.assign(returnTo);
  }

  useEffect(() => {
    let active = true;
    getMyMemberProfile()
      .then((memberProfile) => {
        if (active) applyLoggedInProfile(memberProfile);
      })
      .catch((error) => {
        if (active && !(error instanceof MemberProfileApiError && error.status === 401)) {
          console.error(error);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [english, german]);

  return (
    <div className="member-profile-page min-h-screen text-foreground">
      <SiteNav german={german} />

      <main className="member-profile-main mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
        {loading ? (
          <div className="flex min-h-[50vh] items-center justify-center">
            <LoaderCircle className="h-8 w-8 animate-spin text-primary-deep" />
          </div>
        ) : !profile ? (
          <LoginPanel
            registration={registration}
            onLoggedIn={applyLoggedInProfile}
            onRegistered={setProfile}
          />
        ) : profile.mustChangePassword ? (
          <PasswordPanel profile={profile} onChanged={setProfile} />
        ) : (
          <ProfileEditor profile={profile} onProfileChange={setProfile} />
        )}
      </main>
      <SiteFooter german={german} />
    </div>
  );
}

function LoginPanel({
  registration,
  onLoggedIn,
  onRegistered,
}: {
  registration: boolean;
  onLoggedIn: (profile: NotworkMemberProfile) => void;
  onRegistered: (profile: NotworkMemberProfile) => void;
}) {
  const { t, german, english } = useProfileLanguage();
  const [mode, setMode] = useState<"login" | "register" | "forgot">(
    registration ? "register" : "login",
  );
  const [resetToken, setResetToken] = useState("");
  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "register") setMode("register");
    const token = params.get("reset") || "";
    if (token) {
      setResetToken(token);
      setMode("forgot");
    }
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      onLoggedIn(await loginMember(identity, password));
    } catch (caught) {
      setError(errorMessage(caught, german));
    } finally {
      setSubmitting(false);
    }
  }

  if (mode === "register") {
    return <RegisterPanel onBack={() => setMode("login")} onRegistered={onRegistered} />;
  }

  if (mode === "forgot") {
    return <PasswordResetRequest resetToken={resetToken} onBack={() => setMode("login")} />;
  }

  return (
    <section className="profile-auth-shell mx-auto max-w-lg overflow-hidden rounded-[2rem] border border-border bg-card shadow-[var(--shadow-card)]">
      <div className="bg-primary/15 p-6 sm:p-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <UserRound className="h-6 w-6" />
        </div>
        <h1 className="mt-5 font-display text-4xl font-black tracking-[-0.05em] sm:text-5xl">
          {t("notwork profilin")}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {t(
            "Etkinlik katılımcısı olarak sana iletilen kullanıcı adı ve geçici şifreyle giriş yap.",
          )}
        </p>
      </div>
      <form onSubmit={submit} className="space-y-4 p-6 sm:p-8">
        <Field label={t("Kullanıcı adı veya e-posta")}>
          <input
            required
            autoCapitalize="none"
            autoComplete="username"
            value={identity}
            onChange={(event) => setIdentity(event.target.value)}
            className="profile-input"
            placeholder={english ? "Username or email" : german ? "Benutzername oder E-Mail-Adresse" : "kullaniciadi veya e-posta"}
          />
        </Field>
        <Field label={t("Şifre")}>
          <div className="relative">
            <input
              required
              autoComplete="current-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="profile-input pr-12"
              placeholder={t("Geçici şifren")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl p-2 text-muted-foreground hover:bg-primary/10"
              aria-label={showPassword ? t("Şifreyi gizle") : t("Şifreyi göster")}
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </Field>
        <button
          type="button"
          onClick={() => setMode("forgot")}
          className="ml-auto block text-sm font-black text-primary-deep hover:underline"
        >
          {t("Şifremi unuttum")}
        </button>
        {error ? <StatusMessage tone="error">{error}</StatusMessage> : null}
        <button disabled={submitting} className="profile-primary-button w-full" type="submit">
          {submitting ? (
            <LoaderCircle className="h-5 w-5 animate-spin" />
          ) : (
            <ShieldCheck className="h-5 w-5" />
          )}
          {t("Güvenli giriş")}
        </button>
        <div className="flex items-center gap-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
          <span className="h-px flex-1 bg-border" /> {t("veya")}{" "}
          <span className="h-px flex-1 bg-border" />
        </div>
        <button
          type="button"
          onClick={() => setMode("register")}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-primary/35 bg-primary/5 px-5 py-3 text-sm font-black text-primary-deep hover:bg-primary/10"
        >
          <Plus className="h-5 w-5" /> {t("Yeni profil oluştur")}
        </button>
        <Link
          to={english ? "/en/networking" : german ? "/de/networking" : "/networking"}
          className="flex items-center justify-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> {t("Networking’e dön")}
        </Link>
      </form>
    </section>
  );
}

function RegisterPanel({
  onBack,
  onRegistered,
}: {
  onBack: () => void;
  onRegistered: (profile: NotworkMemberProfile) => void;
}) {
  const { t, german, english } = useProfileLanguage();
  const [country, setCountry] = useState<"DE" | "TR" | undefined>(german ? "DE" : undefined);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [attendedEventClaim, setAttendedEventClaim] = useState("");
  const [introduction, setIntroduction] = useState("");
  const [lookingFor, setLookingFor] = useState("");
  const [canHelpWith, setCanHelpWith] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [instagram, setInstagram] = useState("");
  const [phone, setPhone] = useState("");
  const [referrer, setReferrer] = useState("");
  const [photoDataUrl, setPhotoDataUrl] = useState("");
  const [consent, setConsent] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [compressingPhoto, setCompressingPhoto] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const photoInput = useRef<HTMLInputElement>(null);

  async function selectPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setCompressingPhoto(true);
    setError("");
    try {
      setPhotoDataUrl(await compressProfilePhoto(file));
    } catch (caught) {
      setError(errorMessage(caught, german));
    } finally {
      setCompressingPhoto(false);
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!photoDataUrl) {
      setError(t("Kayıt için profil fotoğrafı yüklemelisin."));
      return;
    }
    if (password !== confirmation) {
      setError(t("Şifreler aynı olmalı."));
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const result = await registerMember({
        name,
        country,
        email,
        password,
        attendedEventClaim,
        introduction,
        lookingFor,
        canHelpWith,
        linkedin,
        instagram,
        phone,
        referrer,
        photoDataUrl,
        consent,
        marketingOptIn,
        marketingPreferenceVersion: "2026-09-09",
      });
      onRegistered(result.profile);
    } catch (caught) {
      setError(errorMessage(caught, german));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="profile-register-shell mx-auto max-w-2xl overflow-hidden rounded-[2rem] border border-border bg-card shadow-[var(--shadow-card)]">
      <div className="bg-primary/15 p-5 sm:p-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-black text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> {t("Giriş ekranına dön")}
        </button>
        <h1 className="mt-5 font-display text-4xl font-black tracking-[-0.05em] sm:text-5xl">
          {t("notwork profilini oluştur")}
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {t(
            "Bilgilerini tamamladığında profilin anında aktif olur ve doğrudan hesabına geçersin.",
          )}
        </p>
      </div>

      <form onSubmit={submit} className="space-y-6 p-5 sm:p-8">
        <div className="rounded-[1.5rem] border border-primary/30 bg-primary/10 p-4 text-sm leading-6">
          <div className="flex items-center gap-2 font-black text-primary-deep">
            <ShieldCheck className="h-5 w-5" /> {t("Notwork üyelik koşulu")}
          </div>
          <p className="mt-2 text-muted-foreground">
            {t(
              "Notwork etkinliklerinden birine katıldıysan veya bir Notwork üyesinin referansıyla geliyorsan profilini oluşturup doğrudan kullanmaya başlayabilirsin.",
            )}
          </p>
        </div>

        <div className="rounded-[1.5rem] border border-primary/30 bg-primary/5 p-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => photoInput.current?.click()}
              className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[1.4rem] border border-dashed border-primary bg-background text-primary-deep"
              aria-label={t("Zorunlu profil fotoğrafını seç")}
            >
              {photoDataUrl ? (
                <img
                  src={photoDataUrl}
                  alt={t("Profil önizlemesi")}
                  className="h-full w-full object-cover"
                />
              ) : compressingPhoto ? (
                <LoaderCircle className="h-6 w-6 animate-spin" />
              ) : (
                <Camera className="h-7 w-7" />
              )}
            </button>
            <div>
              <div className="text-sm font-black">{t("Profil fotoğrafı *")}</div>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {t("Zorunlu · yüzünün net göründüğü JPG, PNG veya WebP fotoğraf yükle.")}
              </p>
              <button
                type="button"
                onClick={() => photoInput.current?.click()}
                className="mt-3 text-xs font-black text-primary-deep underline underline-offset-4"
              >
                {photoDataUrl ? t("fotoğrafı değiştir") : t("fotoğraf seç")}
              </button>
            </div>
          </div>
          <input
            ref={photoInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={selectPhoto}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("Ad soyad *")}>
            <input
              required
              autoComplete="name"
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="profile-input"
              placeholder={t("Adın ve soyadın")}
            />
          </Field>
          <Field label={t("E-posta *")}>
            <input
              required
              type="email"
              autoComplete="email"
              maxLength={120}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="profile-input"
              placeholder={t("ornek@eposta.com")}
            />
          </Field>
        </div>

        <Field label={t("Hangi Notwork etkinliğine katıldın? *")} hint={t("Profil bilgisi")}>
          <select
            required
            value={attendedEventClaim}
            onChange={(event) => setAttendedEventClaim(event.target.value)}
            className="profile-input"
          >
            <option value="">{t("Etkinliği seç")}</option>
            {german && <option value="germany-community">notwork Community Deutschland</option>}
            {registrationEventOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {german ? germanProfileEventLabel(t(option.label)) : option.label}
              </option>
            ))}
          </select>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            {t(
              "Katıldığın etkinliği seç. Referans ile geliyorsan aşağıdaki alana seni tanıyan üyeyi yaz.",
            )}
          </p>
        </Field>

        {attendedEventClaim === "referral" ? (
          <Field label={t("Notwork referansın *")} hint={t("ad, e-posta veya @kullanıcı adı")}>
            <input
              required
              maxLength={120}
              value={referrer}
              onChange={(event) => setReferrer(event.target.value)}
              className="profile-input"
              placeholder={t("Seni referans gösteren Notwork üyesi")}
            />
          </Field>
        ) : null}

        <Field label={t("Profilde gösterilecek ülke")}>
          <select
            className="profile-input"
            value={country || ""}
            onChange={(e) => setCountry(memberCountry(e.target.value))}
          >
            <option value="">{t("Belirtmek istemiyorum")}</option>
            <option value="TR">{t("🇹🇷 Türkiye")}</option>
            <option value="DE">{t("🇩🇪 Almanya")}</option>
          </select>
        </Field>
        <RegistrationQuestion
          label={t("Kendini tanıt *")}
          value={introduction}
          onChange={setIntroduction}
          placeholder={t("Neler yaptığını, deneyimini ve seni tanımamız gereken detayları anlat.")}
        />
        <RegistrationQuestion
          label={t("Ne istiyorsun? *")}
          value={lookingFor}
          onChange={setLookingFor}
          placeholder={t(
            "Aradığın bağlantıları, fırsatları, insanları veya projeleri detaylı anlat.",
          )}
        />
        <RegistrationQuestion
          label={t("Neler yapabilirsin? *")}
          value={canHelpWith}
          onChange={setCanHelpWith}
          placeholder={t(
            "Topluluğa katabileceğin yetenekleri, deneyimleri ve desteği detaylı anlat.",
          )}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="LinkedIn" hint={t("opsiyonel")}>
            <input
              inputMode="url"
              maxLength={240}
              value={linkedin}
              onChange={(event) => setLinkedin(event.target.value)}
              className="profile-input"
              placeholder="linkedin.com/in/..."
            />
          </Field>
          <Field label="Instagram" hint={t("opsiyonel")}>
            <input
              maxLength={100}
              value={instagram}
              onChange={(event) => setInstagram(event.target.value)}
              className="profile-input"
              placeholder={t("kullaniciadi")}
            />
          </Field>
          <Field label={t("Telefon")} hint={t("opsiyonel")}>
            <input
              type="tel"
              autoComplete="tel"
              maxLength={80}
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className="profile-input"
              placeholder={t("05xx xxx xx xx")}
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("Şifre *")} hint={t("10+ karakter, harf ve rakam")}>
            <div className="relative">
              <input
                required
                minLength={10}
                autoComplete="new-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="profile-input pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl p-2 text-muted-foreground hover:bg-primary/10"
                aria-label={showPassword ? t("Şifreyi gizle") : t("Şifreyi göster")}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </Field>
          <Field label={t("Şifre tekrar *")}>
            <input
              required
              minLength={10}
              autoComplete="new-password"
              type={showPassword ? "text" : "password"}
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              className="profile-input"
            />
          </Field>
        </div>

        <p className="rounded-2xl border border-primary/15 bg-primary/5 p-4 text-xs font-semibold leading-5 text-muted-foreground">
          {t("Kişisel verilerinin nasıl işlendiğini")}{" "}
          <Link
            to={english ? "/en/privacy" : german ? "/de/datenschutz" : "/kvkk"}
            className="font-black text-foreground underline underline-offset-2"
          >
            {t("KVKK Aydınlatma Metni")}
          </Link>
          {t("’nden inceleyebilirsin. Bu bilgilendirme, açık rıza tercihinden ayrıdır.")}
        </p>

        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-border bg-background p-4">
          <input
            required
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            className="mt-1 h-4 w-4 accent-[var(--primary)]"
          />
          <span className="text-xs font-semibold leading-5 text-muted-foreground">
            {t(
              "Profil bilgilerimin notwork networking ağı, business kart ve üye referans sistemi içinde seçtiğim görünürlükte paylaşılmasına açık rıza veriyorum.",
            )}{" "}
            <Link
              to={english ? "/en/consent" : german ? "/de/einwilligung" : "/acik-riza"}
              className="font-black text-foreground underline underline-offset-2"
            >
              {t("Açık Rıza Metni")}
            </Link>
          </span>
        </label>

        {error ? <StatusMessage tone="error">{error}</StatusMessage> : null}
        <AnnouncementConsent checked={marketingOptIn} onChange={setMarketingOptIn} />
        <button
          disabled={submitting || compressingPhoto}
          className="profile-primary-button w-full"
          type="submit"
        >
          {submitting ? (
            <LoaderCircle className="h-5 w-5 animate-spin" />
          ) : (
            <UserRound className="h-5 w-5" />
          )}
          {t("Profilimi oluştur")}
        </button>
      </form>
    </section>
  );
}

function RegistrationQuestion({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  const { german, english } = useProfileLanguage();
  return (
    <Field label={label} hint={`${value.length}/500 · ${english ? "min. 140" : german ? "mind. 140" : "en az 140"}`}>
      <textarea
        required
        minLength={140}
        maxLength={500}
        rows={5}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="profile-input min-h-32 resize-y"
        placeholder={placeholder}
      />
    </Field>
  );
}

function PasswordPanel({
  profile,
  onChanged,
}: {
  profile: NotworkMemberProfile;
  onChanged: (profile: NotworkMemberProfile) => void;
}) {
  const { t, german, english } = useProfileLanguage();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (password !== confirmation) {
      setError(t("Şifreler aynı olmalı."));
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      onChanged(await changeMemberPassword(password));
    } catch (caught) {
      setError(errorMessage(caught, german));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="profile-password-shell mx-auto max-w-lg rounded-[2rem] border border-border bg-card p-6 shadow-[var(--shadow-card)] sm:p-8">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary-deep">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-primary-deep">
            {t("ilk giriş")}
          </p>
          <h1 className="text-2xl font-black tracking-[-0.04em]">
            {t("Merhaba")} {profile.name}
          </h1>
        </div>
      </div>
      <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
        {t("Profilini düzenlemeden önce yalnızca senin bildiğin yeni bir şifre oluştur.")}
      </p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <Field
          label={t("Yeni şifre")}
          hint={
            german
              ? "Mindestens 10 Zeichen, ein Buchstabe und eine Zahl"
              : "En az 10 karakter, bir harf ve bir rakam"
          }
        >
          <input
            required
            minLength={10}
            autoComplete="new-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="profile-input"
          />
        </Field>
        <Field label={t("Yeni şifre tekrar")}>
          <input
            required
            minLength={10}
            autoComplete="new-password"
            type="password"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            className="profile-input"
          />
        </Field>
        {error ? <StatusMessage tone="error">{error}</StatusMessage> : null}
        <button disabled={submitting} className="profile-primary-button w-full" type="submit">
          {submitting ? (
            <LoaderCircle className="h-5 w-5 animate-spin" />
          ) : (
            <Check className="h-5 w-5" />
          )}
          {t("Şifremi oluştur")}
        </button>
      </form>
    </section>
  );
}

function ProfileEditor({
  profile,
  onProfileChange,
}: {
  profile: NotworkMemberProfile;
  onProfileChange: (profile: NotworkMemberProfile | null) => void;
}) {
  const { t, german, english } = useProfileLanguage();
  const [draft, setDraft] = useState(() => profileDraft(profile));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [emailNotice, setEmailNotice] = useState<{ tone: "error" | "success"; text: string } | null>(
    null,
  );
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [connections, setConnections] = useState<NotworkMemberConnection[]>([]);
  const [connectionsLoading, setConnectionsLoading] = useState(true);
  const photoInput = useRef<HTMLInputElement>(null);
  const publicCardUrl = `https://notwork.me${english ? "/en" : german ? "/de" : ""}/u/${encodeURIComponent(profile.username)}`;

  useEffect(() => {
    let active = true;
    setConnectionsLoading(true);
    getMyMemberConnections()
      .then((rows) => {
        if (active) setConnections(rows);
      })
      .catch((caught) => {
        if (active) console.error(caught);
      })
      .finally(() => {
        if (active) setConnectionsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [profile.username]);

  // The mailed link lands here once the owner is signed in.
  useEffect(() => {
    const url = new URL(window.location.href);
    const token = url.searchParams.get("verify");
    if (!token) return;
    url.searchParams.delete("verify");
    window.history.replaceState(window.history.state, "", url);
    verifyMemberEmail(token)
      .then((nextProfile) => {
        onProfileChange(nextProfile);
        setEmailNotice({ tone: "success", text: t("E-posta adresin doğrulandı.") });
      })
      .catch((caught) =>
        setEmailNotice({ tone: "error", text: t(errorMessage(caught, german)) }),
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the token is read once, on arrival
  }, []);

  async function sendVerification() {
    setVerifying(true);
    setEmailNotice(null);
    try {
      await requestMemberEmailVerification(german ? "de" : "tr");
      setEmailNotice({
        tone: "success",
        text: t("Doğrulama bağlantısını e-posta adresine gönderdik."),
      });
    } catch (caught) {
      setEmailNotice({ tone: "error", text: t(errorMessage(caught, german)) });
    } finally {
      setVerifying(false);
    }
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const nextProfile = await updateMyMemberProfile(draft);
      onProfileChange(nextProfile);
      setDraft(profileDraft(nextProfile));
      setMessage(t("Profilin kaydedildi."));
    } catch (caught) {
      setError(errorMessage(caught, german));
    } finally {
      setSaving(false);
    }
  }

  async function changePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setMessage("");
    setError("");
    try {
      const photoDataUrl = await compressProfilePhoto(file);
      onProfileChange(await uploadMemberPhoto(photoDataUrl));
      setMessage(t("Profil fotoğrafın güncellendi."));
    } catch (caught) {
      setError(errorMessage(caught, german));
    } finally {
      setUploading(false);
    }
  }

  async function signOut() {
    try {
      await logoutMember();
      onProfileChange(null);
    } catch (caught) {
      setError(errorMessage(caught, german));
    }
  }

  function addSkill() {
    if (draft.skills.length < 5) setDraft({ ...draft, skills: [...draft.skills, ""] });
  }

  function addExperience() {
    if (draft.experiences.length < 3) {
      setDraft({ ...draft, experiences: [...draft.experiences, { ...emptyExperience }] });
    }
  }

  async function copyPublicCardUrl() {
    await navigator.clipboard.writeText(publicCardUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="member-profile-editor space-y-5">
      {!profile.emailVerifiedAt && (
        <section className="flex flex-wrap items-center gap-3 rounded-2xl border border-primary/30 bg-primary/10 p-4 text-sm">
          <p className="min-w-0 flex-1">
            {t("Üyelerin iletişim bilgilerini görmek için e-posta adresini doğrula.")}
          </p>
          <SmallButton type="button" onClick={sendVerification} disabled={verifying}>
            {verifying ? t("Gönderiliyor…") : t("Doğrulama bağlantısı gönder")}
          </SmallButton>
        </section>
      )}
      {emailNotice && <StatusMessage tone={emailNotice.tone}>{emailNotice.text}</StatusMessage>}
      <section className="member-profile-hero rounded-[2rem] border border-border bg-card p-5 shadow-[var(--shadow-card)] sm:p-7">
        <div className="flex items-start gap-4 sm:items-center">
          <button
            type="button"
            onClick={() => photoInput.current?.click()}
            className="group relative h-24 w-24 shrink-0 overflow-hidden rounded-[1.6rem] border border-primary/30 bg-primary/10 sm:h-28 sm:w-28"
            aria-label={t("Profil fotoğrafını değiştir")}
          >
            {profile.photoUrl ? (
              <img
                src={profile.photoUrl}
                alt={profile.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <UserRound className="m-auto h-full w-10 text-primary-deep" />
            )}
            <span className="absolute inset-x-2 bottom-2 flex items-center justify-center gap-1 rounded-full bg-background/90 px-2 py-1 text-[10px] font-black backdrop-blur">
              {uploading ? (
                <LoaderCircle className="h-3 w-3 animate-spin" />
              ) : (
                <Camera className="h-3 w-3" />
              )}
              {t("fotoğraf")}
            </span>
          </button>
          <input
            ref={photoInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={changePhoto}
          />
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-2.5 py-1 text-[10px] font-black text-primary-deep sm:text-xs">
              <BadgeCheck className="h-4 w-4" />
              {german ? t("Notwork Üyesi") : profile.badge?.label || t("Notwork Üyesi")}
            </div>
            <h1 className="mt-2 truncate font-display text-3xl font-black tracking-[-0.05em] sm:text-5xl">
              {profile.name}{" "}
              <CountryTag country={profile.country ?? "TR"} german={german} flagOnly />
            </h1>
            <p className="mt-1 text-xs font-bold text-muted-foreground">@{profile.username}</p>
          </div>
        </div>
      </section>

      <section className="member-profile-panel member-profile-events overflow-hidden rounded-[2rem] border border-border bg-card shadow-[var(--shadow-card)]">
        <div className="flex items-start gap-3 px-5 pb-3 pt-5 sm:px-7 sm:pt-7">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary-deep">
            <CalendarDays className="h-5 w-5" strokeWidth={1.9} />
          </div>
          <div>
            <h2 className="text-xl font-black tracking-[-0.04em]">{t("Katıldığım etkinlikler")}</h2>
            <p className="mt-1 text-xs leading-5 text-muted-foreground sm:text-sm">
              {t("Notwork yolculuğunda bulunduğun geceler.")}
            </p>
          </div>
        </div>
        {profile.attendedEvents.length ? (
          <div className="flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-5 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:scroll-px-7 sm:px-7 sm:pb-7">
            {profile.attendedEvents.map((eventId) => {
              const event = getEventDetails(eventId);
              return (
                <a
                  key={eventId}
                  href={regionalPath(event.href, german)}
                  className="group min-w-[76vw] max-w-[290px] snap-start rounded-[1.4rem] border border-border bg-background p-4 transition hover:border-primary sm:min-w-[250px]"
                >
                  <div className="text-[10px] font-black uppercase tracking-[0.18em] text-primary-deep">
                    {t("katıldın")}
                  </div>
                  <div className="mt-2 text-lg font-black tracking-[-0.03em]">
                    {german ? germanProfileEventLabel(event.title) : event.title}
                  </div>
                  <div className="mt-1 text-xs font-semibold text-muted-foreground">
                    {german && event.venue === "Notwork etkinliği" ? "notwork Event" : event.venue}
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-black text-foreground">
                    {t("Etkinliği gör")} <ExternalLink className="h-3.5 w-3.5" />
                  </div>
                </a>
              );
            })}
          </div>
        ) : (
          <p className="px-5 pb-6 text-sm text-muted-foreground sm:px-7">
            {t("Katıldığın etkinlikler hesabınla eşleştirildiğinde burada görünecek.")}
          </p>
        )}
      </section>

      <section className="member-profile-panel member-profile-connections overflow-hidden rounded-[2rem] border border-border bg-card shadow-[var(--shadow-card)]">
        <div className="flex items-start gap-3 px-5 pb-3 pt-5 sm:px-7 sm:pt-7">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-foreground text-background">
            <UsersRound className="h-5 w-5" strokeWidth={1.9} />
          </div>
          <div>
            <h2 className="text-xl font-black tracking-[-0.04em]">
              {t("Edindiğim bağlantılar ve arkadaşlar")}
            </h2>
            <p className="mt-1 text-xs leading-5 text-muted-foreground sm:text-sm">
              {t("Match Lab’de aynı gruba geldiğin üyeler ve iletişim bilgileri.")}
            </p>
          </div>
        </div>
        {connectionsLoading ? (
          <div className="flex items-center gap-2 px-5 pb-6 text-sm font-semibold text-muted-foreground sm:px-7">
            <LoaderCircle className="h-4 w-4 animate-spin text-primary-deep" />
            {t("Bağlantıların yükleniyor")}
          </div>
        ) : connections.length ? (
          <div className="flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-5 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:scroll-px-7 sm:px-7 sm:pb-7">
            {connections.map((connection) => {
              const event = getEventDetails(connection.eventId);
              const instagramUrl = externalUrl(connection.instagram, "https://instagram.com/");
              const linkedinUrl = externalUrl(connection.linkedin, "https://linkedin.com/in/");
              return (
                <article
                  key={connection.id}
                  className="min-w-[82vw] max-w-[310px] snap-start rounded-[1.5rem] border border-border bg-background p-4 sm:min-w-[280px]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-primary/12 text-primary-deep">
                      {connection.photoUrl ? (
                        <img
                          src={connection.photoUrl}
                          alt={connection.name}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <UserRound className="h-6 w-6" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-black">{connection.name}</h3>
                      <p className="mt-0.5 line-clamp-2 text-xs font-semibold leading-5 text-muted-foreground">
                        {connection.headline || t("Notwork community üyesi")}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 rounded-2xl bg-primary/10 px-3 py-2.5">
                    <div className="text-[10px] font-black uppercase tracking-[0.14em] text-primary-deep">
                      {german ? germanProfileEventLabel(event.title) : event.title}
                    </div>
                    <div className="mt-1 text-xs font-bold text-foreground">
                      {connection.sharedGroupCount > 1
                        ? german
                          ? `Ihr wart in ${connection.sharedGroupCount} Match-Gruppen zusammen`
                          : `${connection.sharedGroupCount} Match Lab grubunda eşleştiniz`
                        : t("Match Lab’de eşleştiniz")}
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <a
                      href={`mailto:${connection.email}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-black hover:border-primary"
                    >
                      <Mail className="h-3.5 w-3.5" /> {t("e-posta")}
                    </a>
                    {connection.phone ? (
                      <a
                        href={`tel:${connection.phone.replace(/\s+/g, "")}`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-black hover:border-primary"
                      >
                        <Phone className="h-3.5 w-3.5" /> {t("telefon")}
                      </a>
                    ) : null}
                    {instagramUrl ? (
                      <a
                        href={instagramUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-black hover:border-primary"
                      >
                        <Instagram className="h-3.5 w-3.5" /> instagram
                      </a>
                    ) : null}
                    {linkedinUrl ? (
                      <a
                        href={linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-black hover:border-primary"
                      >
                        <Link2 className="h-3.5 w-3.5" /> linkedin
                      </a>
                    ) : null}
                    {connection.publicProfileEnabled && connection.username ? (
                      <Link
                        to={english ? "/en/u/$username" : german ? "/de/u/$username" : "/u/$username"}
                        params={{ username: connection.username }}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-foreground px-3 text-xs font-black text-background"
                      >
                        {t("profili gör")} <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="px-5 pb-6 text-sm leading-6 text-muted-foreground sm:px-7">
            {t("Tamamladığın Match Lab buluşmalarındaki kişiler burada birikecek.")}
          </p>
        )}
      </section>

      {profile.eventCodes.length ? (
        <section className="member-profile-panel member-profile-codes overflow-hidden rounded-[2rem] border border-primary/30 bg-card shadow-[var(--shadow-card)]">
          <div className="flex items-start gap-3 bg-primary/15 p-5 sm:p-6">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-foreground/10 bg-foreground text-background shadow-sm">
              <IdCard className="h-5 w-5" strokeWidth={1.8} />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-[-0.03em]">{t("ntw kodun")}</h2>
              <p className="mt-1 text-xs leading-5 text-muted-foreground sm:text-sm">
                {t("E-posta adresinle oluşturulan bu kod hesabına sabittir.")}
              </p>
            </div>
          </div>
          <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-6">
            {profile.eventCodes.map((eventCode) => (
              <div
                key={`${eventCode.eventId}-${eventCode.code}`}
                className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-background px-4 py-3"
              >
                <div>
                  <div className="text-xs font-black uppercase tracking-[0.16em] text-muted-foreground">
                    {t("ntw kodun")}
                  </div>
                </div>
                <div className="font-display text-4xl font-black tracking-[-0.05em]">
                  {eventCode.code}
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 border-t border-border px-5 py-3 text-xs font-bold text-muted-foreground sm:px-6">
            <EyeOff className="h-4 w-4 text-primary-deep" />{" "}
            {t("Bu kodlar yalnızca sana görünür; ntw.business kartında paylaşılmaz.")}
          </div>
        </section>
      ) : null}

      <form onSubmit={save} className="space-y-5">
        <EditorSection
          icon={<FileText className="h-5 w-5" strokeWidth={1.8} />}
          title="Kendini anlat"
        >
          <Field label={t("Profilde gösterilecek ülke")}>
            <select
              className="profile-input"
              value={draft.country || ""}
              onChange={(e) =>
                setDraft({ ...draft, country: memberCountry(e.target.value) ?? null })
              }
            >
              <option value="">{t("Belirtmek istemiyorum")}</option>
              <option value="TR">{t("🇹🇷 Türkiye")}</option>
              <option value="DE">{t("🇩🇪 Almanya")}</option>
            </select>
          </Field>
          <Field label={t("Profil başlığı")} hint={`${draft.headline.length}/120`}>
            <input
              maxLength={120}
              value={draft.headline}
              onChange={(event) => setDraft({ ...draft, headline: event.target.value })}
              className="profile-input"
              placeholder={t("Örn. Ürün tasarımcısı ve topluluk kurucusu")}
            />
          </Field>
          <Field label={t("Kısa biyografi")} hint={`${draft.bio.length}/320`}>
            <textarea
              maxLength={320}
              rows={4}
              value={draft.bio}
              onChange={(event) => setDraft({ ...draft, bio: event.target.value })}
              className="profile-input resize-none"
              placeholder={t("Neler yaptığını ve neye açık olduğunu kısa anlat.")}
            />
          </Field>
        </EditorSection>

        <EditorSection
          icon={<Award className="h-5 w-5" strokeWidth={1.8} />}
          title={t("En güçlü 5 yeteneğin")}
          action={
            draft.skills.length < 5 ? (
              <SmallButton type="button" onClick={addSkill}>
                <Plus className="h-4 w-4" /> {t("Ekle")}
              </SmallButton>
            ) : null
          }
        >
          <p className="-mt-1 text-xs leading-relaxed text-muted-foreground">
            {t("Ünvanından çok gerçekten yapabildiklerini yaz. En fazla 5 yetenek.")}
          </p>
          {draft.skills.length ? (
            <div className="space-y-2">
              {draft.skills.map((skill, index) => (
                <div key={`skill-${index}`} className="flex gap-2">
                  <input
                    maxLength={40}
                    value={skill}
                    onChange={(event) => {
                      const skills = [...draft.skills];
                      skills[index] = event.target.value;
                      setDraft({ ...draft, skills });
                    }}
                    className="profile-input"
                    placeholder={`${english ? "Skill" : german ? "Fähigkeit" : "Yetenek"} ${index + 1}`}
                  />
                  <IconButton
                    label={t("Yeteneği sil")}
                    onClick={() =>
                      setDraft({
                        ...draft,
                        skills: draft.skills.filter((_, itemIndex) => itemIndex !== index),
                      })
                    }
                  />
                </div>
              ))}
            </div>
          ) : (
            <button type="button" onClick={addSkill} className="profile-empty-button">
              <Plus className="h-5 w-5" /> {t("İlk yeteneğini ekle")}
            </button>
          )}
        </EditorSection>

        <EditorSection
          icon={<BriefcaseBusiness className="h-5 w-5" strokeWidth={1.8} />}
          title={t("Deneyimlerin")}
          action={
            draft.experiences.length < 3 ? (
              <SmallButton type="button" onClick={addExperience}>
                <Plus className="h-4 w-4" /> {t("Ekle")}
              </SmallButton>
            ) : null
          }
        >
          <p className="-mt-1 text-xs leading-relaxed text-muted-foreground">
            {t("Çalıştığın veya staj yaptığın en fazla 3 yeri ekle.")}
          </p>
          {draft.experiences.length ? (
            <div className="space-y-3">
              {draft.experiences.map((experience, index) => (
                <div
                  key={`experience-${index}`}
                  className="rounded-2xl border border-border bg-background p-3"
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label={t("Firma")}>
                      <input
                        maxLength={80}
                        value={experience.company}
                        onChange={(event) => {
                          const experiences = draft.experiences.map((item, itemIndex) =>
                            itemIndex === index ? { ...item, company: event.target.value } : item,
                          );
                          setDraft({ ...draft, experiences });
                        }}
                        className="profile-input bg-card"
                      />
                    </Field>
                    <Field label={t("Rol / staj")}>
                      <input
                        maxLength={80}
                        value={experience.role}
                        onChange={(event) => {
                          const experiences = draft.experiences.map((item, itemIndex) =>
                            itemIndex === index ? { ...item, role: event.target.value } : item,
                          );
                          setDraft({ ...draft, experiences });
                        }}
                        className="profile-input bg-card"
                      />
                    </Field>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        experiences: draft.experiences.filter(
                          (_, itemIndex) => itemIndex !== index,
                        ),
                      })
                    }
                    className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> {t("Deneyimi kaldır")}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <button type="button" onClick={addExperience} className="profile-empty-button">
              <Plus className="h-5 w-5" /> {t("İlk deneyimini ekle")}
            </button>
          )}
        </EditorSection>

        <EditorSection
          icon={<Link2 className="h-5 w-5" strokeWidth={1.8} />}
          title={t("Bağlantıların")}
        >
          <Field label={t("Telefon")} hint={t("Yalnızca giriş yapmış üyeler görür")}>
            <div className="relative">
              <Phone className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="tel"
                autoComplete="tel"
                maxLength={80}
                value={draft.phone}
                onChange={(event) => setDraft({ ...draft, phone: event.target.value })}
                className="profile-input pl-11"
                placeholder={t("05xx xxx xx xx")}
              />
            </div>
          </Field>
          <Field label="LinkedIn">
            <input
              inputMode="url"
              value={draft.links.linkedin}
              onChange={(event) =>
                setDraft({ ...draft, links: { ...draft.links, linkedin: event.target.value } })
              }
              className="profile-input"
              placeholder="https://linkedin.com/in/..."
            />
          </Field>
          <Field label={t("Instagram kullanıcı adı")}>
            <div className="relative">
              <Instagram className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={draft.links.instagram}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    links: { ...draft.links, instagram: event.target.value },
                  })
                }
                className="profile-input pl-11"
                placeholder={t("kullaniciadi")}
              />
            </div>
          </Field>
          <Field label={t("Web sitesi")}>
            <input
              inputMode="url"
              value={draft.links.website}
              onChange={(event) =>
                setDraft({ ...draft, links: { ...draft.links, website: event.target.value } })
              }
              className="profile-input"
              placeholder="https://..."
            />
          </Field>
        </EditorSection>

        <EditorSection
          icon={<IdCard className="h-5 w-5" strokeWidth={1.8} />}
          title={t("ntw.business share")}
        >
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-background p-4">
            <div>
              <div className="font-black">{t("Business kartını dışarıya aç")}</div>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {t("E-posta adresin paylaşılmaz. Yalnızca profilinde yazdığın bilgiler görünür.")}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={draft.publicProfileEnabled}
              onClick={() =>
                setDraft({ ...draft, publicProfileEnabled: !draft.publicProfileEnabled })
              }
              className={`relative h-8 w-14 shrink-0 rounded-full transition ${
                draft.publicProfileEnabled ? "bg-primary" : "bg-muted-foreground/25"
              }`}
            >
              <span
                className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow-sm transition ${
                  draft.publicProfileEnabled ? "left-7" : "left-1"
                }`}
              />
            </button>
          </div>

          <div className="grid gap-4 rounded-[1.6rem] bg-foreground p-4 text-background sm:grid-cols-[150px_1fr] sm:p-5">
            <div className="mx-auto w-full max-w-[150px] rounded-2xl bg-white p-3">
              <QRCode value={publicCardUrl} size={126} className="h-auto w-full" />
            </div>
            <div className="flex min-w-0 flex-col justify-center">
              <div className="text-[10px] font-black uppercase tracking-[0.18em] text-background/55">
                {t("senin business linkin")}
              </div>
              <div className="mt-2 truncate text-sm font-black sm:text-base">
                {publicCardUrl.replace("https://", "")}
              </div>
              <p className="mt-2 text-xs leading-5 text-background/60">
                {t("QR ve bağlantı, profilini kaydedip görünür yaptığında çalışır.")}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void copyPublicCardUrl()}
                  disabled={!profile.publicProfileEnabled}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-3 py-2 text-xs font-black text-primary-foreground disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Copy className="h-4 w-4" /> {copied ? t("kopyalandı") : t("linki kopyala")}
                </button>
                <a
                  href={`${english ? "/en" : german ? "/de" : ""}/u/${encodeURIComponent(profile.username)}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-disabled={!profile.publicProfileEnabled}
                  onClick={(event) => {
                    if (!profile.publicProfileEnabled) event.preventDefault();
                  }}
                  className={`inline-flex items-center gap-2 rounded-full border border-background/25 px-3 py-2 text-xs font-black ${
                    profile.publicProfileEnabled
                      ? "hover:bg-background/10"
                      : "cursor-not-allowed opacity-40"
                  }`}
                >
                  <ExternalLink className="h-4 w-4" /> {t("kartı gör")}
                </a>
              </div>
            </div>
          </div>
        </EditorSection>

        {message ? <StatusMessage tone="success">{message}</StatusMessage> : null}
        {error ? <StatusMessage tone="error">{error}</StatusMessage> : null}
        <div className="sticky bottom-3 z-20 grid grid-cols-[1fr_auto] gap-2 rounded-2xl border border-border bg-background/90 p-2 shadow-xl backdrop-blur-xl">
          <button disabled={saving} className="profile-primary-button" type="submit">
            {saving ? (
              <LoaderCircle className="h-5 w-5 animate-spin" />
            ) : (
              <Save className="h-5 w-5" />
            )}
            {t("Profili kaydet")}
          </button>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center justify-center rounded-xl border border-border px-4 text-sm font-black hover:bg-card"
            aria-label={t("Çıkış yap")}
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between gap-3 text-xs font-black">
        {label}
        {hint ? <span className="font-bold text-muted-foreground">{hint}</span> : null}
      </span>
      {children}
    </label>
  );
}

function EditorSection({
  icon,
  title,
  action,
  children,
}: {
  icon: ReactNode;
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="member-profile-editor-section rounded-[1.7rem] border border-border bg-card p-5 shadow-sm sm:p-7">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-foreground text-background shadow-sm">
            {icon}
          </span>
          <h2 className="text-xl font-black tracking-[-0.04em] sm:text-2xl">{title}</h2>
        </div>
        {action}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function SmallButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className="inline-flex items-center gap-1 rounded-full border border-primary/30 px-3 py-2 text-xs font-black hover:bg-primary/10"
    />
  );
}

function IconButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
      aria-label={label}
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}

function StatusMessage({ tone, children }: { tone: "error" | "success"; children: ReactNode }) {
  return (
    <div
      className={`rounded-2xl border px-4 py-3 text-sm font-bold ${
        tone === "success"
          ? "border-primary/30 bg-primary/10 text-primary-deep"
          : "border-destructive/25 bg-destructive/10 text-destructive"
      }`}
    >
      {children}
    </div>
  );
}
