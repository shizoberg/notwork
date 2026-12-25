import { useProfileLanguage } from "@/lib/profile-language";
import { compressProfilePhoto } from "@/lib/profile-photo";
import { CountryTag } from "@/components/CountryTag";
import { memberCountry } from "@/lib/member-country";
import { AnnouncementConsent } from "@/components/AnnouncementConsent";
import { promptForAnnouncements } from "@/lib/announcement-prompt";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Camera,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Instagram,
  LoaderCircle,
  LogOut,
  Mail,
  Plus,
  Trash2,
  UserRound,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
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
    title: "13 Mart 2026",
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
    title: "4 Aralık 2025",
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
  { value: "8-mart-2026", label: "13 Mart 2026 · İstinye Art" },
  { value: "10-subat-2026", label: "10 Şubat 2026 · İstinye Art" },
  { value: "16-ocak-2026", label: "16 Ocak 2026 · İstinye Art" },
  { value: "8-aralik-2025", label: "4 Aralık 2025 · İstinye Art" },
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
      promptForAnnouncements(
        memberProfile,
        english ? "/en/profile" : german ? "/de/profil" : "/profil",
      )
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
    <div className="pf-page min-h-screen text-foreground">
      <SiteNav german={german} />

      <main>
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

// Set once profiles move to the shared database: new ones are then created on that page, not here.
const sharedProfilesPage: string = import.meta.env.VITE_SHARED_PROFILES_PAGE?.trim() || "";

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

  if (mode === "register" && !sharedProfilesPage) {
    return <RegisterPanel onBack={() => setMode("login")} onRegistered={onRegistered} />;
  }

  if (mode === "forgot") {
    return <PasswordResetRequest resetToken={resetToken} onBack={() => setMode("login")} />;
  }

  return (
    <section className="pf ev-in">
      <header>
        <h1>{t("notwork profilin")}</h1>
        <p>
          {t(
            "Etkinlik katılımcısı olarak sana iletilen kullanıcı adı ve geçici şifreyle giriş yap.",
          )}
        </p>
      </header>
      <form onSubmit={submit}>
        <Field label={t("Kullanıcı adı veya e-posta")}>
          <input
            required
            autoCapitalize="none"
            autoComplete="username"
            value={identity}
            onChange={(event) => setIdentity(event.target.value)}
            className="profile-input"
            placeholder={
              english
                ? "Username or email"
                : german
                  ? "Benutzername oder E-Mail-Adresse"
                  : "kullaniciadi veya e-posta"
            }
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
          className="pf-link justify-self-end"
        >
          {t("Şifremi unuttum")}
        </button>
        {error ? <StatusMessage tone="error">{error}</StatusMessage> : null}
        <button disabled={submitting} className="profile-primary-button w-full" type="submit">
          {submitting ? <LoaderCircle className="h-5 w-5 animate-spin" /> : null}
          {t("Güvenli giriş")}
        </button>
        {sharedProfilesPage ? (
          <a href={sharedProfilesPage} className="pf-second">
            <Plus className="h-5 w-5" /> {t("Yeni profil oluştur")}
          </a>
        ) : (
          <button type="button" onClick={() => setMode("register")} className="pf-second">
            <Plus className="h-5 w-5" /> {t("Yeni profil oluştur")}
          </button>
        )}
        <Link
          to={english ? "/en/networking" : german ? "/de/networking" : "/networking"}
          className="pf-link justify-self-start"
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
    <section className="pf ev-in">
      <header>
        <button type="button" onClick={onBack} className="pf-link">
          <ArrowLeft className="h-4 w-4" /> {t("Giriş ekranına dön")}
        </button>
        <h1>{t("notwork profilini oluştur")}</h1>
        <p>
          {t(
            "Bilgilerini tamamladığında profilin anında aktif olur ve doğrudan hesabına geçersin.",
          )}
        </p>
        <div className="pf-rule">
          <strong>{t("Notwork üyelik koşulu")}</strong>
          <p>
            {t(
              "Notwork etkinliklerinden birine katıldıysan veya bir Notwork üyesinin referansıyla geliyorsan profilini oluşturup doğrudan kullanmaya başlayabilirsin.",
            )}
          </p>
        </div>
      </header>

      <form onSubmit={submit}>
        <fieldset>
          <legend>{t("Sen")}</legend>
          <div className="pf-photo">
            <button
              type="button"
              onClick={() => photoInput.current?.click()}
              className="pf-card"
              data-photo={photoDataUrl ? "" : undefined}
              aria-label={t("Zorunlu profil fotoğrafını seç")}
            >
              {photoDataUrl ? (
                <img src={photoDataUrl} alt={t("Profil önizlemesi")} />
              ) : compressingPhoto ? (
                <LoaderCircle className="animate-spin" />
              ) : (
                <Camera />
              )}
              <strong>{name.trim() || t("Adın ve soyadın")}</strong>
            </button>
            <div>
              <strong>{t("Profil fotoğrafı *")}</strong>
              <p>{t("Zorunlu · yüzünün net göründüğü JPG, PNG veya WebP fotoğraf yükle.")}</p>
              <button
                type="button"
                onClick={() => photoInput.current?.click()}
                className="pf-second"
              >
                {photoDataUrl ? t("fotoğrafı değiştir") : t("fotoğraf seç")}
              </button>
            </div>
            <input
              ref={photoInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={selectPhoto}
            />
          </div>

          <div className="pf-pair">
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

          <Field label={t("Hangi Notwork etkinliğine katıldın? *")}>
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
            <p>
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
        </fieldset>

        <fieldset>
          <legend>{t("Hikayen")}</legend>
          <RegistrationQuestion
            label={t("Kendini tanıt *")}
            value={introduction}
            onChange={setIntroduction}
            placeholder={t(
              "Neler yaptığını, deneyimini ve seni tanımamız gereken detayları anlat.",
            )}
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
        </fieldset>

        <fieldset>
          <legend>{t("Bağlantıların")}</legend>
          <div className="pf-pair">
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
        </fieldset>

        <fieldset>
          <legend>{t("Şifren")}</legend>
          <div className="pf-pair">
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
        </fieldset>

        <p className="pf-note">
          {t("Kişisel verilerinin nasıl işlendiğini")}{" "}
          <Link
            to={english ? "/en/privacy" : german ? "/de/datenschutz" : "/kvkk"}
            className="underline underline-offset-2"
          >
            {t("KVKK Aydınlatma Metni")}
          </Link>
          {t("’nden inceleyebilirsin. Bu bilgilendirme, açık rıza tercihinden ayrıdır.")}
        </p>

        <label className="flex cursor-pointer items-start gap-3">
          <input
            required
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
          />
          <span>
            {t(
              "Profil bilgilerimin notwork networking ağı, business kart ve üye referans sistemi içinde seçtiğim görünürlükte paylaşılmasına açık rıza veriyorum.",
            )}{" "}
            <Link
              to={english ? "/en/consent" : german ? "/de/einwilligung" : "/acik-riza"}
              className="underline underline-offset-2"
            >
              {t("Açık Rıza Metni")}
            </Link>
          </span>
        </label>

        <AnnouncementConsent checked={marketingOptIn} onChange={setMarketingOptIn} />
        {error ? <StatusMessage tone="error">{error}</StatusMessage> : null}
        <button
          disabled={submitting || compressingPhoto}
          className="profile-primary-button w-full"
          type="submit"
        >
          {submitting ? <LoaderCircle className="h-5 w-5 animate-spin" /> : null}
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
    <Field
      label={label}
      hint={`${value.length}/500 · ${english ? "min. 140" : german ? "mind. 140" : "en az 140"}`}
    >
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
    <section className="pf ev-in">
      <header>
        <h1>
          {t("Merhaba")} {profile.name}
        </h1>
        <p>{t("Profilini düzenlemeden önce yalnızca senin bildiğin yeni bir şifre oluştur.")}</p>
      </header>
      <form onSubmit={submit}>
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
          {submitting ? <LoaderCircle className="h-5 w-5 animate-spin" /> : null}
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
  const [emailNotice, setEmailNotice] = useState<{
    tone: "error" | "success";
    text: string;
  } | null>(null);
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
      .catch((caught) => setEmailNotice({ tone: "error", text: t(errorMessage(caught, german)) }));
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
    <div className="pf pf-me ev-in">
      <header>
        <button
          type="button"
          onClick={() => photoInput.current?.click()}
          className="pf-card"
          data-photo={profile.photoUrl ? "" : undefined}
          aria-label={t("Profil fotoğrafını değiştir")}
        >
          {profile.photoUrl ? <img src={profile.photoUrl} alt={profile.name} /> : <UserRound />}
          <span>
            {uploading ? (
              <LoaderCircle className="animate-spin" aria-hidden="true" />
            ) : (
              <Camera aria-hidden="true" />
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
        <div>
          <h1>
            {profile.name} <CountryTag country={profile.country ?? "TR"} german={german} flagOnly />
          </h1>
          <p>@{profile.username}</p>
          <p className="pf-badge">
            <BadgeCheck aria-hidden="true" />
            {german ? t("Notwork Üyesi") : profile.badge?.label || t("Notwork Üyesi")}
          </p>
          <button type="button" onClick={signOut} className="pf-link">
            <LogOut className="h-4 w-4" aria-hidden="true" /> {t("Çıkış yap")}
          </button>
        </div>
      </header>

      <div className="pf-body">
        {!profile.emailVerifiedAt && (
          <section className="pf-verify">
            <p>{t("Üyelerin iletişim bilgilerini görmek için e-posta adresini doğrula.")}</p>
            <button type="button" onClick={sendVerification} disabled={verifying}>
              {verifying ? t("Gönderiliyor…") : t("Doğrulama bağlantısı gönder")}
            </button>
          </section>
        )}
        {emailNotice && <StatusMessage tone={emailNotice.tone}>{emailNotice.text}</StatusMessage>}

        <form onSubmit={save}>
          <fieldset>
            <legend>{t("Kendini anlat")}</legend>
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
                className="profile-input"
                placeholder={t("Neler yaptığını ve neye açık olduğunu kısa anlat.")}
              />
            </Field>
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
          </fieldset>

          <fieldset>
            <legend>{t("En güçlü 5 yeteneğin")}</legend>
            <p className="pf-note">
              {t("Ünvanından çok gerçekten yapabildiklerini yaz. En fazla 5 yetenek.")}
            </p>
            {draft.skills.map((skill, index) => (
              <div key={`skill-${index}`} className="pf-row">
                <input
                  maxLength={40}
                  value={skill}
                  onChange={(event) => {
                    const skills = [...draft.skills];
                    skills[index] = event.target.value;
                    setDraft({ ...draft, skills });
                  }}
                  className="profile-input"
                  aria-label={`${english ? "Skill" : german ? "Fähigkeit" : "Yetenek"} ${index + 1}`}
                  placeholder={`${english ? "Skill" : german ? "Fähigkeit" : "Yetenek"} ${index + 1}`}
                />
                <button
                  type="button"
                  className="pf-second"
                  aria-label={t("Yeteneği sil")}
                  onClick={() =>
                    setDraft({
                      ...draft,
                      skills: draft.skills.filter((_, itemIndex) => itemIndex !== index),
                    })
                  }
                >
                  <Trash2 className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            ))}
            {draft.skills.length < 5 ? (
              <button type="button" onClick={addSkill} className="pf-second pf-add">
                <Plus className="h-5 w-5" aria-hidden="true" />
                {draft.skills.length ? t("Ekle") : t("İlk yeteneğini ekle")}
              </button>
            ) : null}
          </fieldset>

          <fieldset>
            <legend>{t("Deneyimlerin")}</legend>
            <p className="pf-note">{t("Çalıştığın veya staj yaptığın en fazla 3 yeri ekle.")}</p>
            {draft.experiences.map((experience, index) => (
              <div key={`experience-${index}`} className="pf-job">
                <div className="pf-pair">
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
                      className="profile-input"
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
                      className="profile-input"
                    />
                  </Field>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      experiences: draft.experiences.filter((_, itemIndex) => itemIndex !== index),
                    })
                  }
                  className="pf-link"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" /> {t("Deneyimi kaldır")}
                </button>
              </div>
            ))}
            {draft.experiences.length < 3 ? (
              <button type="button" onClick={addExperience} className="pf-second pf-add">
                <Plus className="h-5 w-5" aria-hidden="true" />
                {draft.experiences.length ? t("Ekle") : t("İlk deneyimini ekle")}
              </button>
            ) : null}
          </fieldset>

          <fieldset>
            <legend>{t("Bağlantıların")}</legend>
            <Field label={t("Telefon")} hint={t("Yalnızca giriş yapmış üyeler görür")}>
              <input
                type="tel"
                autoComplete="tel"
                maxLength={80}
                value={draft.phone}
                onChange={(event) => setDraft({ ...draft, phone: event.target.value })}
                className="profile-input"
                placeholder={t("05xx xxx xx xx")}
              />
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
            <div className="pf-pair">
              <Field label={t("Instagram kullanıcı adı")}>
                <input
                  value={draft.links.instagram}
                  onChange={(event) =>
                    setDraft({
                      ...draft,
                      links: { ...draft.links, instagram: event.target.value },
                    })
                  }
                  className="profile-input"
                  placeholder={t("kullaniciadi")}
                />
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
            </div>
          </fieldset>

          <fieldset>
            <legend>{t("ntw.business share")}</legend>
            <div className="pf-share">
              <div>
                <strong id="pf-public">{t("Business kartını dışarıya aç")}</strong>
                <p className="pf-note">
                  {t("E-posta adresin paylaşılmaz. Yalnızca profilinde yazdığın bilgiler görünür.")}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                className="pf-switch"
                aria-labelledby="pf-public"
                aria-checked={draft.publicProfileEnabled}
                onClick={() =>
                  setDraft({ ...draft, publicProfileEnabled: !draft.publicProfileEnabled })
                }
              />
            </div>
            <div className="pf-qr">
              <QRCode value={publicCardUrl} size={126} />
              <div>
                <strong>{publicCardUrl.replace("https://", "")}</strong>
                <p>{t("QR ve bağlantı, profilini kaydedip görünür yaptığında çalışır.")}</p>
                <div>
                  <button
                    type="button"
                    onClick={() => void copyPublicCardUrl()}
                    disabled={!profile.publicProfileEnabled}
                  >
                    <Copy aria-hidden="true" /> {copied ? t("kopyalandı") : t("linki kopyala")}
                  </button>
                  <a
                    href={`${english ? "/en" : german ? "/de" : ""}/u/${encodeURIComponent(profile.username)}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-disabled={!profile.publicProfileEnabled}
                    onClick={(event) => {
                      if (!profile.publicProfileEnabled) event.preventDefault();
                    }}
                  >
                    <ExternalLink aria-hidden="true" /> {t("kartı gör")}
                  </a>
                </div>
              </div>
            </div>
          </fieldset>

          <div className="pf-save">
            {message ? <StatusMessage tone="success">{message}</StatusMessage> : null}
            {error ? <StatusMessage tone="error">{error}</StatusMessage> : null}
            <button disabled={saving} className="profile-primary-button" type="submit">
              {saving ? <LoaderCircle className="h-5 w-5 animate-spin" /> : null}
              {t("Profili kaydet")}
            </button>
          </div>
        </form>

        {profile.eventCodes.length ? (
          <section className="pf-codes">
            <h2>{t("ntw kodun")}</h2>
            {profile.eventCodes.map((eventCode) => (
              <b key={`${eventCode.eventId}-${eventCode.code}`}>{eventCode.code}</b>
            ))}
            <p>
              {t("E-posta adresinle oluşturulan bu kod hesabına sabittir.")}{" "}
              {t("Bu kodlar yalnızca sana görünür; ntw.business kartında paylaşılmaz.")}
            </p>
          </section>
        ) : null}

        <section>
          <h2>{t("Katıldığım etkinlikler")}</h2>
          {profile.attendedEvents.length ? (
            <ul className="pf-list">
              {profile.attendedEvents.map((eventId) => {
                const event = getEventDetails(eventId);
                return (
                  <li key={eventId}>
                    <a className="pf-night" href={regionalPath(event.href, german)}>
                      <strong>{german ? germanProfileEventLabel(event.title) : event.title}</strong>
                      <span>
                        {german && event.venue === "Notwork etkinliği"
                          ? "notwork Event"
                          : event.venue}
                      </span>
                      <ArrowUpRight aria-hidden="true" />
                    </a>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="pf-note">
              {t("Katıldığın etkinlikler hesabınla eşleştirildiğinde burada görünecek.")}
            </p>
          )}
        </section>

        <section>
          <h2>{t("Edindiğim bağlantılar ve arkadaşlar")}</h2>
          <p className="pf-note">
            {t("Match Lab’de aynı gruba geldiğin üyeler ve iletişim bilgileri.")}
          </p>
          {connectionsLoading ? (
            <p className="pf-note flex items-center gap-2" role="status">
              <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
              {t("Bağlantıların yükleniyor")}
            </p>
          ) : connections.length ? (
            <ul className="pf-list">
              {connections.map((connection) => {
                const event = getEventDetails(connection.eventId);
                const instagramUrl = externalUrl(connection.instagram, "https://instagram.com/");
                const linkedinUrl = externalUrl(connection.linkedin, "https://linkedin.com/in/");
                return (
                  <li key={connection.id} className="pf-friend">
                    {connection.photoUrl ? (
                      <img src={connection.photoUrl} alt="" loading="lazy" />
                    ) : (
                      <span aria-hidden="true">{connection.name.trim().slice(0, 1)}</span>
                    )}
                    <div>
                      <h3>{connection.name}</h3>
                      <p>{connection.headline || t("Notwork community üyesi")}</p>
                      <p className="pf-note">
                        {german ? germanProfileEventLabel(event.title) : event.title} ·{" "}
                        {connection.sharedGroupCount > 1
                          ? german
                            ? `Ihr wart in ${connection.sharedGroupCount} Match-Gruppen zusammen`
                            : `${connection.sharedGroupCount} Match Lab grubunda eşleştiniz`
                          : t("Match Lab’de eşleştiniz")}
                      </p>
                      <div>
                        <a href={`mailto:${connection.email}`}>{t("e-posta")}</a>
                        {connection.phone ? (
                          <a href={`tel:${connection.phone.replace(/\s+/g, "")}`}>{t("telefon")}</a>
                        ) : null}
                        {instagramUrl ? (
                          <a href={instagramUrl} target="_blank" rel="noreferrer">
                            instagram
                          </a>
                        ) : null}
                        {linkedinUrl ? (
                          <a href={linkedinUrl} target="_blank" rel="noreferrer">
                            linkedin
                          </a>
                        ) : null}
                        {connection.publicProfileEnabled && connection.username ? (
                          <Link
                            to={
                              english
                                ? "/en/u/$username"
                                : german
                                  ? "/de/u/$username"
                                  : "/u/$username"
                            }
                            params={{ username: connection.username }}
                          >
                            {t("profili gör")}
                          </Link>
                        ) : null}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="pf-note">
              {t("Tamamladığın Match Lab buluşmalarındaki kişiler burada birikecek.")}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="pf-field block">
      <span className="flex items-center justify-between gap-3">
        {label}
        {hint ? <span>{hint}</span> : null}
      </span>
      {children}
    </label>
  );
}

function StatusMessage({ tone, children }: { tone: "error" | "success"; children: ReactNode }) {
  return (
    <p className="pf-status" data-tone={tone} role={tone === "error" ? "alert" : "status"}>
      {children}
    </p>
  );
}
