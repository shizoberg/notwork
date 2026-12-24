import type { ReactNode } from "react";

export function FormField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="sp-field">
      <span>{label}</span>
      {children}
    </label>
  );
}

export function SendButtons() {
  return (
    <div className="sp-send">
      <button type="submit" value="whatsapp">
        WhatsApp'tan gönder
      </button>
      <button type="submit" value="email">
        E-posta ile gönder
      </button>
      <p>Cevapların hazır bir mesaj olarak açılır, sen yollayınca bize ulaşır.</p>
    </div>
  );
}
