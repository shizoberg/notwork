import { useProfileLanguage } from "@/lib/profile-language";
import { ArrowLeft, Check, LoaderCircle, Mail } from "lucide-react";
import { useState, type FormEvent } from "react";
import { completeMemberPasswordReset, requestMemberPasswordReset } from "@/lib/member-profile-api";

export function PasswordResetRequest({
  onBack,
  variant = "profile",
  resetToken = "",
}: {
  onBack: () => void;
  variant?: "profile" | "event";
  resetToken?: string;
}) {
  const { t, german } = useProfileLanguage();
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const primaryButtonClass =
    variant === "profile"
      ? "profile-primary-button flex w-full items-center justify-center gap-2"
      : "flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-4 text-sm font-black text-primary-foreground";

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (resetToken && newPassword !== confirmation) {
      setError(t("Şifreler eşleşmiyor"));
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      if (resetToken) await completeMemberPasswordReset(resetToken, newPassword);
      else await requestMemberPasswordReset(email.trim(), german ? "de" : "tr");
      setSubmitted(true);
    } catch (caught) {
      setError(!german && caught instanceof Error ? caught.message : t("Şifre yenilenemedi"));
    } finally {
      setSubmitting(false);
    }
  }

  const doneText = resetToken
    ? t("Yeni şifrenle hemen giriş yapabilirsin. Diğer cihazlardaki açık oturumların kapatıldı.")
    : t(
        "Bu adrese bağlı bir profil varsa 30 dakika geçerli güvenli yenileme bağlantısını gönderdik.",
      );
  const lead = resetToken
    ? t("Yeni şifreni belirle. Bu bağlantı yalnızca bir kez kullanılabilir.")
    : t(
        "Profilinde kayıtlı e-posta adresini yaz. Güvenli yenileme bağlantısı doğrudan adresine gelsin.",
      );
  const form = (
    <form onSubmit={submit} className={variant === "event" ? "mt-6 space-y-4" : undefined}>
      {!resetToken ? (
        <label className="pf-field block text-sm font-bold">
          {t("E-posta")}
          <input
            required
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={
              variant === "profile"
                ? "profile-input mt-2"
                : "mt-2 w-full rounded-2xl border border-primary/20 bg-primary/5 px-4 py-4 text-base outline-none focus:border-primary"
            }
            placeholder={t("ornek@eposta.com")}
          />
        </label>
      ) : (
        <>
          <label className="pf-field block text-sm font-bold">
            {t("Yeni şifre")}
            <input
              required
              type="password"
              autoComplete="new-password"
              minLength={10}
              maxLength={72}
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              className="profile-input mt-2"
              placeholder={t("En az 10 karakter · harf ve rakam")}
            />
          </label>
          <label className="pf-field block text-sm font-bold">
            {t("Yeni şifre tekrar")}
            <input
              required
              type="password"
              autoComplete="new-password"
              minLength={10}
              maxLength={72}
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              className="profile-input mt-2"
            />
          </label>
        </>
      )}
      {error ? (
        <p className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm font-bold text-destructive">
          {error}
        </p>
      ) : null}
      <button
        disabled={
          submitting ||
          (resetToken ? newPassword.length < 10 || confirmation.length < 10 : !email.trim())
        }
        className={`${primaryButtonClass} disabled:opacity-50`}
        type="submit"
      >
        {submitting ? (
          <LoaderCircle className="h-5 w-5 animate-spin" />
        ) : (
          <Mail className="h-5 w-5" />
        )}
        {submitting
          ? resetToken
            ? t("Şifre yenileniyor…")
            : t("Bağlantı gönderiliyor…")
          : resetToken
            ? t("Şifremi şimdi yenile")
            : t("Yenileme bağlantısını gönder")}
      </button>
    </form>
  );
  const content = submitted ? (
    <div className="space-y-5 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-primary-deep">
        <Check className="h-7 w-7" />
      </span>
      <div>
        <h1 className="text-3xl font-black tracking-[-0.04em]">
          {resetToken ? t("Şifren yenilendi") : t("E-postanı kontrol et")}
        </h1>
        <p className="mt-3 text-sm leading-6 text-foreground/60">{doneText}</p>
      </div>
      <button type="button" onClick={onBack} className={primaryButtonClass}>
        <ArrowLeft className="h-4 w-4" /> {t("Girişe dön")}
      </button>
    </div>
  ) : (
    <>
      <button type="button" onClick={onBack} className="text-xs font-black text-primary-deep">
        {t("← girişe dön")}
      </button>
      <div className="mt-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary-deep">
        <Mail className="h-6 w-6" />
      </div>
      <h1 className="mt-5 text-3xl font-black tracking-[-0.04em]">{t("Şifreni yenile")}</h1>
      <p className="mt-2 text-sm leading-6 text-foreground/60">{lead}</p>
      {form}
    </>
  );

  if (variant === "event") {
    return <section className="entry-registration-card">{content}</section>;
  }
  return (
    <section className="pf ev-in">
      <header>
        <button type="button" onClick={onBack} className="pf-link">
          <ArrowLeft className="h-4 w-4" /> {t("Girişe dön")}
        </button>
        <h1>
          {submitted
            ? resetToken
              ? t("Şifren yenilendi")
              : t("E-postanı kontrol et")
            : t("Şifreni yenile")}
        </h1>
        <p role="status">{submitted ? doneText : lead}</p>
      </header>
      {submitted ? null : form}
    </section>
  );
}
