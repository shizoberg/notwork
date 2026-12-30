import type { FormEvent } from "react";

export const whatsapp = "905457210929";
const email = "berk@notwork.me";

/** Opens the filled-in answers in WhatsApp or as an e-mail draft, depending on the button used. */
export function sendContactMessage(event: FormEvent, subject: string, lines: string[]) {
  event.preventDefault();
  const button = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
  const text = encodeURIComponent(lines.filter(Boolean).join("\n"));
  window.location.href =
    button?.value === "email"
      ? `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${text}`
      : `https://wa.me/${whatsapp}?text=${text}`;
}

/** Attributes for a phone field: at least ten characters, digits and the usual separators. */
export const phoneField = {
  type: "tel",
  inputMode: "tel",
  autoComplete: "tel",
  placeholder: "05xx xxx xx xx",
  pattern: "[0-9+ \\(\\)\\-]{10,20}",
  title: "Telefon numaranı alan koduyla yaz",
} as const;
