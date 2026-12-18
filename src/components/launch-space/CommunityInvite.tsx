import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";

// Invites every visitor of an event page to the city's WhatsApp community once per browser.
export function CommunityInvite({ storageKey, url, city }: { storageKey: string; url: string; city: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    try { if (!localStorage.getItem(storageKey)) setOpen(true); } catch { setOpen(true); }
  }, [storageKey]);
  const close = () => {
    try { localStorage.setItem(storageKey, new Date().toISOString()); } catch { /* private mode */ }
    setOpen(false);
  };
  if (!open) return null;
  return (
    <div className="ls-person-overlay" onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <section className="ls-profile-sheet" role="dialog" aria-modal="true" aria-labelledby="community-invite-title">
        <small>NOTWORK {city.toLocaleUpperCase("tr-TR")} TOPLULUĞU</small>
        <h2 id="community-invite-title">{city} etkinliklerinden haberdar ol</h2>
        <p>notwork {city} WhatsApp topluluğuna katıl. Yeni etkinlikleri ve buluşmaları ilk sen duy, tanıştığın insanlarla bağını koru.</p>
        <a className="ls-primary ls-dialog-action" style={{ color: "#0d0e10", textDecoration: "none", width: "100%", marginTop: 16 }}
          href={url} target="_blank" rel="noopener noreferrer" onClick={close}>
          <MessageCircle size={18} /> WhatsApp topluluğuna katıl
        </a>
        <button type="button" className="ls-secondary" style={{ width: "100%", marginTop: 10 }} onClick={close}>Daha sonra</button>
      </section>
    </div>
  );
}
